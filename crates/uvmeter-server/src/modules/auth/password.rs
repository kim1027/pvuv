use anyhow::Context;
use argon2::password_hash::SaltString;
use argon2::{Argon2, PasswordHash, PasswordHasher as _, PasswordVerifier};
use rand::RngExt;

use crate::modules::auth::error::AuthError;

/// 密码的长度规则与哈希（Argon2id，`Argon2::default()` = OWASP 推荐的 m=19 MiB、t=2、p=1）。
///
/// 规则只有长度（设计稿 02k「At least 8 characters」）：不要求大写、符号这类组合（NIST 800-63B 不推荐，只会逼出更好猜的密码）。
/// 存 PHC 字符串（`$argon2id$v=19$m=…$盐$哈希`），参数随哈希存，以后调参数不影响旧密码的校验。
///
/// 一次哈希几十毫秒的 CPU：放到阻塞线程池里算，不卡住 tokio 的工作线程。
#[derive(Debug, Clone)]
pub struct PasswordHasher {
    /// 用户不存在 / 没设密码时也拿它校验一次：每次登录都花同样的时间，没法靠响应快慢试出哪些邮箱有账号。
    dummy_hash: String,
}

impl PasswordHasher {
    pub const MIN_LEN: usize = 8;
    /// 上限防的是把超长输入喂给慢哈希拖垮服务（不是安全规则）；按字符数算，与前端一致。
    pub const MAX_LEN: usize = 128;
    const SALT_BYTES: usize = 16;

    pub fn new() -> anyhow::Result<Self> {
        Ok(Self {
            dummy_hash: Self::hash_now("uvmeter-timing-equalizer")?,
        })
    }

    /// 长度不合规回 [`AuthError::PasswordLength`]。
    pub fn check(password: &str) -> Result<(), AuthError> {
        let len = password.chars().count();
        if !(Self::MIN_LEN..=Self::MAX_LEN).contains(&len) {
            return Err(AuthError::PasswordLength);
        }
        Ok(())
    }

    pub async fn hash(&self, password: &str) -> anyhow::Result<String> {
        let password = password.to_owned();
        tokio::task::spawn_blocking(move || Self::hash_now(&password))
            .await
            .context("join password hashing")?
    }

    /// `stored` 为 `None`（账号不存在或没设密码）时照样算一次再回 false。
    pub async fn verify(&self, password: &str, stored: Option<&str>) -> bool {
        let known = stored.is_some();
        let stored = stored.unwrap_or(&self.dummy_hash).to_owned();
        let password = password.to_owned();
        let matched = tokio::task::spawn_blocking(move || {
            PasswordHash::new(&stored)
                .map(|parsed| Argon2::default().verify_password(password.as_bytes(), &parsed).is_ok())
                .unwrap_or(false)
        })
        .await
        .unwrap_or(false);
        known && matched
    }

    fn hash_now(password: &str) -> anyhow::Result<String> {
        // 盐用项目统一的 rand（与会话令牌同一个来源），不另开 argon2 的 OsRng 特性
        let mut bytes = [0u8; Self::SALT_BYTES];
        rand::rng().fill(&mut bytes);
        let salt = SaltString::encode_b64(&bytes).map_err(|err| anyhow::anyhow!("encode password salt: {err}"))?;
        let hash = Argon2::default()
            .hash_password(password.as_bytes(), &salt)
            .map_err(|err| anyhow::anyhow!("hash password: {err}"))?;
        Ok(hash.to_string())
    }
}
