use anyhow::Context;
use serde::{Deserialize, Serialize};

use crate::cloudflare::api_client::CloudflareApiClient;

/// Cloudflare Email Service 发信的配置（源站经 `UVMETER_EMAIL__*` 注入）。
///
/// 令牌单独配、不借用 `UVMETER_CLOUDFLARE__API_TOKEN`：发信只要 `Email Sending Write`，与队列 / KV 的令牌分开，
/// 哪一个泄露都只丢一种权限。发信域名要先在 Cloudflare 上开通 Email Sending（`DEPLOY.md`）。
#[derive(Debug, Clone, Deserialize)]
pub struct EmailSendingConfig {
    pub account_id: String,
    pub api_token: String,
    /// 发件地址，必须在已开通发信的域名下，如 `no-reply@mail.uvmeter.ai`。
    pub from_address: String,
    /// 发件人显示名，如 `Uvmeter`。
    pub from_name: String,
}

/// 一封要发的信（只有一个收件人：本项目只发账号相关的事务邮件）。
#[derive(Debug, Clone)]
pub struct OutgoingEmail {
    pub to: String,
    pub subject: String,
    /// 纯文本版：有的客户端只显示它，也帮垃圾邮件评分。
    pub text: String,
    pub html: String,
}

/// 发信接口的请求体（`POST /accounts/{account_id}/email/sending/send`）。REST 接口的地址对象叫 `address`
/// （Workers 绑定里叫 `email`，两套别混）。
#[derive(Debug, Serialize)]
struct SendBody<'a> {
    from: Address<'a>,
    to: &'a str,
    subject: &'a str,
    text: &'a str,
    html: &'a str,
}

#[derive(Debug, Serialize)]
struct Address<'a> {
    address: &'a str,
    name: &'a str,
}

#[derive(Debug, Deserialize)]
struct SendResult {
    message_id: String,
}

/// Cloudflare Email Service 的 REST 发信（只认 Cloudflare 协议，不认业务；信的内容由调用方写）。
///
/// 用 REST 而不是 Worker 的 `send_email` 绑定：发信的是 Railway 上的源站，直接调接口少一跳、少一个内部接口要守
/// （2026-12-05 用户「后端直接调 Cloudflare 发信接口」）。
#[derive(Debug, Clone)]
pub struct EmailSendingClient {
    api: CloudflareApiClient,
    from_address: String,
    from_name: String,
}

impl EmailSendingClient {
    pub fn new(config: &EmailSendingConfig) -> anyhow::Result<Self> {
        Ok(Self {
            api: CloudflareApiClient::new(&config.account_id, &config.api_token)?,
            from_address: config.from_address.clone(),
            from_name: config.from_name.clone(),
        })
    }

    /// 发一封信，返回 Cloudflare 的 `message_id`（排查投递用）。失败时错误里带 Cloudflare 的错误码：
    /// 429（10004 限流）与 5xx 可以稍后重试，4xx 的其余错误（地址无效、发件域名没开通）重试也没用。
    pub async fn send(&self, email: &OutgoingEmail) -> anyhow::Result<String> {
        let body = SendBody {
            from: Address {
                address: &self.from_address,
                name: &self.from_name,
            },
            to: &email.to,
            subject: &email.subject,
            text: &email.text,
            html: &email.html,
        };
        let result: SendResult = self
            .api
            .post_account("email/sending/send", &body)
            .await
            .context("send email through cloudflare")?;
        Ok(result.message_id)
    }
}
