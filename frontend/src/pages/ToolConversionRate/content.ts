import type { IntlShape, MessageDescriptor } from 'react-intl';
import { NumberFormat } from '@/core/format/number-format';
import { SiteConfig, TrackSnippet } from '@/core/site/config';
import type { FaqItem } from '@/core/site/structured-data';
import { ConversionMath } from '@/core/tools/conversion-math';
import type { RateCalcFields, RateCalcResult, ToolQuestion } from '@/core/tools/domain';
import { ToolQuestions } from '@/core/tools/tool-questions';

/** 四个示例（设计稿 `ConversionRateCard.PICKS` 的 key）。 */
export type RateExampleKey = 'signup' | 'shop' | 'lead' | 'newsletter';

/** 一个示例：填进计算器的数（SAMPLE）。 */
export interface RateExample {
  readonly key: RateExampleKey;
  /** 「Try an example:」胶囊上的短名。 */
  readonly label: MessageDescriptor;
  readonly visitors: number;
  readonly conversions: number;
  /** 只有网店有收入（整数，同目标的收入汇总）。 */
  readonly revenue?: number;
}

/** 目标设置表的一行：设置名 · 取值（取值是代码值的原样写、是界面词的给 descriptor）。 */
type GoalSettingValue = { readonly code: string } | { readonly text: MessageDescriptor; readonly values?: Record<string, string> };

/** 正文的一个目标配方（设计稿 T3 `SCENARIOS`）：H2 问法 · 一段 · 目标设置表 · 要发的事件 / 要匹配的路径 · 示例数字 · 小提示。 */
export interface RateScenario {
  /** 节的锚点；发布后不改。 */
  readonly id: string;
  readonly example: RateExample;
  readonly h2: MessageDescriptor;
  readonly lead: MessageDescriptor;
  readonly rows: ReadonlyArray<readonly [MessageDescriptor, GoalSettingValue]>;
  readonly codeLabel: MessageDescriptor;
  readonly code: string;
  readonly tip: MessageDescriptor;
}

/**
 * `/conversion-rate-calculator` 的固定内容（设计稿 T3 `ToolConversionRate` / `ConversionRateCard`，版本 `1796634678-b5fd`）。
 * 只放数据与由数据推出来的句子；排版在 `sections/*` 与 `calculator/*`，字在语言包 `tools.rate.*`。
 *
 * **示例数字只写一处**（`EXAMPLES`）：计算器的「Try an example」、正文 SAMPLE 一行、算式表的示例一列、W5 图说都从它算
 * （`ConversionMath`，与计算器同一份算法）。网店示例（6,666 访客 · 55 买家 · USD 1,653）与截图用的示例站点「Sample app」是同一组数。
 *
 * 产品事实（设计稿文件头 2026-12-07 核对）：Uvmeter 的转化率 = 有转化的真人访客（每个浏览器一次）÷ 期内真人访客；收入目标一个币种、
 * 缺省 USD；Page 目标是路径、`*` 通配、贴整个网址只留路径；Event 目标的事件名区分大小写；同一个 key 的两次事件只算一次
 * （`modules/goal`；购买那行代码是 `TrackSnippet.revenueWithKey()`）。
 */
export class ToolConversionRateContent {
  /** 计算器在页面上的锚点。 */
  static readonly TOOL_ID = 'tool';
  /** 示例的币种（目标的缺省币种）。 */
  private static readonly CURRENCY = 'USD';
  /** 算式表「Over humans only」那一行的示例（设计稿：10,000 访客、25% 机器人、200 转化）。 */
  private static readonly BOTS_EXAMPLE = { visitors: 10000, conversions: 200, share: 25 } as const;

  static readonly EXAMPLES: Readonly<Record<RateExampleKey, RateExample>> = {
    signup: { key: 'signup', label: { id: 'tools.rate.example.signup' }, visitors: 6666, conversions: 212 },
    shop: { key: 'shop', label: { id: 'tools.rate.example.shop' }, visitors: 6666, conversions: 55, revenue: 1653 },
    lead: { key: 'lead', label: { id: 'tools.rate.example.lead' }, visitors: 3100, conversions: 93 },
    newsletter: { key: 'newsletter', label: { id: 'tools.rate.example.newsletter' }, visitors: 6666, conversions: 168 },
  };

  /** 「Try an example:」的顺序（= 正文场景的顺序）。 */
  static readonly PICKS: readonly RateExampleKey[] = ['signup', 'shop', 'lead', 'newsletter'];

  private static readonly EVENT: GoalSettingValue = { text: { id: 'tools.rate.scenario.event' } };

  /** 正文四个配方（设计稿 SCENARIOS；选词存档 §2 的场景 H2）。 */
  static readonly SCENARIOS: readonly RateScenario[] = [
    {
      id: 'signup',
      example: ToolConversionRateContent.EXAMPLES.signup,
      h2: { id: 'tools.rate.scenario.signup.h2' },
      lead: { id: 'tools.rate.scenario.signup.lead' },
      rows: [
        [{ id: 'tools.rate.scenario.type' }, ToolConversionRateContent.EVENT],
        [{ id: 'tools.rate.scenario.name' }, { text: { id: 'tools.rate.scenario.signup.goal' } }],
        [{ id: 'tools.rate.scenario.eventName' }, { code: 'signup' }],
      ],
      codeLabel: { id: 'tools.rate.scenario.signup.code' },
      code: TrackSnippet.withProps(),
      tip: { id: 'tools.rate.scenario.signup.tip' },
    },
    {
      id: 'ecommerce',
      example: ToolConversionRateContent.EXAMPLES.shop,
      h2: { id: 'tools.rate.scenario.shop.h2' },
      lead: { id: 'tools.rate.scenario.shop.lead' },
      rows: [
        [{ id: 'tools.rate.scenario.type' }, ToolConversionRateContent.EVENT],
        [{ id: 'tools.rate.scenario.name' }, { text: { id: 'tools.rate.scenario.shop.goal' } }],
        [{ id: 'tools.rate.scenario.eventName' }, { code: 'purchase' }],
        [{ id: 'tools.rate.scenario.revenue' }, { text: { id: 'tools.rate.scenario.revenueOn' }, values: { currency: ToolConversionRateContent.CURRENCY } }],
      ],
      codeLabel: { id: 'tools.rate.scenario.shop.code' },
      code: TrackSnippet.revenueWithKey(),
      tip: { id: 'tools.rate.scenario.shop.tip' },
    },
    {
      id: 'lead-form',
      example: ToolConversionRateContent.EXAMPLES.lead,
      h2: { id: 'tools.rate.scenario.lead.h2' },
      lead: { id: 'tools.rate.scenario.lead.lead' },
      rows: [
        [{ id: 'tools.rate.scenario.type' }, { text: { id: 'tools.rate.scenario.page' } }],
        [{ id: 'tools.rate.scenario.name' }, { text: { id: 'tools.rate.scenario.lead.goal' } }],
        [{ id: 'tools.rate.scenario.path' }, { code: '/thank-you*' }],
      ],
      codeLabel: { id: 'tools.rate.scenario.lead.code' },
      code: '/thank-you*',
      tip: { id: 'tools.rate.scenario.lead.tip' },
    },
    {
      id: 'newsletter',
      example: ToolConversionRateContent.EXAMPLES.newsletter,
      h2: { id: 'tools.rate.scenario.newsletter.h2' },
      lead: { id: 'tools.rate.scenario.newsletter.lead' },
      rows: [
        [{ id: 'tools.rate.scenario.type' }, ToolConversionRateContent.EVENT],
        [{ id: 'tools.rate.scenario.name' }, { text: { id: 'tools.rate.scenario.newsletter.goal' } }],
        [{ id: 'tools.rate.scenario.eventName' }, { code: 'newsletter_subscribe' }],
      ],
      codeLabel: { id: 'tools.rate.scenario.newsletter.code' },
      code: TrackSnippet.event('newsletter_subscribe'),
      tip: { id: 'tools.rate.scenario.newsletter.tip' },
    },
  ];

  /** 本页四条问答（问 · 答），顺序即页面顺序。 */
  private static readonly FAQ: readonly ToolQuestion[] = [
    { question: { id: 'tools.rate.faq.good.q' }, answer: { id: 'tools.rate.faq.good.a' } },
    { question: { id: 'tools.rate.faq.differ.q' }, answer: { id: 'tools.rate.faq.differ.a' } },
    { question: { id: 'tools.rate.faq.twice.q' }, answer: { id: 'tools.rate.faq.twice.a' } },
    { question: { id: 'tools.rate.faq.currency.q' }, answer: { id: 'tools.rate.faq.currency.a' } },
  ];

  /**
   * 这一页自己的问答（FAQPage 只标在这一页）：页面传 `useIntl()`，`head()` 传 `AppLocale.forPage`，两处同一份。
   * @param intl 这一页的 react-intl 实例
   */
  static faq(intl: IntlShape): FaqItem[] {
    return ToolQuestions.of(intl, ToolConversionRateContent.FAQ, { brand: SiteConfig.NAME });
  }

  /** 示例填进计算器的样子（千分位写好，就像用户自己敲的）；没收入的示例收入框空着、币种留缺省。 */
  static fieldsOf(example: RateExample, intl: IntlShape): RateCalcFields {
    return {
      visitors: intl.formatNumber(example.visitors),
      conversions: intl.formatNumber(example.conversions),
      revenue: example.revenue === undefined ? '' : intl.formatNumber(example.revenue),
      currency: ToolConversionRateContent.CURRENCY,
      bots: '',
    };
  }

  /** 计算器里现在是不是某个示例原样（胶囊亮起、结果旁标 SAMPLE NUMBERS）。 */
  static exampleOf(fields: RateCalcFields, intl: IntlShape): RateExampleKey | null {
    const same = (key: RateExampleKey) => {
      const filled = ToolConversionRateContent.fieldsOf(ToolConversionRateContent.EXAMPLES[key], intl);
      return (Object.keys(filled) as Array<keyof RateCalcFields>).every((k) => filled[k] === fields[k]);
    };
    return ToolConversionRateContent.PICKS.find(same) ?? null;
  }

  /** 场景里 SAMPLE 那一行：「212 of 6,666 visitors · 3.2%」，网店再带收入「 · USD 1,653」。 */
  static numbersLine(example: RateExample, intl: IntlShape): string {
    const values = {
      conversions: intl.formatNumber(example.conversions),
      visitors: intl.formatNumber(example.visitors),
      rate: NumberFormat.percent(example.conversions, example.visitors),
    };
    if (example.revenue === undefined) return intl.formatMessage({ id: 'tools.rate.scenario.numbers' }, values);
    return intl.formatMessage(
      { id: 'tools.rate.scenario.numbersRevenue' },
      { ...values, revenue: `${ToolConversionRateContent.CURRENCY} ${intl.formatNumber(example.revenue)}` },
    );
  }

  /** 算式表（设计稿 FORMULAS）：名字 · 怎么算 · 网店示例算出来的数；最后一行是机器人估算的示例。示例一列由 `ConversionMath` 现算。 */
  static formulas(intl: IntlShape): ReadonlyArray<readonly [string, string, string]> {
    const shop = ToolConversionRateContent.EXAMPLES.shop;
    const result = ToolConversionRateContent.resultOf(ToolConversionRateContent.fieldsOf(shop, intl));
    const revenue = result.revenue;
    if (!revenue || revenue.average_order === null) throw new Error('rate example "shop" has no revenue');
    const bots = ToolConversionRateContent.BOTS_EXAMPLE;
    const botsResult = ToolConversionRateContent.resultOf({
      visitors: String(bots.visitors),
      conversions: String(bots.conversions),
      revenue: '',
      currency: '',
      bots: String(bots.share),
    });
    if (!botsResult.bots) throw new Error('rate bots example does not compute');
    const n = (value: number) => intl.formatNumber(value);
    const divide = (a: number, b: number, value: string) =>
      intl.formatMessage({ id: 'tools.rate.formula.divide' }, { a: n(a), b: n(b), result: value });
    const row = (key: string, sample: string) =>
      [
        intl.formatMessage({ id: `tools.rate.formula.${key}.name` }),
        intl.formatMessage({ id: `tools.rate.formula.${key}.how` }),
        sample,
      ] as const;
    return [
      row('rate', divide(result.conversions, result.visitors, NumberFormat.percent(result.rate, 1))),
      row('perVisitor', divide(revenue.total, result.visitors, NumberFormat.amount(revenue.per_visitor, revenue.currency))),
      row('averageOrder', divide(revenue.total, result.conversions, NumberFormat.amount(revenue.average_order, revenue.currency))),
      row(
        'humans',
        intl.formatMessage(
          { id: 'tools.rate.formula.humansExample' },
          {
            conversions: n(bots.conversions),
            visitors: n(bots.visitors),
            humanShare: intl.formatNumber(1 - bots.share / 100),
            result: NumberFormat.percent(botsResult.bots.rate, 1),
          },
        ),
      ),
    ];
  }

  /**
   * 示例算出来的结果。示例的数字是写死的，算不出来说明这里写错了：直接抛，构建（预渲染）就会失败。
   */
  static resultOf(fields: RateCalcFields): RateCalcResult {
    const result = new ConversionMath(fields).result;
    if (!result) throw new Error('rate example does not compute');
    return result;
  }
}
