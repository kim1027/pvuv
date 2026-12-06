use uvmeter_infra::cloudflare::email_sending::OutgoingEmail;

use crate::infra::mailer::Mailer;
use crate::modules::auth::domain::EmailAddress;

/// 账号邮件的内容（设计稿 02 文件头「Emails」：三封信，平实的话，没有追踪像素、没有营销内容）：
/// 确认邮箱（24 小时）· 重设密码（1 小时）· 「你已经有账号了」（拿已注册的邮箱再注册时发它，代替报错，不让注册页暴露谁有账号）。
///
/// 链接里的令牌放在 `#` 后面（`/verify-email#token=…`）：片段不随请求发给服务器，不进访问日志，也不会经 Referer 泄露给页面上的第三方资源。
/// 前端读出来再 POST 给接口。
#[derive(Debug, Clone)]
pub struct AuthMailer {
    mailer: Mailer,
    /// 控制台的源（`UVMETER_AUTH__APP_BASE_URL`，如 `https://uvmeter.ai`），链接都指向它。
    app_base_url: String,
}

/// 一封信的几块文字；纯文本与 HTML 两个版本都从它生成，两版说的话一致。
struct Letter<'a> {
    subject: &'a str,
    lead: &'a str,
    action: Option<(&'a str, String)>,
    after: &'a str,
}

impl AuthMailer {
    pub fn new(mailer: Mailer, app_base_url: &str) -> Self {
        Self {
            mailer,
            app_base_url: app_base_url.trim_end_matches('/').to_owned(),
        }
    }

    /// 确认邮箱的信（注册后、没确认就登录、点了「再发一封」）。
    pub async fn send_confirm(&self, to: &EmailAddress, token: &str) -> anyhow::Result<()> {
        let letter = Letter {
            subject: "Confirm your email for Uvmeter",
            lead: "Confirm this email address to finish creating your Uvmeter account.",
            action: Some(("Confirm email", format!("{}/verify-email#token={token}", self.app_base_url))),
            after: "The link works for 24 hours and only once. If you didn't sign up for Uvmeter, ignore this email — no account is created until the link is used.",
        };
        self.send(to, &letter).await
    }

    /// 重设密码的信（忘记密码；只用过 Google 的账号也靠它设第一个密码）。
    pub async fn send_reset(&self, to: &EmailAddress, token: &str) -> anyhow::Result<()> {
        let letter = Letter {
            subject: "Reset your Uvmeter password",
            lead: "Someone asked to set a new password for the Uvmeter account that uses this email.",
            action: Some(("Set a new password", format!("{}/reset-password#token={token}", self.app_base_url))),
            after: "The link works for 1 hour and only once. If you didn't ask, ignore this — your password hasn't changed.",
        };
        self.send(to, &letter).await
    }

    /// 「你已经有账号了」：拿已注册且确认过的邮箱再注册时发它。
    pub async fn send_already_registered(&self, to: &EmailAddress) -> anyhow::Result<()> {
        let sign_in = format!("{}/login", self.app_base_url);
        let reset = format!("{}/forgot-password", self.app_base_url);
        let after = format!(
            "Signed up with Google? Use Continue with Google. Forgot your password? Reset it here: {reset}\n\nIf you didn't try to sign up, ignore this email — nothing has changed."
        );
        let letter = Letter {
            subject: "You already have an Uvmeter account",
            lead: "Someone tried to create an Uvmeter account with this email, but it already has one. You can sign in instead.",
            action: Some(("Sign in", sign_in)),
            after: &after,
        };
        self.send(to, &letter).await
    }

    async fn send(&self, to: &EmailAddress, letter: &Letter<'_>) -> anyhow::Result<()> {
        let email = OutgoingEmail {
            to: to.as_str().to_owned(),
            subject: letter.subject.to_owned(),
            text: Self::text(letter),
            html: Self::html(letter),
        };
        self.mailer.send(&email).await
    }

    fn text(letter: &Letter<'_>) -> String {
        let action = letter
            .action
            .as_ref()
            .map(|(label, url)| format!("{label}: {url}\n\n"))
            .unwrap_or_default();
        format!("{}\n\n{action}{}\n\n— Uvmeter", letter.lead, letter.after)
    }

    /// 一张浅色卡片：邮件客户端的深色模式各自为政，浅底深字在哪儿都读得清。颜色取「Violet day」令牌（`frontend/tailwind.css` 浅色：底 ground、卡片 surface、字 ink / muted、按钮 brand）。
    /// 只用行内样式与表格（邮件客户端不认 `<style>` 与 flex）。正文里没有用户输入（邮箱不回显），所以不需要转义。
    fn html(letter: &Letter<'_>) -> String {
        let button = letter
            .action
            .as_ref()
            .map(|(label, url)| {
                format!(
                    r#"<p style="margin:24px 0"><a href="{url}" style="display:inline-block;background:#6B3CF0;color:#FFFFFF;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:8px">{label}</a></p><p style="margin:0 0 16px;color:#6B6679;font-size:13px">Or paste this link into your browser:<br><span style="word-break:break-all">{url}</span></p>"#
                )
            })
            .unwrap_or_default();
        let after = letter.after.replace('\n', "<br>");
        format!(
            r#"<!DOCTYPE html><html><body style="margin:0;background:#F7F6FB;font-family:Inter,Arial,sans-serif;color:#17141F"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#FFFFFF;border-radius:12px;padding:32px"><tr><td><p style="margin:0 0 24px;font-weight:700;font-size:18px">Uvmeter</p><p style="margin:0;font-size:15px;line-height:1.6">{lead}</p>{button}<p style="margin:0;font-size:13px;line-height:1.6;color:#6B6679">{after}</p></td></tr></table></td></tr></table></body></html>"#,
            lead = letter.lead,
        )
    }
}
