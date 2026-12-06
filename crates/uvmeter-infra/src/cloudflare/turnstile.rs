use std::time::Duration;

use anyhow::Context;
use serde::{Deserialize, Serialize};

/// Cloudflare Turnstile 的服务端密钥（源站经 `UVMETER_TURNSTILE__SECRET_KEY` 注入；站点密钥是公开值，在前端）。
///
/// 本地开发用 Cloudflare 的测试密钥 `1x0000000000000000000000000000000AA`（永远通过，只认测试令牌），线上用真密钥。
#[derive(Debug, Clone, Deserialize)]
pub struct TurnstileConfig {
    pub secret_key: String,
}

/// Siteverify 请求体（JSON 与表单都收，这里用 JSON）。
#[derive(Debug, Serialize)]
struct VerifyBody<'a> {
    secret: &'a str,
    response: &'a str,
}

/// Siteverify 响应（只取用得到的字段；`error-codes` 带连字符）。
#[derive(Debug, Deserialize)]
pub struct TurnstileOutcome {
    pub success: bool,
    #[serde(default, rename = "error-codes")]
    pub error_codes: Vec<String>,
    /// 令牌签发时所在的主机名（测试密钥恒为 `example.com`）。
    #[serde(default)]
    pub hostname: Option<String>,
}

/// Turnstile 服务端校验（只认 Cloudflare 协议，不认业务）：前端小部件给的令牌，必须由服务端拿密钥换一次结果才算数。
///
/// 令牌 5 分钟内有效、只能用一次（重放回 `timeout-or-duplicate`），所以每次提交都要前端重新取一个。
#[derive(Debug, Clone)]
pub struct TurnstileVerifier {
    http: reqwest::Client,
    secret_key: String,
}

impl TurnstileVerifier {
    const SITEVERIFY_URL: &'static str = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
    /// 令牌最长 2048 字符（Cloudflare 文档）：更长的直接当作无效，不发出去。
    const MAX_TOKEN_LEN: usize = 2048;
    /// Siteverify 通常百毫秒级返回；卡住时别让登录请求一直挂着。
    const REQUEST_TIMEOUT: Duration = Duration::from_secs(10);

    pub fn new(config: &TurnstileConfig) -> anyhow::Result<Self> {
        let http = reqwest::Client::builder()
            .timeout(Self::REQUEST_TIMEOUT)
            .build()
            .context("build turnstile http client")?;
        Ok(Self {
            http,
            secret_key: config.secret_key.clone(),
        })
    }

    /// 换一次令牌的结果。返回 `Err` 只代表没问到（网络、Cloudflare 出错），令牌无效是 `Ok(outcome)` 且 `success = false`。
    ///
    /// 不传访客 IP（`remoteip` 是可选项）：源站的请求经前端 Worker 的 `/api` 转发而来，拿到的来源 IP 不可靠，
    /// 传错的 IP 反而会让 Cloudflare 误判。
    pub async fn verify(&self, token: &str) -> anyhow::Result<TurnstileOutcome> {
        if token.is_empty() || token.len() > Self::MAX_TOKEN_LEN {
            return Ok(TurnstileOutcome {
                success: false,
                error_codes: vec!["invalid-input-response".to_owned()],
                hostname: None,
            });
        }
        let body = VerifyBody {
            secret: &self.secret_key,
            response: token,
        };
        self.http
            .post(Self::SITEVERIFY_URL)
            .json(&body)
            .send()
            .await
            .context("call turnstile siteverify")?
            .json()
            .await
            .context("decode turnstile siteverify response")
    }
}
