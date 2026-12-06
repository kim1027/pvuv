use anyhow::Context;
use chrono::Utc;
use sea_orm::{ActiveValue, ColumnTrait, DatabaseConnection, EntityTrait, PaginatorTrait, QueryFilter, QueryOrder};
use uvmeter_infra::snowflake::SnowflakeGenerator;

use crate::entity::audit::AuditedEntity;
use crate::entity::t_auth_throttle::{self, Column as Th, Entity as Throttle};
use crate::modules::auth::domain::{EmailAddress, ThrottleKind};

/// 按邮箱的频率限制（设计稿 02 文件头「Anti-abuse」）：Turnstile 挡机器，这里挡「人 + 脚本」对单个邮箱的反复尝试。
///
/// - 输错密码：同一邮箱 15 分钟内 5 次 → 先停一停（02i），连对的密码也不收，免得撞库脚本靠慢慢试绕过去；
/// - 发信：同一邮箱 60 秒内一封、一小时内最多 5 封（前端 02l / 02p 的「Send again in 0:48」倒计时对应 60 秒）。
///
/// 记在库里（不放进程内存）：多副本、重启都不会清零。按 IP 不限：Turnstile 已经管了来源，按 IP 会误伤公司、学校的共享出口。
#[derive(Debug, Clone)]
pub struct AuthThrottle {
    db: DatabaseConnection,
    ids: SnowflakeGenerator,
}

impl AuthThrottle {
    const FAILURE_WINDOW_MS: i64 = 15 * 60 * 1000;
    const MAX_FAILURES: u64 = 5;
    const RESEND_GAP_MS: i64 = 60 * 1000;
    const SEND_WINDOW_MS: i64 = 60 * 60 * 1000;
    const MAX_SENDS: u64 = 5;

    pub fn new(db: DatabaseConnection, ids: SnowflakeGenerator) -> Self {
        Self { db, ids }
    }

    /// 这个邮箱现在还能不能试密码。
    pub async fn sign_in_locked(&self, email: &EmailAddress) -> anyhow::Result<bool> {
        let failures = self
            .count_since(email, ThrottleKind::SignInFailed, Self::now() - Self::FAILURE_WINDOW_MS)
            .await?;
        Ok(failures >= Self::MAX_FAILURES)
    }

    pub async fn record_failure(&self, email: &EmailAddress) -> anyhow::Result<()> {
        self.record(email, ThrottleKind::SignInFailed).await
    }

    /// 能不能给这个邮箱发信；能就先记一笔（记了再发：发信失败也算一次，防止一直失败一直重试把对方邮箱轰炸）。
    pub async fn take_send(&self, email: &EmailAddress) -> anyhow::Result<bool> {
        let now = Self::now();
        if let Some(last) = self.last_at(email, ThrottleKind::EmailSent).await?
            && now - last < Self::RESEND_GAP_MS
        {
            return Ok(false);
        }
        if self.count_since(email, ThrottleKind::EmailSent, now - Self::SEND_WINDOW_MS).await? >= Self::MAX_SENDS {
            return Ok(false);
        }
        self.record(email, ThrottleKind::EmailSent).await?;
        Ok(true)
    }

    /// 超过一天的记录硬删（`DataExpiry` 每天调）：窗口最长一小时，旧行只是占地方。硬删理由同 `AuthTokenRepository::prune`。
    pub async fn prune(&self, before_ms: i64) -> anyhow::Result<u64> {
        let result = Throttle::delete_many()
            .filter(Th::CreatedAt.lt(before_ms))
            .exec(&self.db)
            .await
            .context("delete old auth throttle rows")?;
        Ok(result.rows_affected)
    }

    async fn record(&self, email: &EmailAddress, kind: ThrottleKind) -> anyhow::Result<()> {
        let row = t_auth_throttle::ActiveModel {
            id: ActiveValue::Set(self.ids.next_id()),
            email_hash: ActiveValue::Set(email.hash()),
            kind: ActiveValue::Set(kind.as_str().to_owned()),
            ..Default::default()
        };
        Throttle::insert(row)
            .exec_without_returning(&self.db)
            .await
            .context("record auth throttle")?;
        Ok(())
    }

    async fn count_since(&self, email: &EmailAddress, kind: ThrottleKind, since_ms: i64) -> anyhow::Result<u64> {
        Throttle::find()
            .filter(Th::EmailHash.eq(email.hash()))
            .filter(Th::Kind.eq(kind.as_str()))
            .filter(Th::CreatedAt.gte(since_ms))
            .filter(Throttle::alive())
            .count(&self.db)
            .await
            .context("count auth throttle")
    }

    async fn last_at(&self, email: &EmailAddress, kind: ThrottleKind) -> anyhow::Result<Option<i64>> {
        let last = Throttle::find()
            .filter(Th::EmailHash.eq(email.hash()))
            .filter(Th::Kind.eq(kind.as_str()))
            .filter(Throttle::alive())
            .order_by_desc(Th::CreatedAt)
            .one(&self.db)
            .await
            .context("find last auth throttle")?;
        Ok(last.map(|row| row.created_at))
    }

    /// 比较用应用机器的时钟（`created_at` 是库的时钟写的）：差几秒只影响窗口边缘，不影响对错。
    fn now() -> i64 {
        Utc::now().timestamp_millis()
    }
}
