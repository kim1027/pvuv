/**
 * 服务条款 `/terms` 与隐私政策 `/privacy` 的文案（`pages/Legal`，设计稿 08 / 09 LegalScreen）。
 * **法律文字，逐字照搬**（2026-12-07 i18n 第 1 期从 `pages/Legal/content.ts` 原样搬来，一个标点都没动）；改正文时同步改
 * `LegalContent` 里这份文件的 `updated` 与 `scripts/prerender/routes.ts` 的 lastmod。各份文件的来历与「上线前必须做完」的清单在 `LegalContent` 的文件头。
 *
 * key：`legal.<terms|privacy>.<节 id>.title` / `.p<第几段>`；节 id 是页内锚点，发布后不改。
 * 参数：`{brand}` 品牌、`{email}` 支持邮箱、`{cap}` 暂停线的百分数（`PlanCatalog.CAP_MULTIPLE` × 100）、
 * `{plans}` 四档套餐那几句（由 `legal.terms.plans.first` / `.paid` 按 `PlanCatalog` 拼出，免得改价时条款漏改）。
 */
export default {
  // ---- 两份文件共用的外框 ----
  'legal.nav.label': 'Legal documents',
  'legal.nav.terms': 'Terms',
  'legal.nav.privacy': 'Privacy',
  'legal.contents': 'Contents',
  'legal.kicker': 'Legal',
  // `<time>` 包住日期（`{date}`，已按长日期格式化）
  'legal.updated': 'Last updated <time>{date}</time>',
  // 只在译本页顶显示（英文原文页不出这一句，`pages/Legal`）：用户 2026-12-07「出中文版，以英文为准」
  'legal.translationNotice': 'This translation is for reference only. If it differs from the English version, the English version prevails.',
  // `<mail>` 包住支持邮箱的 mailto 链接
  'legal.questions': 'Questions about this document: <mail>{email}</mail>',
  // `<title>`：`{doc}` 是文件名（Terms of Service / Privacy Policy）
  'legal.seo.title': '{doc} — {brand}',

  // 「Plans and usage」第一段的每档一句（写法与设计稿逐字一致）：第一档（Free）写全「human pageviews a month」、不带价；其余带价。
  // `{pageviews}` 是千分位写法，`{month}` / `{year}` 是美元整数（写成「USD 9」，不带 $）
  'legal.terms.plans.first': '{plan}: {pageviews} human pageviews a month and {sites} sites.',
  'legal.terms.plans.paid': '{plan}: {pageviews} and {sites} sites, USD {month} a month or {year} a year.',

  // ==== Terms of Service（最后改于 2026-12-07：「The service」两句去掉 AdSense 品牌与 ad guard，设计稿 08 同日）====
  'legal.terms.title': 'Terms of Service',
  'legal.terms.intro':
    'The rules for using {brand}: plans and billing, your websites and their visitors, acceptable use, and what happens if something goes wrong.',
  'legal.terms.who.title': 'Who we are',
  'legal.terms.who.p1':
    '{brand} ("we", "us") runs uvmeter.ai, a web analytics service. A script you add to your website reports visits to us; we label each pageview clean, suspect, bot or crawler and show you reports that count humans only.',
  'legal.terms.who.p2':
    'These Terms are an agreement between you and {brand}. If you use {brand} for an organisation, you accept them on its behalf and confirm you are allowed to.',
  'legal.terms.eligibility.title': 'Eligibility',
  'legal.terms.eligibility.p1':
    'You must be at least 18 and able to enter a binding contract. You sign in with a Google account or with an email address and password; keep them secure, because anyone using them can use your {brand} account.',
  'legal.terms.service.title': 'The service',
  'legal.terms.service.p1': 'Reading our public pages is free. Adding sites and seeing reports requires signing in.',
  // 2026-12-07 用户「AdSense 先不提，等我们把功能上了」：免责本身保留，只去掉品牌名（设计稿 08 LegalScreen 同日的两句）。
  // 广告防护上线时，写到它的条款要与它同版上线
  'legal.terms.service.p2':
    'Verdicts are automated estimates. Some bots will look human and, rarely, a person will look like a bot. We do not guarantee any particular result, and we cannot guarantee that any ad network will agree with our verdicts or will not act on your account. Those decisions are theirs.',
  'legal.terms.service.p3': 'Features marked "Soon" are not available yet. Features may change over time.',
  'legal.terms.plans.title': 'Plans and usage',
  'legal.terms.plans.p1': '{plans} Current prices are always on the Pricing page.',
  'legal.terms.plans.p2':
    'Usage is the number of pageviews judged clean across all your sites in a calendar month (UTC). Visits judged suspect, bot or crawler are never counted toward your plan.',
  'legal.terms.plans.p3':
    'We email you at 80% and 100% of your plan. Going over does not cost extra and recording continues up to twice your plan. At {cap}%, we pause collection for all your sites until the first day of the next month (UTC), or until you move to a larger plan; visits in that time are not recorded. If you are over your plan two months in a row, we will ask you to move to a plan that fits.',
  'legal.terms.plans.p4':
    'We may rate-limit traffic that threatens the service, such as a flood of requests, to keep {brand} running for everyone.',
  'legal.terms.billing.title': 'Billing, renewals and refunds',
  'legal.terms.billing.p1':
    'Prices are in US dollars. Waffo Pancake is the merchant of record for all purchases: it runs checkout, charges your payment method and handles sales tax and VAT, and its own terms apply to the payment.',
  'legal.terms.billing.p2':
    'Paid plans renew every month or year until you cancel. You can cancel anytime from Plan & usage; your plan stays active until the end of the period you paid for, then your account moves to Free. Upgrades start as soon as payment goes through, and the unused part of your current period is credited. Downgrades take effect at the end of the paid period.',
  'legal.terms.billing.p3':
    'If a renewal payment fails, we email you and Waffo Pancake tries again over the following days. If none of those tries succeeds, your paid plan ends and your account moves to Free. Sites over the Free limit keep collecting, but you cannot add more until you are within it.',
  'legal.terms.billing.p4':
    'All payments are final, except duplicate charges, charges made after a cancellation took effect, and rights you have under mandatory consumer law. Please email {email} before disputing a charge with your bank.',
  'legal.terms.billing.p5': 'If we change a price, we will email you at least 30 days before the new price applies to your next renewal.',
  'legal.terms.sites.title': 'Your websites and data',
  'legal.terms.sites.p1': 'Only add websites that you own or are authorised to measure.',
  'legal.terms.sites.p2':
    'You keep ownership of the analytics data collected from your websites. You give us a limited licence to process it only to provide the service to you. We do not sell it, and we do not use it to build profiles of people across websites.',
  'legal.terms.visitors.title': 'Your visitors',
  'legal.terms.visitors.p1':
    'When our script runs on your website, we process your visitors’ data on your behalf, and you decide what is collected by how you set it up. You are responsible for telling your visitors about it in your own privacy notice and for getting their consent where the law requires it. Our script sets a first-party cookie; the Privacy Policy lists everything it stores.',
  'legal.terms.visitors.p2':
    'Do not send personal data to {brand}: no names, email addresses, phone numbers or other details that identify a person in user IDs, event properties or page addresses, and never sensitive data such as health or financial information.',
  'legal.terms.use.title': 'Acceptable use',
  'legal.terms.use.p1':
    'You may not use {brand} unlawfully; install it on websites you are not authorised to measure; send fake or generated traffic to it; probe, reverse or try to defeat its bot detection; scrape, overload or disrupt it; resell it as a competing service; or use its reports to track or target individual people.',
  'legal.terms.ip.title': 'Intellectual property',
  'legal.terms.ip.p1':
    '{brand} owns its brand and the hosted service. Where we publish source code, its own licence applies to that code. Your reports are yours to use for any lawful purpose.',
  'legal.terms.third.title': 'Third-party services',
  'legal.terms.third.p1':
    '{brand} runs on Cloudflare, Railway and Supabase, uses Google for sign-in with Google and Waffo Pancake for payments; Cloudflare also sends our account emails and checks our sign-in forms for bots. They receive the data needed to deliver the service, as described in the Privacy Policy.',
  'legal.terms.disclaimers.title': 'Disclaimers',
  'legal.terms.disclaimers.p1':
    'The service is provided "as is", without warranties of accuracy, uptime or data preservation, to the extent the law allows.',
  'legal.terms.liability.title': 'Limitation of liability',
  'legal.terms.liability.p1':
    'We are not liable for indirect or consequential damages, including lost advertising revenue or actions an ad network takes on your account. Our total liability is limited to the greater of the amount you paid us in the three months before the claim, or USD 50.',
  'legal.terms.indemnity.title': 'Indemnity',
  'legal.terms.indemnity.p1':
    'You agree to defend and indemnify {brand} against claims arising from your websites, your visitors’ data you sent us, your misuse of the service, or your breach of these Terms.',
  'legal.terms.enforcement.title': 'Enforcement',
  'legal.terms.enforcement.p1':
    'If you break these Terms we may take proportionate action: a warning, rate limits, stopping collection for a site, suspending or closing your account, and reporting to the authorities where the law requires it.',
  'legal.terms.enforcement.p2': 'You can appeal within 30 days by emailing {email} with "Appeal" in the subject line.',
  'legal.terms.termination.title': 'Closing your account',
  'legal.terms.termination.p1':
    'You can close your account at any time by emailing {email} from the address you sign in with. Cancel any paid plan first; closing does not refund the current period.',
  'legal.terms.termination.p2':
    'After closing, your account and sites are deleted within 30 days. Visit data from your sites can no longer be reached and is deleted when it reaches the 24-month retention limit, or sooner if you ask.',
  'legal.terms.changes.title': 'Changes to these Terms',
  'legal.terms.changes.p1':
    'We may update these Terms and will change the "Last updated" date. If a change affects paid plans, we will email you at least 30 days before it applies. Continuing to use {brand} means you accept the updated Terms.',
  'legal.terms.general.title': 'General',
  'legal.terms.general.p1':
    'These Terms are the entire agreement between you and us. If any part is unenforceable, the rest still applies. Not enforcing a right is not a waiver of it.',
  'legal.terms.general.p2':
    'These Terms are governed by the laws of the place where {brand} principally operates. Mandatory consumer protections in your country still apply.',
  'legal.terms.contact.title': 'Contact',
  'legal.terms.contact.p1': '{email}',

  // ==== Privacy Policy（最后改于 2026-12-06：补上邮箱 + 密码登录与 Turnstile；2026-12-07 去 AdSense 时没动，隐私政策从没提过 AdSense）====
  'legal.privacy.title': 'Privacy Policy',
  'legal.privacy.intro':
    'What {brand} collects from customers and from visitors to their websites, how long we keep it, who we share it with, and your rights.',
  'legal.privacy.who.title': 'Who we are and who this covers',
  'legal.privacy.who.p1':
    '{brand} ("we", "us") runs uvmeter.ai, a web analytics service. Privacy questions and data requests go to {email}.',
  'legal.privacy.who.p2':
    'This policy covers two groups. Customers are people who sign in to {brand}; for their data we decide how it is used. Visitors are people who visit a website that uses {brand}; for their data we act on behalf of that website’s owner, who decides how it is used. If you are a visitor, the website’s own privacy notice applies first, and its owner is the best person to ask. We will help them answer you.',
  'legal.privacy.customers.title': 'What we collect from customers',
  'legal.privacy.customers.p1':
    'From Google sign-in: your Google account ID, email address, name and profile picture address. If you sign up with an email address: that address and your password, which we store only as a one-way hash and can never read. We also keep when you confirmed your email, when you last signed in, the sites you add (their names and domains), your plan and payment status from Waffo Pancake (never your full card number), and the emails you send us.',
  'legal.privacy.visitors.title': 'What the script collects from visitors',
  'legal.privacy.visitors.p1':
    'The page address (including any campaign tags and ad click IDs in it), the referring page, event names and properties the website sends, a random visitor ID and session ID, the website’s own user ID if it calls identify, screen size, browser language, and how long the page was visible.',
  'legal.privacy.visitors.p2':
    'Five yes/no browser signals: whether the browser reports automation, whether automation tools left traces, whether the device and screen contradict each other, whether the visitor interacted with the page, and whether a hidden honeypot link was clicked.',
  'legal.privacy.visitors.p3':
    'At our edge, from Cloudflare: country, region, city and time zone, the network (AS number and name), the data centre, HTTP protocol, TLS version and the browser’s user agent. The IP address is turned into keyed hashes of the address and of its network range (/24 for IPv4, /48 for IPv6) before anything is stored. We never store the IP address, and we do not fingerprint devices or track people across websites.',
  'legal.privacy.cookies.title': 'Cookies and storage',
  'legal.privacy.cookies.p1':
    'On websites that use {brand}, the script sets one first-party cookie, _hm_vid, holding a random visitor ID for 13 months, with a copy in local storage. It keeps the current session in local storage (_hm_ses; a session ends after 30 minutes without activity or at midnight UTC) and, if the website calls identify, its user ID (_hm_uid). Nothing is shared across other websites.',
  'legal.privacy.cookies.p2':
    'On uvmeter.ai, a sign-in cookie (uvmeter_session) keeps you signed in for up to 30 days. uvmeter.ai measures its own traffic with {brand}, so the script’s storage above applies here too. We use no advertising cookies.',
  'legal.privacy.use.title': 'How we use information',
  'legal.privacy.use.p1':
    'To record visits and label them, show reports, keep you signed in, run billing and usage alerts, keep the service secure, answer your emails, and enforce our Terms. We do not sell personal data, build advertising profiles, or use your data to train AI models.',
  'legal.privacy.sharing.title': 'Who we share it with',
  'legal.privacy.sharing.p1':
    'Service providers that run {brand} for us: Cloudflare (collection at the edge, queueing, our website; account emails: sign-in links, usage alerts and billing notices, for which it receives your email address and the message; and Turnstile, the bot check on our sign-in forms, which sees your browser and IP address), Railway (servers), Supabase (database), Google (sign-in) and Waffo Pancake (payments). Each receives only what it needs. We also share information if the law requires it.',
  'legal.privacy.retention.title': 'How long we keep it',
  'legal.privacy.retention.p1':
    'Visit data is kept for 24 months and then deleted, a month at a time. Account data is kept while your account is open and deleted within 30 days after you close it; payment records are kept as long as tax law requires. Sign-in sessions end after 30 days; email confirmation links stop working after 24 hours and password reset links after 1 hour.',
  'legal.privacy.security.title': 'Security',
  'legal.privacy.security.p1':
    'Connections are encrypted. IP addresses are hashed with a secret key at the edge, and passwords and sign-in tokens are stored only as hashes. Access to production data is limited. No method of transmission or storage is completely secure.',
  'legal.privacy.rights.title': 'Your choices and rights',
  'legal.privacy.rights.p1': 'Customers can ask us by email to access, correct, export or delete their data, or close their account.',
  'legal.privacy.rights.p2':
    'Visitors can ask the website’s owner, or email us and we will pass the request on and help. Depending on where you live, you may have the right to access, correct, delete or get a copy of your data, or to object to processing.',
  'legal.privacy.international.title': 'International processing',
  'legal.privacy.international.p1':
    'Your data may be processed in the United States and other countries, which may have different data-protection laws.',
  'legal.privacy.children.title': 'Children',
  'legal.privacy.children.p1':
    '{brand} accounts are for adults. The script is not designed to collect information about children, and websites aimed at children should not use it.',
  'legal.privacy.changes.title': 'Changes to this Policy',
  'legal.privacy.changes.p1':
    'We may update this Policy and will change the "Last updated" date when we do. We will email customers about significant changes.',
  'legal.privacy.contact.title': 'Contact',
  'legal.privacy.contact.p1': 'Privacy questions and data requests: {email}',
};
