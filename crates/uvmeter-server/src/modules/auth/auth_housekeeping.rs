use chrono::{Duration, Utc};

use crate::modules::auth::auth_throttle::AuthThrottle;
use crate::modules::auth::auth_token_repository::AuthTokenRepository;

/// 删掉登录域里没用了的行：过期超过一天的邮件链接令牌、一天以前的限频记录（硬删，理由见两个 `prune`）。
///
/// 规则在登录域，什么时候跑由 `DataExpiry` 管（它每天在消费进程里跑一次，顺带调这里），不另起一个定时任务。
#[derive(Debug, Clone)]
pub struct AuthHousekeeping {
    tokens: AuthTokenRepository,
    throttle: AuthThrottle,
}

/// 一次清理删了多少行。
#[derive(Debug, Clone, Copy)]
pub struct AuthPruned {
    pub tokens: u64,
    pub throttle: u64,
}

impl AuthHousekeeping {
    /// 留一天：限频窗口最长一小时、链接最长 24 小时，多留一天方便排查「我没收到信」。
    const KEEP: Duration = Duration::days(1);

    pub fn new(tokens: AuthTokenRepository, throttle: AuthThrottle) -> Self {
        Self { tokens, throttle }
    }

    pub async fn run(&self) -> anyhow::Result<AuthPruned> {
        let before = (Utc::now() - Self::KEEP).timestamp_millis();
        Ok(AuthPruned {
            tokens: self.tokens.prune(before).await?,
            throttle: self.throttle.prune(before).await?,
        })
    }
}
