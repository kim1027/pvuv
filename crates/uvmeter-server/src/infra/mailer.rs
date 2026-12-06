use tracing::{info, warn};
use uvmeter_infra::cloudflare::email_sending::{EmailSendingClient, OutgoingEmail};

/// 发信出口：配了 Cloudflare Email Service 就真的发，没配就把信写进日志（本地开发从日志里拿确认 / 重设链接）。
///
/// 放在源站 infra 而不是 `uvmeter-infra`：「没配就写日志」是本项目的开发约定，不是 Cloudflare 协议的一部分。
/// 账号邮件（`auth::auth_mailer`）用它，之后的用量与计费邮件也走它，不各自去接 Cloudflare。
#[derive(Debug, Clone)]
pub struct Mailer {
    client: Option<EmailSendingClient>,
}

impl Mailer {
    pub fn new(client: Option<EmailSendingClient>) -> Self {
        if client.is_none() {
            warn!("email sending is not configured (UVMETER_EMAIL__*): emails are written to the log instead of being sent");
        }
        Self { client }
    }

    /// 发一封信。失败返回错误，由调用方决定要不要让用户知道（账号邮件一律不让：回给前端的话不能透露信发没发）。
    pub async fn send(&self, email: &OutgoingEmail) -> anyhow::Result<()> {
        let Some(client) = &self.client else {
            // ⚠ 只在没配发信的环境（本地开发）走到这里：正文里有一次性链接，线上不能落进日志
            info!(to = %email.to, subject = %email.subject, body = %email.text, "email not sent (no email config), logged instead");
            return Ok(());
        };
        let message_id = client.send(email).await?;
        info!(subject = %email.subject, message_id = %message_id, "email sent");
        Ok(())
    }
}
