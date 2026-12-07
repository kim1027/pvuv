import type { IntlShape } from 'react-intl';
import { LocaleTags } from '@/core/locale/locale-tags';

/** 套餐 id：与后端（Phase 3 的 t_plan）同名，线上字段用它。 */
export type PlanId = 'free' | 'starter' | 'growth' | 'business';

/** 计费周期：按月或按年。 */
export type BillingPeriod = 'month' | 'year';

/** 一档套餐的事实。 */
export interface Plan {
  readonly id: PlanId;
  readonly name: string;
  /** 月付价，美元整数；免费档 0。 */
  readonly monthUsd: number;
  /** 年付价，美元整数 = 10 × 月付（「两个月免费」）。 */
  readonly yearUsd: number;
  /** 每月包含的真人（clean）pageview。 */
  readonly pageviews: number;
  /** 最多几个站点。 */
  readonly sites: number;
}

/**
 * 订阅套餐目录（2026-12-03 产品负责人「档位价格可以」，设计稿 Flow v2 的 MainV2 `CATALOG` / 07 Pricing）。
 *
 * 前端只有这一份：首页价格栏、定价页、安装指南结尾、条款「Plans and usage」都从这里取数，改价只改这里
 * （后端 Phase 3 有自己的套餐表；两边的数字必须一致，改价时一起改）。
 *
 * 规则（同一天定的，写在定价页与条款里）：只算 clean pageview，按 UTC 自然月、跨该账号全部站点累计；80% / 100% 发邮件；
 * 超过 200%（{@link CAP_MULTIPLE}）暂停采集到下月 1 日；连续两个月超额请用户升级；所有档位功能一样，只差量与站点数。
 */
export class PlanCatalog {
  static readonly PLANS: readonly Plan[] = [
    { id: 'free', name: 'Free', monthUsd: 0, yearUsd: 0, pageviews: 10_000, sites: 2 },
    { id: 'starter', name: 'Starter', monthUsd: 9, yearUsd: 90, pageviews: 100_000, sites: 10 },
    { id: 'growth', name: 'Growth', monthUsd: 19, yearUsd: 190, pageviews: 500_000, sites: 30 },
    { id: 'business', name: 'Business', monthUsd: 49, yearUsd: 490, pageviews: 2_000_000, sites: 100 },
  ];

  /** 到套餐量的几倍暂停采集（2026-12-03 产品负责人「设置上限」，2× 随设计稿一起确认）。 */
  static readonly CAP_MULTIPLE = 2;

  /** 免费档。 */
  static free(): Plan {
    return PlanCatalog.PLANS[0];
  }

  /** 最便宜的付费档（「from $9」）。 */
  static cheapestPaid(): Plan {
    return PlanCatalog.PLANS[1];
  }

  /** 最高档（更大的量走邮件定制）。 */
  static top(): Plan {
    return PlanCatalog.PLANS[PlanCatalog.PLANS.length - 1];
  }

  /** 按 id 找套餐；认不出（后端加了前端还没有的档）时按免费档，与后端「认不出的价格按免费档」一致。 */
  static byId(id: PlanId): Plan {
    return PlanCatalog.PLANS.find((plan) => plan.id === id) ?? PlanCatalog.free();
  }

  /**
   * 后端价格代码（`starter_month`、`growth_year`，见 backend `PlanCatalog::PRICES`）所属的套餐：代码以套餐 id 开头。
   * @param priceCode 价格代码
   */
  static fromPriceCode(priceCode: string): Plan {
    return PlanCatalog.byId(priceCode.split('_')[0] as PlanId);
  }

  /**
   * 这个月用量放得下的最便宜一档（设计稿 10j「FITS THIS MONTH」，2026-12-04 产品负责人「保留」）；比最高档还多时给最高档。
   * @param pageviews 本月真人 pageview
   */
  static fitting(pageviews: number): Plan {
    return PlanCatalog.PLANS.find((plan) => plan.pageviews >= pageviews) ?? PlanCatalog.top();
  }

  /**
   * 额度的写法，按这一页的语言（`intl` 由组件 / `head()` 传进来：公开页的语言跟着地址走，不取界面语言）：
   * 英文是千分位 `10,000`（与抽语言包之前逐字相同）；中文用「万」的写法 `1万`、`200万`（2026-12-07 第 2 期，设计稿 01 中文样张
   * 「每月真人浏览量 1 万以内免费」——中文读者按万数，`10,000` 要换算一下）。
   * @param intl 这一页的 react-intl 实例
   * @param plan 套餐
   */
  static pageviewsText(intl: IntlShape, plan: Plan): string {
    const compact = LocaleTags.normalize(intl.locale) === 'zh';
    return intl.formatNumber(plan.pageviews, compact ? { notation: 'compact' } : {});
  }

  /**
   * 价签：大字、后缀、下面一行小字（设计稿 07 的卡片）。
   * 月付「$9 / month」+「$90 if paid yearly」；年付「$90 / year」+「$7.50 a month, billed yearly」；免费「$0 forever」+「No card needed」。
   * 定价页是公开页、语言跟着地址走，所以 `intl` 由组件传进来（`useIntl()`），不取界面语言（语言包 `plans.price.*`）。
   * @param intl 这一页的 react-intl 实例
   * @param plan 套餐
   * @param period 当前看的计费周期
   */
  static priceTag(intl: IntlShape, plan: Plan, period: BillingPeriod): { price: string; per: string; note: string } {
    if (plan.monthUsd === 0) {
      return { price: PlanCatalog.usd(intl, 0), per: intl.formatMessage({ id: 'plans.price.forever' }), note: intl.formatMessage({ id: 'plans.price.noCard' }) };
    }
    if (period === 'year') {
      return {
        price: PlanCatalog.usd(intl, plan.yearUsd),
        per: intl.formatMessage({ id: 'plans.price.perYear' }),
        note: intl.formatMessage({ id: 'plans.price.yearlyMonthly' }, { price: PlanCatalog.usd(intl, plan.yearUsd / 12) }),
      };
    }
    return {
      price: PlanCatalog.usd(intl, plan.monthUsd),
      per: intl.formatMessage({ id: 'plans.price.perMonth' }),
      note: intl.formatMessage({ id: 'plans.price.ifYearly' }, { price: PlanCatalog.usd(intl, plan.yearUsd) }),
    };
  }

  /**
   * 美元金额（照 meme 的 `LocaleFormat.usd`）：整数不带小数（`$9`），有零头固定两位（`$7.50`，不是 `$7.5`）。
   * 抽语言包之前是手拼的 `$${n}` / `toFixed(2)`，英文写法与这里逐字相同。
   */
  static usd(intl: IntlShape, value: number): string {
    const fraction = Number.isInteger(value) ? 0 : 2;
    return intl.formatNumber(value, { style: 'currency', currency: 'USD', minimumFractionDigits: fraction, maximumFractionDigits: fraction });
  }
}
