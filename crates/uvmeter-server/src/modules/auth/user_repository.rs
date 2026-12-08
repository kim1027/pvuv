use anyhow::Context;
use sea_orm::sea_query::{Expr, ExprTrait, Func, OnConflict};
use sea_orm::{ActiveValue, ColumnTrait, DatabaseConnection, EntityTrait, QueryFilter, TryInsertResult};
use uvmeter_infra::google::GoogleIdClaims;
use uvmeter_infra::snowflake::{SnowflakeGenerator, SnowflakeId};

use crate::entity::audit::{AuditedEntity, DbClock};
use crate::entity::t_users::{self, Column as U, Entity as Users};
use crate::modules::auth::domain::{AccountLocale, EmailAddress, User};

/// 账号表（`t_users`）访问。一个邮箱一个账号（`t_users_email_key`，按 `lower(email)` 唯一，含已软删的）。
#[derive(Debug, Clone)]
pub struct UserRepository {
    db: DatabaseConnection,
    ids: SnowflakeGenerator,
}

impl UserRepository {
    pub fn new(db: DatabaseConnection, ids: SnowflakeGenerator) -> Self {
        Self { db, ids }
    }

    /// Google 登录认人（2026-12-05 起与邮箱 + 密码「算同一个账号」）：
    ///
    /// 1. 按 `sub` 找到：刷新资料与最近登录时间；
    /// 2. 按 `sub` 找不到、按邮箱找到：把 `sub` 记到那个账号上（邮箱注册的人第一次点 Google）。Google 证明了这个邮箱属于他，
    ///    所以那个账号的邮箱也算确认了。⚠ 那个账号如果**还没确认邮箱**，密码作废：没确认的密码可能是别人抢先用这个邮箱注册时设的
    ///    （抢注劫持），留着它，抢注的人以后就能用密码进这个账号；
    /// 3. 都找不到：建号（邮箱已确认）。
    ///
    /// 已软删除的账号一律不复活、不另建，回 `None` 由调用方拒绝登录。
    pub async fn sign_in_google(&self, claims: &GoogleIdClaims) -> anyhow::Result<Option<User>> {
        let email = claims.email.trim().to_lowercase();
        if let Some(found) = self.find_any(U::GoogleSub.eq(claims.sub.as_str())).await? {
            return self.refresh_google(found, &email, claims).await;
        }
        if let Some(found) = self.find_any(Self::email_is(&email)).await? {
            return self.link_google(found, claims).await;
        }
        if let Some(created) = self.insert_google(&email, claims).await? {
            return Ok(Some(User::from(created)));
        }
        // 插入撞了唯一约束：同一个人的另一个请求刚刚建了号（双击回调），按 sub 再认一次
        let found = self.find_any(U::GoogleSub.eq(claims.sub.as_str())).await?;
        Ok(found.filter(|row| row.deleted_at == 0).map(User::from))
    }

    /// 按邮箱找账号（含已软删的，调用方看 `deleted_at`：注册时被删账号的邮箱也算「已占用」）。
    pub async fn find_by_email(&self, email: &EmailAddress) -> anyhow::Result<Option<t_users::Model>> {
        self.find_any(Self::email_is(email.as_str())).await
    }

    /// 按 id 找没删的账号。
    pub async fn find_alive(&self, user_id: i64) -> anyhow::Result<Option<t_users::Model>> {
        Users::find_by_id(user_id)
            .filter(Users::alive())
            .one(&self.db)
            .await
            .context("find user by id")
    }

    /// 邮箱注册建号（邮箱未确认），`locale` 是注册页当时的界面语言。撞了唯一约束（同一邮箱的另一个注册请求刚刚建了号）回 `None`，
    /// 调用方当作「已有账号」。
    pub async fn insert_password(
        &self,
        email: &EmailAddress,
        password_hash: &str,
        locale: Option<AccountLocale>,
    ) -> anyhow::Result<Option<t_users::Model>> {
        let account = t_users::ActiveModel {
            id: ActiveValue::Set(self.ids.next_id()),
            email: ActiveValue::Set(email.as_str().to_owned()),
            password_hash: ActiveValue::Set(Some(password_hash.to_owned())),
            locale: ActiveValue::Set(locale.map(|value| value.as_str().to_owned())),
            ..Default::default()
        };
        self.try_insert(account).await
    }

    /// 改界面语言，回改后的账号；账号这期间被删了回 `None`。
    pub async fn set_locale(&self, user_id: i64, locale: AccountLocale) -> anyhow::Result<Option<User>> {
        let update = Users::touched(Users::update_many())
            .col_expr(U::Locale, Expr::val(locale.as_str()))
            .filter(U::Id.eq(user_id));
        self.update_returning(update).await
    }

    /// 换密码（注册时邮箱还没确认又注册了一次、重设密码）。
    pub async fn set_password(&self, user_id: i64, password_hash: &str) -> anyhow::Result<()> {
        Users::touched(Users::update_many())
            .col_expr(U::PasswordHash, Expr::val(password_hash))
            .filter(U::Id.eq(user_id))
            .filter(Users::alive())
            .exec(&self.db)
            .await
            .context("set user password")?;
        Ok(())
    }

    /// 邮箱确认了（点了确认链接，或用重设链接设了密码：两者都证明邮箱是他的）。已确认的不改时刻。
    pub async fn mark_verified(&self, user_id: i64) -> anyhow::Result<()> {
        Users::touched(Users::update_many())
            .col_expr(U::EmailVerifiedAt, DbClock::now_ms())
            .filter(U::Id.eq(user_id))
            .filter(U::EmailVerifiedAt.eq(0))
            .filter(Users::alive())
            .exec(&self.db)
            .await
            .context("mark user email verified")?;
        Ok(())
    }

    /// 记一次登录（`last_login_at`）。
    pub async fn touch_login(&self, user_id: i64) -> anyhow::Result<()> {
        Users::touched(Users::update_many())
            .col_expr(U::LastLoginAt, DbClock::now_ms())
            .filter(U::Id.eq(user_id))
            .exec(&self.db)
            .await
            .context("touch user login")?;
        Ok(())
    }

    /// 已知账号再用 Google 登录：刷新名字、头像、最近登录。邮箱跟着 Google 走，但 Google 那边换成的邮箱已经是**另一个账号**的时，
    /// 这边保留旧邮箱（一个邮箱一个账号，不能两个账号共用）。
    async fn refresh_google(
        &self,
        found: t_users::Model,
        email: &str,
        claims: &GoogleIdClaims,
    ) -> anyhow::Result<Option<User>> {
        if found.deleted_at != 0 {
            return Ok(None);
        }
        let taken = found.email.to_lowercase() != email
            && self
                .find_any(Self::email_is(email).and(U::Id.ne(found.id)))
                .await?
                .is_some();
        let mut update = Users::touched(Users::update_many())
            .col_expr(U::Name, Expr::val(claims.name.clone()))
            .col_expr(U::AvatarUrl, Expr::val(claims.picture.clone()))
            .col_expr(U::LastLoginAt, DbClock::now_ms());
        if !taken {
            update = update.col_expr(U::Email, Expr::val(email));
        }
        self.update_returning(update.filter(U::Id.eq(found.id))).await
    }

    /// 邮箱已有账号、第一次用 Google 登录：记下 `sub`。原来记着别的 `sub`（同一个邮箱换了一个 Google 账号，如邮箱被转给了新的
    /// Google 账号）也换成这个：Google 刚刚证明了这个邮箱现在归他，「一个邮箱一个账号」以邮箱为准。
    /// 名字 / 头像只在原来空着时补上（邮箱注册的账号没有），不覆盖。
    async fn link_google(&self, found: t_users::Model, claims: &GoogleIdClaims) -> anyhow::Result<Option<User>> {
        if found.deleted_at != 0 {
            return Ok(None);
        }
        let mut update = Users::touched(Users::update_many())
            .col_expr(U::GoogleSub, Expr::val(claims.sub.as_str()))
            .col_expr(U::Name, Func::coalesce([Expr::col(U::Name), Expr::val(claims.name.clone())]).into())
            .col_expr(U::AvatarUrl, Func::coalesce([Expr::col(U::AvatarUrl), Expr::val(claims.picture.clone())]).into())
            .col_expr(U::LastLoginAt, DbClock::now_ms());
        if found.email_verified_at == 0 {
            // 抢注劫持防护，见 `sign_in_google` 的 ⚠
            update = update
                .col_expr(U::PasswordHash, Expr::val(Option::<String>::None))
                .col_expr(U::EmailVerifiedAt, DbClock::now_ms());
        }
        self.update_returning(update.filter(U::Id.eq(found.id))).await
    }

    async fn insert_google(&self, email: &str, claims: &GoogleIdClaims) -> anyhow::Result<Option<t_users::Model>> {
        let account = t_users::ActiveModel {
            id: ActiveValue::Set(self.ids.next_id()),
            google_sub: ActiveValue::Set(Some(claims.sub.clone())),
            email: ActiveValue::Set(email.to_owned()),
            name: ActiveValue::Set(claims.name.clone()),
            avatar_url: ActiveValue::Set(claims.picture.clone()),
            email_verified_at: ActiveValue::Set(chrono::Utc::now().timestamp_millis()),
            ..Default::default()
        };
        self.try_insert(account).await
    }

    /// 插入一行；撞了任一唯一约束（邮箱、`google_sub`）不报错、回 `None`。冲突时预先发的雪花 ID 丢掉即可（ID 不要求连续）。
    async fn try_insert(&self, account: t_users::ActiveModel) -> anyhow::Result<Option<t_users::Model>> {
        let result = Users::insert(account)
            .on_conflict(OnConflict::new().do_nothing().to_owned())
            .try_insert()
            .exec_with_returning(&self.db)
            .await
            .context("insert user")?;
        Ok(match result {
            TryInsertResult::Inserted(model) => Some(model),
            TryInsertResult::Empty | TryInsertResult::Conflicted => None,
        })
    }

    async fn update_returning(&self, update: sea_orm::UpdateMany<Users>) -> anyhow::Result<Option<User>> {
        let rows = update
            .filter(Users::alive())
            .exec_with_returning(&self.db)
            .await
            .context("update user")?;
        Ok(rows.into_iter().next().map(User::from))
    }

    async fn find_any(&self, condition: impl Into<sea_orm::Condition>) -> anyhow::Result<Option<t_users::Model>> {
        Users::find()
            .filter(condition)
            .one(&self.db)
            .await
            .context("find user")
    }

    /// `lower(email) = $1`：与唯一索引 `t_users_email_key` 同一个表达式，才走得上索引。`email` 须已是小写。
    fn email_is(email: &str) -> Expr {
        Expr::expr(Func::lower(Expr::col(U::Email))).eq(email)
    }
}

/// 表行 → 接口上的账号。只取线上契约里的字段（`User` 见 `auth/domain.rs`）。
impl From<t_users::Model> for User {
    fn from(model: t_users::Model) -> Self {
        let locale = model.account_locale();
        Self {
            user_id: SnowflakeId(model.id),
            email: model.email,
            name: model.name,
            avatar_url: model.avatar_url,
            locale,
        }
    }
}

impl t_users::Model {
    /// 库里的 `locale` 文本 → 语言；认不出的值当作没选过（取值只在应用层校验，见 `AccountLocale::parse`）。
    /// 邮箱登录发信时读的是表行而不是 `User`，所以放在表行上，两处共用。
    pub fn account_locale(&self) -> Option<AccountLocale> {
        self.locale.as_deref().and_then(AccountLocale::parse)
    }
}
