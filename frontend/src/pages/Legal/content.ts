import type { IntlShape } from 'react-intl';
import { PlanCatalog } from '@/core/billing/plan-catalog';
import { LocaleTags } from '@/core/locale/locale-tags';
import { SiteConfig } from '@/core/site/config';

/** 法律文件：条款或隐私政策。 */
export type LegalDoc = 'terms' | 'privacy';

/** 文件里的一节：锚点 id、标题、若干段纯文本。 */
export interface LegalSection {
  readonly id: string;
  readonly title: string;
  readonly paragraphs: readonly string[];
}

/** 一份法律文件。 */
export interface LegalDocument {
  readonly path: '/terms' | '/privacy';
  readonly title: string;
  /**
   * 这份文件最后一次改正文的日期（ISO `YYYY-MM-DD`，页面上的「Last updated」）。改正文时一起改，
   * 并同步 `scripts/prerender/routes.ts` 里这一页的 lastmod。
   * 两份各记各的（2026-12-07 起）：那天只改了条款，隐私政策没动，共用一个日期会让隐私政策谎报「更新过」。
   */
  readonly updated: string;
  /** 第一段，兼作 meta description（≤ 160）：一句话说清这份文件管什么。 */
  readonly intro: string;
  readonly sections: readonly LegalSection[];
}

/** 一份文件的骨架：地址、更新日期、各节锚点 id 与段数。字在语言包 `legal.<doc>.<id>.title / .p<n>`。 */
interface LegalOutline {
  readonly path: '/terms' | '/privacy';
  readonly updated: string;
  readonly sections: ReadonlyArray<readonly [id: string, paragraphs: number]>;
}

/**
 * 服务条款与隐私政策的正文（设计稿 08 / 09 LegalScreen，Flow v2 2026-12-03；产品负责人「参考 memeremix 的 terms 和 privacy，补齐该站点」，
 * 主体名「Uvmeter」、联系地址 support@uvmeter.ai）。
 *
 * 照 Meme Remix 的：白话分节、「Uvmeter（we, us）」、美元经 Waffo Pancake（merchant of record）、除列明情形外款项不退、
 * 拒付前先发邮件、责任上限 = 三个月费用与 50 美元取大、30 天内申诉、适用 Uvmeter 主要经营地法律。
 * 不照抄的：Meme Remix 是面向消费者的 AI 视频应用，Uvmeter 是给网站主用的统计服务 —— 所以没有 AI 模型、照片、审核几节；年龄 18+；
 * 新加两块产品需要的：条款「Your visitors」（站长负责告知访客、在法律要求时取得同意，我们代站长处理访客数据，不得传个人信息）；
 * 隐私政策分两类人（客户：我们决定；访客：我们代站长处理）。
 *
 * 事实取自 2026-12-03 的代码：t_users 存 Google sub、邮箱、名字、头像地址、最后登录；登录 cookie `uvmeter_session` 最长 30 天、
 * 令牌只存哈希；2026-12-06 补邮箱 + 密码登录（2026-12-05 用户「添加邮箱注册和登录的能力」）：t_users 加密码的 Argon2id 哈希与
 * 邮箱确认时刻，确认链接 24 小时、重设链接 1 小时（只存哈希），注册 / 登录 / 忘记密码表单过 Cloudflare Turnstile；insight.js 存 `_hm_vid`（cookie + localStorage，13 个月）、`_hm_ses`、`_hm_uid`（localStorage）；边缘只留 IP 与
 * /24（IPv4）或 /48（IPv6）段的 HMAC-SHA256，不存 IP；地理、ASN、机房、协议、TLS、UA 来自 Cloudflare；五个是 / 否浏览器信号。
 * 套餐数字取 `PlanCatalog`。
 *
 * 2026-12-07 i18n 第 1 期：正文逐字搬进语言包 `legal.*`，这里只留骨架（每节的锚点 id 与段数）与拼字的逻辑；
 * 页面传 `useIntl()`，`head()` 传 `AppLocale.forPage(path)`，两处同一份。
 *
 * ⚠ **这里写到、但截至 2026-12-03 还没做的**（这两页必须与它们同版上线，`uvmeter-release` 发版核对时逐条确认）：
 * 1. ~~按月删除超过 24 个月的事件分区~~ 已做（2026-12-05，后端 `modules/expiry` 的 `DataExpiry`：消费进程每天删一遍，事件与访问的整月分区 + 首访表 + 报表缓存）；
 * 2. 发账号邮件（2026-12-05 起经 Cloudflare Email Service 的 Worker 发信，不再用 Resend；同日用户「按你的建议改条款和隐私」，
 *    两页的服务商列表已改成由 Cloudflare 发信）：用量 80% / 100% / 200%、扣款失败、回到免费档；
 * 3. 200% 上限：边缘停采该账号全部站点到下月 1 日，升级后 1 分钟内恢复；
 * 4. 扣款失败：Waffo 重试 / 过期的 webhook 把账号转回免费档；
 * 5. 注销：30 天内删除账号，以及按请求提前删除某个站点的访问数据；
 * 6. 计费本身（套餐、Waffo 结账与 webhook、用量计数）。
 */
export class LegalContent {
  private static readonly TERMS: LegalOutline = {
    path: '/terms',
    // 2026-12-07：「The service」两句去掉 AdSense 品牌与 ad guard（设计稿 08 同日）
    updated: '2026-12-07',
    sections: [
      ['who', 2],
      ['eligibility', 1],
      ['service', 3],
      ['plans', 4],
      ['billing', 5],
      ['sites', 2],
      ['visitors', 2],
      ['use', 1],
      ['ip', 1],
      ['third', 1],
      ['disclaimers', 1],
      ['liability', 1],
      ['indemnity', 1],
      ['enforcement', 2],
      ['termination', 2],
      ['changes', 1],
      ['general', 2],
      ['contact', 1],
    ],
  };

  private static readonly PRIVACY: LegalOutline = {
    path: '/privacy',
    // 2026-12-06 补上邮箱 + 密码登录与 Turnstile；2026-12-07 去 AdSense 时没动（隐私政策从没提过 AdSense）
    updated: '2026-12-06',
    sections: [
      ['who', 2],
      ['customers', 1],
      ['visitors', 3],
      ['cookies', 2],
      ['use', 1],
      ['sharing', 1],
      ['retention', 1],
      ['security', 1],
      ['rights', 2],
      ['international', 1],
      ['children', 1],
      ['changes', 1],
      ['contact', 1],
    ],
  };

  /**
   * 「Plans and usage」第一段：四档的量、站点数与价格，取 `PlanCatalog`，免得改价时条款漏改。
   * 写法与设计稿逐字一致：`Free: 10,000 human pageviews a month and 2 sites. Starter: 100,000 and 10 sites, USD 9 a month or 90 a year. …`
   * 原实现按「第几档」决定写不写「human pageviews a month」、按「是不是 0 元」决定带不带价；第一档就是唯一的免费档（`PlanCatalog`），
   * 两个条件重合，所以语言包里只分「第一档」「其余」两句。
   */
  private static planSentence(intl: IntlShape): string {
    return PlanCatalog.PLANS.map((plan, i) =>
      intl.formatMessage(
        { id: i === 0 ? 'legal.terms.plans.first' : 'legal.terms.plans.paid' },
        { plan: plan.name, pageviews: PlanCatalog.pageviewsText(intl, plan), sites: plan.sites, month: plan.monthUsd, year: plan.yearUsd },
      ),
    ).join(LocaleTags.sentenceGap(intl.locale));
  }

  private static outline(doc: LegalDoc): LegalOutline {
    return doc === 'terms' ? LegalContent.TERMS : LegalContent.PRIVACY;
  }

  /** 文件的地址：`head()` 要先按它取这一页的语言，再拼正文。 */
  static path(doc: LegalDoc): '/terms' | '/privacy' {
    return LegalContent.outline(doc).path;
  }

  /**
   * 按文件取正文（字已按这一页的语言拼好）。
   * @param intl 这一页的 react-intl 实例
   * @param doc 哪一份文件
   */
  static of(intl: IntlShape, doc: LegalDoc): LegalDocument {
    const outline = LegalContent.outline(doc);
    // 每段都给同一组参数：用不到的参数 react-intl 直接忽略；`{plans}` 只在条款「Plans and usage」第一段出现
    const values = {
      brand: SiteConfig.NAME,
      email: SiteConfig.SUPPORT_EMAIL,
      cap: PlanCatalog.CAP_MULTIPLE * 100,
      plans: doc === 'terms' ? LegalContent.planSentence(intl) : '',
    };
    return {
      path: outline.path,
      updated: outline.updated,
      title: intl.formatMessage({ id: `legal.${doc}.title` }),
      intro: intl.formatMessage({ id: `legal.${doc}.intro` }, values),
      sections: outline.sections.map(([id, count]) => ({
        id,
        title: intl.formatMessage({ id: `legal.${doc}.${id}.title` }),
        paragraphs: Array.from({ length: count }, (_, n) => intl.formatMessage({ id: `legal.${doc}.${id}.p${n + 1}` }, values)),
      })),
    };
  }
}
