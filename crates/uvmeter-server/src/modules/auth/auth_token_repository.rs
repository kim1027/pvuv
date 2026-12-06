use anyhow::Context;
use chrono::Utc;
use sea_orm::sea_query::{Expr, ExprTrait};
use sea_orm::{ActiveValue, ColumnTrait, DatabaseConnection, EntityTrait, QueryFilter};
use uvmeter_infra::snowflake::SnowflakeGenerator;

use crate::entity::audit::{AuditedEntity, DbClock};
use crate::entity::t_auth_tokens::{self, Column as Tk, Entity as Tokens};
use crate::modules::auth::domain::AuthTokenPurpose;
use crate::modules::auth::opaque_token::OpaqueToken;

/// 邮件链接令牌表（`t_auth_tokens`）访问：发一个、用掉一个（只能用一次）、作废同一账号同用途还没用的。
#[derive(Debug, Clone)]
pub struct AuthTokenRepository {
    db: DatabaseConnection,
    ids: SnowflakeGenerator,
}

impl AuthTokenRepository {
    pub fn new(db: DatabaseConnection, ids: SnowflakeGenerator) -> Self {
        Self { db, ids }
    }

    /// 给账号发一个链接令牌，返回明文（只进邮件，库里存哈希）。同一账号可以同时有几个没用的（连点了两次「再发一封」，
    /// 哪封信里的链接都能用），各自按时过期。
    pub async fn issue(&self, user_id: i64, purpose: AuthTokenPurpose) -> anyhow::Result<String> {
        let (raw, hash) = OpaqueToken::generate();
        let expires_at = Utc::now() + purpose.ttl();
        let row = t_auth_tokens::ActiveModel {
            id: ActiveValue::Set(self.ids.next_id()),
            user_id: ActiveValue::Set(user_id),
            purpose: ActiveValue::Set(purpose.as_str().to_owned()),
            token_hash: ActiveValue::Set(hash),
            expires_at: ActiveValue::Set(expires_at.timestamp_millis()),
            ..Default::default()
        };
        Tokens::insert(row)
            .exec_without_returning(&self.db)
            .await
            .context("issue auth token")?;
        Ok(raw)
    }

    /// 用掉一个令牌，返回它的账号。没用过、没过期、没作废、用途对得上才算；一条 UPDATE … RETURNING 原子完成，
    /// 同一个链接被点两次（邮件客户端预取、用户双击）只有一次拿得到账号。
    pub async fn consume(&self, raw: &str, purpose: AuthTokenPurpose) -> anyhow::Result<Option<i64>> {
        let used = Tokens::touched(Tokens::update_many())
            .col_expr(Tk::UsedAt, DbClock::now_ms())
            .filter(Tk::TokenHash.eq(OpaqueToken::hash(raw)))
            .filter(Tk::Purpose.eq(purpose.as_str()))
            .filter(Tk::UsedAt.eq(0))
            .filter(Expr::col(Tk::ExpiresAt).gt(DbClock::now_ms()))
            .filter(Tokens::alive())
            .exec_with_returning(&self.db)
            .await
            .context("consume auth token")?;
        Ok(used.first().map(|row| row.user_id))
    }

    /// 看一眼令牌还能不能用（条件同 [`Self::consume`]），不用掉它；返回它的账号。
    pub async fn peek(&self, raw: &str, purpose: AuthTokenPurpose) -> anyhow::Result<Option<i64>> {
        let found = Tokens::find()
            .filter(Tk::TokenHash.eq(OpaqueToken::hash(raw)))
            .filter(Tk::Purpose.eq(purpose.as_str()))
            .filter(Tk::UsedAt.eq(0))
            .filter(Expr::col(Tk::ExpiresAt).gt(DbClock::now_ms()))
            .filter(Tokens::alive())
            .one(&self.db)
            .await
            .context("peek auth token")?;
        Ok(found.map(|row| row.user_id))
    }

    /// 作废账号某用途还没用的令牌（重设了密码后，别的重设信里的链接不能再用）。
    pub async fn revoke(&self, user_id: i64, purpose: AuthTokenPurpose) -> anyhow::Result<()> {
        Tokens::soft_delete()
            .filter(Tk::UserId.eq(user_id))
            .filter(Tk::Purpose.eq(purpose.as_str()))
            .filter(Tk::UsedAt.eq(0))
            .exec(&self.db)
            .await
            .context("revoke auth tokens")?;
        Ok(())
    }

    /// 过期超过一天的令牌硬删（`DataExpiry` 每天调）：留着只是一堆不能用的哈希。硬删是「只软删」的例外，
    /// 同 `MonthlyPartitionMaintainer::prune` 的理由——没有用处、还和账号连着的数据不该一直留着。
    pub async fn prune(&self, before_ms: i64) -> anyhow::Result<u64> {
        let result = Tokens::delete_many()
            .filter(Tk::ExpiresAt.lt(before_ms))
            .exec(&self.db)
            .await
            .context("delete expired auth tokens")?;
        Ok(result.rows_affected)
    }
}
