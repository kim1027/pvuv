import type en from '@/locales/en/legal';

/**
 * 中文 legal 模块（与 `@/locales/en/legal` 一一对应，2026-12-07 i18n 第 2 期；译名表 `docs/l10n/zh-glossary.md`）。
 *
 * - **以英文版为准**（用户 2026-12-07「出中文版，以英文为准」）：这里是参考译文，逐句对译、不增删、不弱化任何义务、权利、数字、日期、
 *   当事方；正文用「您」（系统设计 §5）。页顶的「以英文版为准」一句不在本模块已有的 key 里，由页面另加。
 * - 定义词前后一致：「我们」= {brand}；「客户」= 登录 {brand} 的人；「访客」= 访问使用 {brand} 的网站的人；「服务」= {brand} 提供的服务；
 *   「本条款」「本政策」指各自整份文件。判定名 clean / suspect / bot / crawler 不译（用户 2026-12-07），Cookie 名、服务商名照写。
 * - 控制台页名用中文（译名表）：Pricing → 「价格」页，Plan & usage → 「套餐与用量」；「Soon」→「即将推出」（界面上的标签就是这几个字）。
 * - 英文的「USD 50」「USD {month} a month」写成「50 美元」「每月 {month} 美元」（数字与币种不变）。每档付费套餐那句英文省掉了
 *   「human pageviews」，中文照第一档补成「次真人浏览」：只是把单位说全，口径与英文相同。
 */
export default {
  'legal.nav.label': '法律文件',
  'legal.nav.terms': '服务条款',
  'legal.nav.privacy': '隐私政策',
  'legal.contents': '目录',
  'legal.kicker': '法律信息',
  'legal.updated': '最后更新：<time>{date}</time>',
  'legal.translationNotice': '本中文版仅供参考；如与英文版有任何不一致，以英文版为准。',
  'legal.questions': '对本文件有疑问，请联系：<mail>{email}</mail>',
  'legal.seo.title': '{doc} — {brand}',

  'legal.terms.plans.first': '{plan}：每月 {pageviews}次真人浏览，{sites} 个站点。',
  'legal.terms.plans.paid': '{plan}：{pageviews}次真人浏览，{sites} 个站点，每月 {month} 美元或每年 {year} 美元。',

  'legal.terms.title': '服务条款',
  'legal.terms.intro': '使用 {brand} 的规则：套餐与计费、您的网站及其访客、可接受的使用方式，以及出现问题时如何处理。',
  'legal.terms.who.title': '我们是谁',
  'legal.terms.who.p1':
    '{brand}（下称「我们」）运营网站流量统计服务 uvmeter.ai。您添加到网站上的脚本会把访问上报给我们；我们为每次浏览给出 clean、suspect、bot 或 crawler 的判定，并向您提供只统计真人的报表。',
  'legal.terms.who.p2':
    '本条款是您与 {brand} 之间的协议。如果您代表某个组织使用 {brand}，即表示您代表该组织接受本条款，并确认您有权这样做。',
  'legal.terms.eligibility.title': '使用资格',
  'legal.terms.eligibility.p1':
    '您必须年满 18 周岁，并能够订立具有约束力的合同。您可以用 Google 账号，或用邮箱地址和密码登录；请妥善保管，因为任何使用它们的人都能使用您的 {brand} 账号。',
  'legal.terms.service.title': '服务内容',
  'legal.terms.service.p1': '浏览我们的公开页面是免费的。添加站点和查看报表需要登录。',
  'legal.terms.service.p2':
    '判定是自动给出的估计。有些机器人看起来会像真人，极少数情况下，真人也会看起来像机器人。我们不保证任何特定结果，也不能保证任何广告网络会认同我们的判定，或不会对您的账号采取措施。这些决定由它们自行作出。',
  'legal.terms.service.p3': '标有「即将推出」的功能目前尚不可用。功能可能随时间变化。',
  'legal.terms.plans.title': '套餐与用量',
  'legal.terms.plans.p1': '{plans}现行价格始终以「价格」页为准。',
  'legal.terms.plans.p2':
    '用量是指一个自然月（UTC）内，您所有站点中判定为 clean 的浏览量。判定为 suspect、bot 或 crawler 的访问永远不计入您的套餐用量。',
  'legal.terms.plans.p3':
    '用量达到套餐额度的 80% 和 100% 时，我们会发邮件通知您。超出额度不会额外收费，记录会持续到套餐额度的两倍。达到 {cap}% 时，我们会暂停您所有站点的采集，直到下个月第一天（UTC），或直到您换到更大的套餐；暂停期间的访问不会被记录。如果您连续两个月超出套餐额度，我们会请您换到合适的套餐。',
  'legal.terms.plans.p4': '为了让 {brand} 对所有人保持正常运行，我们可能会对威胁服务的流量（例如大量涌入的请求）进行限流。',
  'legal.terms.billing.title': '计费、续费与退款',
  'legal.terms.billing.p1':
    '价格以美元计。所有购买的记录商户（merchant of record）为 Waffo Pancake：由它负责结账、从您的支付方式扣款并处理销售税和增值税，付款适用它自己的条款。',
  'legal.terms.billing.p2':
    '付费套餐按月或按年自动续费，直到您取消为止。您可以随时在「套餐与用量」中取消；套餐在您已付费的周期结束前保持有效，之后账号转为 Free。升级在付款成功后立即生效，当前周期未使用的部分会折算抵扣。降级在已付费周期结束时生效。',
  'legal.terms.billing.p3':
    '如果续费扣款失败，我们会发邮件通知您，Waffo Pancake 会在之后几天内重试。如果所有重试都未成功，您的付费套餐结束，账号转为 Free。超出 Free 限额的站点会继续采集，但在回到限额以内之前，您不能再添加站点。',
  'legal.terms.billing.p4':
    '所有付款均不予退还，但以下情况除外：重复扣款、取消生效后产生的扣款，以及强制性消费者保护法赋予您的权利。在向银行就某笔扣款提出争议之前，请先发邮件至 {email}。',
  'legal.terms.billing.p5': '如果我们调整价格，会在新价格适用于您下一次续费的至少 30 天前发邮件通知您。',
  'legal.terms.sites.title': '您的网站与数据',
  'legal.terms.sites.p1': '只能添加您拥有或已获授权进行统计的网站。',
  'legal.terms.sites.p2':
    '从您的网站收集的统计数据归您所有。您授予我们一项有限许可，仅为向您提供服务而处理这些数据。我们不出售这些数据，也不用它们建立跨网站的个人画像。',
  'legal.terms.visitors.title': '您的访客',
  'legal.terms.visitors.p1':
    '我们的脚本在您的网站上运行时，我们代表您处理您访客的数据，收集哪些内容由您的设置方式决定。您有责任在您自己的隐私声明中告知访客，并在法律要求时征得他们的同意。我们的脚本会设置一个第一方 Cookie；它存储的全部内容列在隐私政策中。',
  'legal.terms.visitors.p2':
    '不要向 {brand} 发送个人数据：不要在用户 ID、事件属性或页面地址中包含姓名、邮箱地址、电话号码或其他能识别个人身份的信息，也绝不能发送健康、财务等敏感数据。',
  'legal.terms.use.title': '可接受的使用',
  'legal.terms.use.p1':
    '您不得：以违法方式使用 {brand}；将其安装在您无权统计的网站上；向其发送伪造或生成的流量；探测、逆向分析或试图绕过其机器人识别；对其进行抓取、使其过载或干扰其运行；将其作为竞争性服务转售；或利用其报表追踪或针对特定个人。',
  'legal.terms.ip.title': '知识产权',
  'legal.terms.ip.p1': '{brand} 拥有其品牌和托管服务。我们公开发布源代码的，该代码适用其自身的许可证。您可以将自己的报表用于任何合法目的。',
  'legal.terms.third.title': '第三方服务',
  'legal.terms.third.p1':
    '{brand} 运行在 Cloudflare、Railway 和 Supabase 上，使用 Google 提供 Google 登录，使用 Waffo Pancake 处理付款；Cloudflare 还负责发送我们的账号邮件，并检查我们的登录表单是否有机器人。它们会收到提供服务所需的数据，详见隐私政策。',
  'legal.terms.disclaimers.title': '免责声明',
  'legal.terms.disclaimers.p1': '在法律允许的范围内，本服务按「现状」提供，不对准确性、可用时间或数据留存作任何保证。',
  'legal.terms.liability.title': '责任限制',
  'legal.terms.liability.p1':
    '我们不对间接或后果性损失承担责任，包括广告收入损失或广告网络对您账号采取的措施。我们的责任总额以下列两者中较高者为限：您在提出索赔前三个月内向我们支付的金额，或 50 美元。',
  'legal.terms.indemnity.title': '赔偿',
  'legal.terms.indemnity.p1':
    '对于因您的网站、您发送给我们的访客数据、您对服务的不当使用或您违反本条款而引起的索赔，您同意为 {brand} 抗辩并使其免受损失。',
  'legal.terms.enforcement.title': '违规处理',
  'legal.terms.enforcement.p1':
    '如果您违反本条款，我们可能采取相称的措施：警告、限流、停止某个站点的采集、暂停或关闭您的账号，以及在法律要求时向有关部门报告。',
  'legal.terms.enforcement.p2': '您可以在 30 天内发邮件至 {email} 提出申诉，邮件主题请注明「Appeal」。',
  'legal.terms.termination.title': '关闭账号',
  'legal.terms.termination.p1': '您可以随时用登录所用的邮箱发邮件至 {email}，要求关闭账号。请先取消所有付费套餐；关闭账号不会退还当前周期的费用。',
  'legal.terms.termination.p2':
    '关闭后，您的账号和站点会在 30 天内删除。您站点的访问数据将无法再查看，并在达到 24 个月的保留期限时删除；如您提出要求，也可以更早删除。',
  'legal.terms.changes.title': '本条款的变更',
  'legal.terms.changes.p1':
    '我们可能会更新本条款，并相应修改「最后更新」日期。如果变更影响付费套餐，我们会在变更生效前至少 30 天发邮件通知您。继续使用 {brand} 即表示您接受更新后的条款。',
  'legal.terms.general.title': '一般条款',
  'legal.terms.general.p1': '本条款构成您与我们之间的完整协议。如果任何部分无法执行，其余部分仍然有效。未行使某项权利不构成对该权利的放弃。',
  'legal.terms.general.p2': '本条款受 {brand} 主要经营地的法律管辖。您所在国家的强制性消费者保护规定仍然适用。',
  'legal.terms.contact.title': '联系我们',
  'legal.terms.contact.p1': '{email}',

  'legal.privacy.title': '隐私政策',
  'legal.privacy.intro': '{brand} 从客户及其网站的访客那里收集哪些信息、保留多久、与谁共享，以及您享有的权利。',
  'legal.privacy.who.title': '我们是谁，本政策适用于谁',
  'legal.privacy.who.p1': '{brand}（下称「我们」）运营网站流量统计服务 uvmeter.ai。隐私问题和数据请求请发送至 {email}。',
  'legal.privacy.who.p2':
    '本政策适用于两类人。客户是登录 {brand} 的人；对于客户的数据，由我们决定如何使用。访客是访问使用 {brand} 的网站的人；对于访客的数据，我们代表该网站的所有者行事，由所有者决定如何使用。如果您是访客，首先适用该网站自己的隐私声明，向网站所有者询问最为合适。我们会协助他们答复您。',
  'legal.privacy.customers.title': '我们从客户那里收集的信息',
  'legal.privacy.customers.p1':
    '通过 Google 登录时：您的 Google 账号 ID、邮箱地址、姓名和头像地址。如果您用邮箱地址注册：该邮箱地址和您的密码，密码只以单向哈希存储，我们永远无法读取。我们还会保存您确认邮箱的时间、最近一次登录的时间、您添加的站点（名称和域名）、来自 Waffo Pancake 的套餐和付款状态（绝不包括完整卡号），以及您发给我们的邮件。',
  'legal.privacy.visitors.title': '脚本从访客那里收集的信息',
  'legal.privacy.visitors.p1':
    '页面地址（包括其中的活动参数和广告点击 ID）、来源页、网站发送的事件名称和属性、一个随机访客 ID 和访问 ID、网站调用 identify 时传入的该网站自己的用户 ID、屏幕尺寸、浏览器语言，以及页面可见的时长。',
  'legal.privacy.visitors.p2':
    '五项「是 / 否」形式的浏览器信号：浏览器是否报告处于自动化控制、自动化工具是否留下痕迹、设备与屏幕是否相互矛盾、访客是否与页面有过交互，以及是否点击了隐藏的蜜罐链接。',
  'legal.privacy.visitors.p3':
    '在我们的边缘节点，从 Cloudflare 获取：国家、地区、城市和时区，网络（AS 编号和名称），数据中心，HTTP 协议，TLS 版本，以及浏览器的 User-Agent。在存储任何内容之前，IP 地址会被转换为该地址及其网段（IPv4 为 /24，IPv6 为 /48）的带密钥哈希。我们从不存储 IP 地址，也不对设备做指纹识别或跨网站追踪个人。',
  'legal.privacy.cookies.title': 'Cookie 与存储',
  'legal.privacy.cookies.p1':
    '在使用 {brand} 的网站上，脚本会设置一个第一方 Cookie _hm_vid，保存一个随机访客 ID，有效期 13 个月，并在本地存储中保留一份副本。它在本地存储中保存当前访问（_hm_ses；30 分钟无活动或到 UTC 午夜时访问结束），如果网站调用 identify，还会保存其用户 ID（_hm_uid）。这些内容不会与其他网站共享。',
  'legal.privacy.cookies.p2':
    '在 uvmeter.ai 上，一个登录 Cookie（uvmeter_session）会让您保持登录状态，最长 30 天。uvmeter.ai 用 {brand} 统计自己的流量，所以上述脚本存储同样适用于本站。我们不使用任何广告 Cookie。',
  'legal.privacy.use.title': '我们如何使用信息',
  'legal.privacy.use.p1':
    '用于记录访问并给出判定、展示报表、保持您的登录状态、处理计费和用量提醒、保障服务安全、回复您的邮件，以及执行我们的条款。我们不出售个人数据，不建立广告画像，也不用您的数据训练 AI 模型。',
  'legal.privacy.sharing.title': '我们与谁共享',
  'legal.privacy.sharing.p1':
    '为我们运行 {brand} 的服务提供商：Cloudflare（边缘采集、队列、我们的网站；账号邮件，即登录链接、用量提醒和账单通知，为此它会收到您的邮箱地址和邮件内容；以及 Turnstile，即我们登录表单上的机器人检查，它能看到您的浏览器和 IP 地址）、Railway（服务器）、Supabase（数据库）、Google（登录）和 Waffo Pancake（付款）。每家只收到其所需的信息。法律要求时，我们也会共享信息。',
  'legal.privacy.retention.title': '我们保留多久',
  'legal.privacy.retention.p1':
    '访问数据保留 24 个月后删除，每次删除一个月的数据。账号数据在您的账号存续期间保留，并在您关闭账号后 30 天内删除；付款记录按税法要求的期限保留。登录状态在 30 天后失效；邮箱确认链接 24 小时后失效，重置密码链接 1 小时后失效。',
  'legal.privacy.security.title': '安全',
  'legal.privacy.security.p1':
    '连接均经过加密。IP 地址在边缘节点用密钥进行哈希，密码和登录令牌只以哈希形式存储。对生产数据的访问受到限制。任何传输或存储方式都不是绝对安全的。',
  'legal.privacy.rights.title': '您的选择与权利',
  'legal.privacy.rights.p1': '客户可以发邮件给我们，要求查阅、更正、导出或删除其数据，或关闭其账号。',
  'legal.privacy.rights.p2':
    '访客可以向网站所有者提出请求，也可以发邮件给我们，我们会转交请求并提供协助。根据您所在地区的法律，您可能有权查阅、更正、删除您的数据或获取一份副本，或反对对您数据的处理。',
  'legal.privacy.international.title': '跨境处理',
  'legal.privacy.international.p1': '您的数据可能在美国及其他国家处理，这些国家的数据保护法律可能与您所在地不同。',
  'legal.privacy.children.title': '儿童',
  'legal.privacy.children.p1': '{brand} 账号面向成年人。脚本并非为收集儿童信息而设计，面向儿童的网站不应使用它。',
  'legal.privacy.changes.title': '本政策的变更',
  'legal.privacy.changes.p1': '我们可能会更新本政策，届时会修改「最后更新」日期。重大变更会发邮件通知客户。',
  'legal.privacy.contact.title': '联系我们',
  'legal.privacy.contact.p1': '隐私问题和数据请求：{email}',
} satisfies Record<keyof typeof en, string>;
