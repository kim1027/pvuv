use uvmeter_infra::cloudflare::email_sending::OutgoingEmail;

use crate::infra::mailer::Mailer;
use crate::modules::auth::domain::{AccountLocale, EmailAddress};

/// 账号邮件的内容（设计稿 02 文件头「Emails」：三封信，平实的话，没有追踪像素、没有营销内容）：
/// 确认邮箱（24 小时）· 重设密码（1 小时）· 「你已经有账号了」（拿已注册的邮箱再注册时发它，代替报错，不让注册页暴露谁有账号）。
/// 每封信有英文与简体中文两版（2026-12-07 i18n 第 3 期），用哪一版由调用方按 `AccountLocale::for_mail` 定好传进来。
///
/// 链接里的令牌放在 `#` 后面（`/verify-email#token=…`）：片段不随请求发给服务器，不进访问日志，也不会经 Referer 泄露给页面上的第三方资源。
/// 前端读出来再 POST 给接口。链接不分语言：控制台的语言跟账号与浏览器走（前端 `AppLocale`），不跟地址走。
#[derive(Debug, Clone)]
pub struct AuthMailer {
    mailer: Mailer,
    /// 控制台的源（`UVMETER_AUTH__APP_BASE_URL`，如 `https://uvmeter.ai`），链接都指向它。
    app_base_url: String,
}

/// 一封信的几块文字；纯文本与 HTML 两个版本都从它生成，两版说的话一致。
struct Letter<'a> {
    copy: &'a LetterCopy,
    /// 信里的外壳文字（「或者粘贴这个链接」、落款、`lang`）。
    chrome: &'a MailCopy,
    /// 按钮指向的地址。
    url: String,
    /// 按钮下面的说明，`LetterCopy::after` 里的占位已经换掉。
    after: String,
}

/// 一封信的固定文字（一种语言一份）。
struct LetterCopy {
    subject: &'static str,
    lead: &'static str,
    /// 按钮上的字。
    action: &'static str,
    /// 按钮下面的说明；「已有账号」那封里有 `{reset}` 占位（重设密码页的地址）。
    after: &'static str,
}

/// 一种语言的整套账号邮件文字。
///
/// 英文版是改动前的原文，逐字未改（已经发出去过的信，说法保持一致）。中文版从英文译出，照 `docs/l10n/BRIEF.md`
/// 的口吻（界面用「你」、全角标点、中英文之间留空格）；与控制台语言包的 APP 批一起母语审校。
struct MailCopy {
    confirm: LetterCopy,
    reset: LetterCopy,
    already_registered: LetterCopy,
    /// HTML 版按钮下面那行「或者把链接粘贴到浏览器里」。
    paste_link: &'static str,
    /// 纯文本版「按钮字 + 冒号 + 地址」里的冒号：英文半角加空格，中文全角不加空格。
    label_colon: &'static str,
    /// 纯文本版的落款。
    sign_off: &'static str,
    /// `<html lang>`：部分邮件客户端按它挑中文字体，避免拿日文字形显示汉字。
    html_lang: &'static str,
    /// HTML 的字体栈。中文接在 Inter 后面列常见的简体中文字体（同 `frontend/tailwind.css` 的 `--font-sans`）；
    /// 英文保持原来的写法。
    font_family: &'static str,
}

impl MailCopy {
    const EN: Self = Self {
        confirm: LetterCopy {
            subject: "Confirm your email for Uvmeter",
            lead: "Confirm this email address to finish creating your Uvmeter account.",
            action: "Confirm email",
            after: "The link works for 24 hours and only once. If you didn't sign up for Uvmeter, ignore this email — no account is created until the link is used.",
        },
        reset: LetterCopy {
            subject: "Reset your Uvmeter password",
            lead: "Someone asked to set a new password for the Uvmeter account that uses this email.",
            action: "Set a new password",
            after: "The link works for 1 hour and only once. If you didn't ask, ignore this — your password hasn't changed.",
        },
        already_registered: LetterCopy {
            subject: "You already have an Uvmeter account",
            lead: "Someone tried to create an Uvmeter account with this email, but it already has one. You can sign in instead.",
            action: "Sign in",
            after: "Signed up with Google? Use Continue with Google. Forgot your password? Reset it here: {reset}\n\nIf you didn't try to sign up, ignore this email — nothing has changed.",
        },
        paste_link: "Or paste this link into your browser:",
        label_colon: ": ",
        sign_off: "— Uvmeter",
        html_lang: "en",
        font_family: "Inter,Arial,sans-serif",
    };

    /// 「使用 Google 账号继续」要与中文控制台登录页 Google 按钮（`auth.google.continue`）的译法一致，两边一起改。
    const ZH: Self = Self {
        confirm: LetterCopy {
            subject: "请确认你的 Uvmeter 注册邮箱",
            lead: "确认这个邮箱地址，即可完成 Uvmeter 账号注册。",
            action: "确认邮箱",
            after: "链接 24 小时内有效，只能使用一次。如果你没有注册过 Uvmeter，请忽略这封邮件；只要不点击链接，就不会创建账号。",
        },
        reset: LetterCopy {
            subject: "重设你的 Uvmeter 密码",
            lead: "有人申请为使用这个邮箱的 Uvmeter 账号设置新密码。",
            action: "设置新密码",
            after: "链接 1 小时内有效，只能使用一次。如果不是你本人申请，请忽略这封邮件，你的密码保持不变。",
        },
        already_registered: LetterCopy {
            subject: "你已经有 Uvmeter 账号了",
            lead: "有人尝试用这个邮箱注册 Uvmeter，但这个邮箱已经注册过账号，你可以直接登录。",
            action: "登录",
            after: "如果之前是用 Google 注册的，请点击「使用 Google 账号继续」。忘记密码？在这里重设：{reset}\n\n如果这不是你本人的操作，请忽略这封邮件，账号没有任何变化。",
        },
        paste_link: "也可以把这个链接复制到浏览器中打开：",
        label_colon: "：",
        sign_off: "— Uvmeter",
        html_lang: "zh-CN",
        font_family: "Inter,'PingFang SC','Hiragino Sans GB','Microsoft YaHei','Noto Sans SC',Arial,sans-serif",
    };

    fn of(locale: AccountLocale) -> &'static Self {
        match locale {
            AccountLocale::En => &Self::EN,
            AccountLocale::Zh => &Self::ZH,
        }
    }
}

impl AuthMailer {
    pub fn new(mailer: Mailer, app_base_url: &str) -> Self {
        Self {
            mailer,
            app_base_url: app_base_url.trim_end_matches('/').to_owned(),
        }
    }

    /// 确认邮箱的信（注册后、没确认就登录、点了「再发一封」）。
    pub async fn send_confirm(&self, to: &EmailAddress, token: &str, locale: AccountLocale) -> anyhow::Result<()> {
        let chrome = MailCopy::of(locale);
        let letter = Letter {
            copy: &chrome.confirm,
            chrome,
            url: format!("{}/verify-email#token={token}", self.app_base_url),
            after: chrome.confirm.after.to_owned(),
        };
        self.send(to, &letter).await
    }

    /// 重设密码的信（忘记密码；只用过 Google 的账号也靠它设第一个密码）。
    pub async fn send_reset(&self, to: &EmailAddress, token: &str, locale: AccountLocale) -> anyhow::Result<()> {
        let chrome = MailCopy::of(locale);
        let letter = Letter {
            copy: &chrome.reset,
            chrome,
            url: format!("{}/reset-password#token={token}", self.app_base_url),
            after: chrome.reset.after.to_owned(),
        };
        self.send(to, &letter).await
    }

    /// 「你已经有账号了」：拿已注册且确认过的邮箱再注册时发它。
    pub async fn send_already_registered(&self, to: &EmailAddress, locale: AccountLocale) -> anyhow::Result<()> {
        let chrome = MailCopy::of(locale);
        let reset = format!("{}/forgot-password", self.app_base_url);
        let letter = Letter {
            copy: &chrome.already_registered,
            chrome,
            url: format!("{}/login", self.app_base_url),
            after: chrome.already_registered.after.replace("{reset}", &reset),
        };
        self.send(to, &letter).await
    }

    async fn send(&self, to: &EmailAddress, letter: &Letter<'_>) -> anyhow::Result<()> {
        let email = OutgoingEmail {
            to: to.as_str().to_owned(),
            subject: letter.copy.subject.to_owned(),
            text: Self::text(letter),
            html: Self::html(letter),
        };
        self.mailer.send(&email).await
    }

    fn text(letter: &Letter<'_>) -> String {
        format!(
            "{lead}\n\n{action}{colon}{url}\n\n{after}\n\n{sign_off}",
            lead = letter.copy.lead,
            action = letter.copy.action,
            colon = letter.chrome.label_colon,
            url = letter.url,
            after = letter.after,
            sign_off = letter.chrome.sign_off,
        )
    }

    /// 一张浅色卡片：邮件客户端的深色模式各自为政，浅底深字在哪儿都读得清。颜色取「Violet day」令牌（`frontend/tailwind.css` 浅色：底 ground、卡片 surface、字 ink / muted、按钮 brand）。
    /// 只用行内样式与表格（邮件客户端不认 `<style>` 与 flex）。正文里没有用户输入（邮箱不回显），所以不需要转义。
    fn html(letter: &Letter<'_>) -> String {
        let button = format!(
            r#"<p style="margin:24px 0"><a href="{url}" style="display:inline-block;background:#6B3CF0;color:#FFFFFF;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:8px">{label}</a></p><p style="margin:0 0 16px;color:#6B6679;font-size:13px">{paste}<br><span style="word-break:break-all">{url}</span></p>"#,
            url = letter.url,
            label = letter.copy.action,
            paste = letter.chrome.paste_link,
        );
        let after = letter.after.replace('\n', "<br>");
        format!(
            r#"<!DOCTYPE html><html lang="{lang}"><body style="margin:0;background:#F7F6FB;font-family:{font};color:#17141F"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#FFFFFF;border-radius:12px;padding:32px"><tr><td><p style="margin:0 0 24px;font-weight:700;font-size:18px">Uvmeter</p><p style="margin:0;font-size:15px;line-height:1.6">{lead}</p>{button}<p style="margin:0;font-size:13px;line-height:1.6;color:#6B6679">{after}</p></td></tr></table></td></tr></table></body></html>"#,
            lang = letter.chrome.html_lang,
            font = letter.chrome.font_family,
            lead = letter.copy.lead,
        )
    }
}
