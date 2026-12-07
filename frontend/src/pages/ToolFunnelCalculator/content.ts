import type { IntlShape, MessageDescriptor } from 'react-intl';
import { NumberFormat } from '@/core/format/number-format';
import { TrackSnippet } from '@/core/site/config';
import type { FaqItem } from '@/core/site/structured-data';
import type { FunnelCalcStep } from '@/core/tools/domain';
import { FunnelMath } from '@/core/tools/funnel-math';
import { ToolCatalog } from '@/core/tools/tool-catalog';

/** 四个示例漏斗的名字（设计稿 `FunnelCalcCard.PICKS` 的 key，也是正文四个场景的 `preset`）。 */
export type FunnelExampleKey = 'checkout' | 'saas' | 'lead' | 'newsletter';

/** 一个示例漏斗：计算器里每一步的名字与人数（SAMPLE）。 */
export interface FunnelExample {
  readonly key: FunnelExampleKey;
  /** 「Try an example:」胶囊上的短名。 */
  readonly label: MessageDescriptor;
  readonly names: readonly MessageDescriptor[];
  readonly counts: readonly number[];
}

/** 正文的一个漏斗配方（设计稿 T2 `SCENARIOS`）：H2 问法 · 一段 · 步骤表 · Steps happen · 要发的事件 · 示例数字 · 小提示。 */
export interface FunnelScenario {
  /** 节的锚点；发布后不改。 */
  readonly id: string;
  readonly example: FunnelExample;
  readonly h2: MessageDescriptor;
  readonly lead: MessageDescriptor;
  /** 步骤表：类型（控制台 M5 的 Page / Event）· 匹配什么（路径或事件名，代码值不译）· 这一步是什么意思。 */
  readonly steps: ReadonlyArray<readonly ['page' | 'event', string, MessageDescriptor]>;
  /** 控制台 M5「Steps happen」的取值（`FunnelWithin`）。 */
  readonly within: 'visit' | '7d';
  readonly withinWhy: MessageDescriptor;
  readonly tip: MessageDescriptor;
}

/**
 * `/conversion-funnel-calculator` 的固定内容（设计稿 T2 `ToolFunnelCalculator` / `FunnelCalcCard`，版本 `1796634678-b5fd`，画板里的文案就是上线文案）。
 * 只放数据与由数据推出来的句子；排版在 `sections/*` 与 `calculator/*`，字在语言包 `tools.funnel.*`。
 *
 * **示例数字只写一处**（这里的 `EXAMPLES`）：计算器的「Try an example」、正文每个场景的 SAMPLE 一行、算式表的示例一列都从它算
 * （`FunnelMath`，与计算器同一份算法），页面上写的示例与计算器算出来的永远一致。
 *
 * 产品事实（设计稿文件头 2026-12-07 核对，改了产品要连这里一起看）：2–8 步（`FunnelSteps::MIN / MAX`）；In one visit = 同一访问、
 * 30 分钟不活动结束、不跨 UTC 日，Within 7 days = 第 1 步之后 7 天内、同一浏览器（源站 `modules/funnel/domain.rs`）；Page 步骤是路径、
 * `*` 通配，Event 步骤是事件名、区分大小写（`goal/rule.rs`，漏斗共用）；购买那行代码是 `TrackSnippet.revenueWithKey()`。
 */
export class ToolFunnelCalculatorContent {
  /** 计算器在页面上的锚点（「Try these numbers in the calculator ↑」跳回这里）。 */
  static readonly TOOL_ID = 'tool';

  /** 四个示例漏斗（设计稿 `PRESETS`；数字都是 SAMPLE，属于场景里那家虚构的店 / 博客）。 */
  static readonly EXAMPLES: Readonly<Record<FunnelExampleKey, FunnelExample>> = {
    checkout: {
      key: 'checkout',
      label: { id: 'tools.funnel.example.checkout' },
      names: [
        { id: 'tools.funnel.preset.checkout.1' },
        { id: 'tools.funnel.preset.checkout.2' },
        { id: 'tools.funnel.preset.checkout.3' },
        { id: 'tools.funnel.preset.checkout.4' },
      ],
      counts: [4800, 620, 410, 236],
    },
    saas: {
      key: 'saas',
      label: { id: 'tools.funnel.example.saas' },
      names: [{ id: 'tools.funnel.preset.saas.1' }, { id: 'tools.funnel.preset.saas.2' }, { id: 'tools.funnel.preset.saas.3' }],
      counts: [1500, 390, 260],
    },
    lead: {
      key: 'lead',
      label: { id: 'tools.funnel.example.lead' },
      names: [
        { id: 'tools.funnel.preset.lead.1' },
        { id: 'tools.funnel.preset.lead.2' },
        { id: 'tools.funnel.preset.lead.3' },
        { id: 'tools.funnel.preset.lead.4' },
      ],
      counts: [2000, 640, 310, 296],
    },
    newsletter: {
      key: 'newsletter',
      label: { id: 'tools.funnel.example.newsletter' },
      names: [
        { id: 'tools.funnel.preset.newsletter.1' },
        { id: 'tools.funnel.preset.newsletter.2' },
        { id: 'tools.funnel.preset.newsletter.3' },
      ],
      counts: [9000, 540, 126],
    },
  };

  /**
   * `#build` 截图里示例站点「Sample app」的结账漏斗（4 步的人数，图说与 alt 里的数从这里取；截图脚本按它核对预览）。
   *
   * 与设计稿的出入（2026-12-07，待用户确认）：设计稿 W5 写的是上面结账示例的 236 个买家（4.9%），但示例站点同一个 `purchase` 事件
   * 也是 T3 转化率计算器截图里的购买目标（55 个买家 / 6,666 真人访客 / USD 1,653，与站点的访客数绑在一起），同一个站点上只能有一个数，
   * 所以截图按 55 灌（`scripts/docs-shots/demo-traffic-catalog.ts` 的 `STORE.checkout`），这里跟着截图写，正文 SAMPLE 仍是 236。
   */
  static readonly BUILD_SAMPLE: readonly number[] = [4800, 620, 410, 55];

  /** 「Try an example:」的顺序（= 正文场景的顺序）。 */
  static readonly PICKS: readonly FunnelExampleKey[] = ['checkout', 'saas', 'lead', 'newsletter'];

  /** 正文四个配方（设计稿 SCENARIOS；选词存档 §1 的场景 H2）。 */
  static readonly SCENARIOS: readonly FunnelScenario[] = [
    {
      id: 'ecommerce-checkout',
      example: ToolFunnelCalculatorContent.EXAMPLES.checkout,
      h2: { id: 'tools.funnel.scenario.checkout.h2' },
      lead: { id: 'tools.funnel.scenario.checkout.lead' },
      steps: [
        ['page', '/products/*', { id: 'tools.funnel.scenario.checkout.step1' }],
        ['event', 'add_to_cart', { id: 'tools.funnel.scenario.checkout.step2' }],
        ['page', '/checkout', { id: 'tools.funnel.scenario.checkout.step3' }],
        ['event', 'purchase', { id: 'tools.funnel.scenario.checkout.step4' }],
      ],
      within: 'visit',
      withinWhy: { id: 'tools.funnel.scenario.checkout.withinWhy' },
      tip: { id: 'tools.funnel.scenario.checkout.tip' },
    },
    {
      id: 'saas-signup',
      example: ToolFunnelCalculatorContent.EXAMPLES.saas,
      h2: { id: 'tools.funnel.scenario.saas.h2' },
      lead: { id: 'tools.funnel.scenario.saas.lead' },
      steps: [
        ['page', '/pricing', { id: 'tools.funnel.scenario.saas.step1' }],
        ['event', 'signup_started', { id: 'tools.funnel.scenario.saas.step2' }],
        ['page', '/welcome', { id: 'tools.funnel.scenario.saas.step3' }],
      ],
      within: '7d',
      withinWhy: { id: 'tools.funnel.scenario.saas.withinWhy' },
      tip: { id: 'tools.funnel.scenario.saas.tip' },
    },
    {
      id: 'lead-form',
      example: ToolFunnelCalculatorContent.EXAMPLES.lead,
      h2: { id: 'tools.funnel.scenario.lead.h2' },
      lead: { id: 'tools.funnel.scenario.lead.lead' },
      steps: [
        ['page', '/landing/*', { id: 'tools.funnel.scenario.lead.step1' }],
        ['event', 'form_started', { id: 'tools.funnel.scenario.lead.step2' }],
        ['event', 'form_submitted', { id: 'tools.funnel.scenario.lead.step3' }],
        ['page', '/thank-you', { id: 'tools.funnel.scenario.lead.step4' }],
      ],
      within: 'visit',
      withinWhy: { id: 'tools.funnel.scenario.lead.withinWhy' },
      tip: { id: 'tools.funnel.scenario.lead.tip' },
    },
    {
      id: 'blog-newsletter',
      example: ToolFunnelCalculatorContent.EXAMPLES.newsletter,
      h2: { id: 'tools.funnel.scenario.newsletter.h2' },
      lead: { id: 'tools.funnel.scenario.newsletter.lead' },
      steps: [
        ['page', '/blog/*', { id: 'tools.funnel.scenario.newsletter.step1' }],
        ['page', '/newsletter', { id: 'tools.funnel.scenario.newsletter.step2' }],
        ['event', 'newsletter_subscribe', { id: 'tools.funnel.scenario.newsletter.step3' }],
      ],
      within: '7d',
      withinWhy: { id: 'tools.funnel.scenario.newsletter.withinWhy' },
      tip: { id: 'tools.funnel.scenario.newsletter.tip' },
    },
  ];

  /** 本页四条问答（问 · 答），顺序即页面顺序；出处见语言包 `tools.funnel.faq.*`。 */
  private static readonly FAQ: ReadonlyArray<readonly [MessageDescriptor, MessageDescriptor]> = [
    [{ id: 'tools.funnel.faq.good.q' }, { id: 'tools.funnel.faq.good.a' }],
    [{ id: 'tools.funnel.faq.fewer.q' }, { id: 'tools.funnel.faq.fewer.a' }],
    [{ id: 'tools.funnel.faq.rate.q' }, { id: 'tools.funnel.faq.rate.a' }],
    [{ id: 'tools.funnel.faq.edit.q' }, { id: 'tools.funnel.faq.edit.a' }],
  ];

  /**
   * 这一页自己的问答（与首页、定价页、别的工具页不重叠，FAQPage 只标在这一页）：页面传 `useIntl()`，`head()` 传 `AppLocale.forPage`，两处同一份。
   * 第三问答案里的「conversion rate calculator」链到 T3（设计稿 T3 文件头「Links in: T2 RELATED and FAQ」）。
   * @param intl 这一页的 react-intl 实例
   * @param brand 品牌名（答案里的 `{brand}`）
   */
  static faq(intl: IntlShape, brand: string): FaqItem[] {
    return ToolFunnelCalculatorContent.FAQ.map(([question, answer], i) => ({
      question: intl.formatMessage(question),
      answer: intl.formatMessage(answer, { brand }),
      ...(i === 2
        ? { link: { text: intl.formatMessage({ id: 'tools.funnel.faq.rate.link' }), to: ToolCatalog.RATE_CALCULATOR.path } }
        : {}),
    }));
  }

  /**
   * 示例填进计算器的样子：每步的名字与千分位写好的人数（就像用户自己敲的）。
   * @param intl 这一页的 react-intl 实例（数字按页面语言写千分位）
   */
  static stepsOf(example: FunnelExample, intl: IntlShape): FunnelCalcStep[] {
    return example.counts.map((count, i) => ({ name: intl.formatMessage(example.names[i]), count: intl.formatNumber(count) }));
  }

  /**
   * 计算器里现在是不是某个示例原样（「Try an example」那一颗亮起、结果旁标 SAMPLE NUMBERS）：用户改了任何一个字就不再是。
   * @returns 示例的 key；不是任何一个时为 null
   */
  static exampleOf(steps: readonly FunnelCalcStep[], intl: IntlShape): FunnelExampleKey | null {
    const same = (example: FunnelExample) => {
      const filled = ToolFunnelCalculatorContent.stepsOf(example, intl);
      return filled.length === steps.length && filled.every((step, i) => step.name === steps[i].name && step.count === steps[i].count);
    };
    return ToolFunnelCalculatorContent.PICKS.find((key) => same(ToolFunnelCalculatorContent.EXAMPLES[key])) ?? null;
  }

  /**
   * 场景里 SAMPLE 那一行：「4,800 → 620 → 410 → 236 · 4.9% overall」，整体转化由 `FunnelMath` 算（与计算器一致）。
   * 示例的人数写错了（算不出来）直接抛，构建（预渲染）就会失败。
   */
  static numbersLine(example: FunnelExample, intl: IntlShape): string {
    const result = ToolFunnelCalculatorContent.resultOf(example);
    const steps = example.counts.map((count) => intl.formatNumber(count)).join(' → ');
    return intl.formatMessage({ id: 'tools.funnel.scenario.numbers' }, { steps, overall: NumberFormat.percent(result.overall, 1) });
  }

  /**
   * 算式表（「How is funnel drop-off calculated?」）：名字 · 怎么算 · 结账示例算出来的那一个数（设计稿 FORMULAS，示例一列由 `FunnelMath` 现算）。
   * @param intl 这一页的 react-intl 实例
   */
  static formulas(intl: IntlShape): ReadonlyArray<readonly [string, string, string]> {
    const example = ToolFunnelCalculatorContent.EXAMPLES.checkout;
    const [first, second, third] = example.counts;
    const last = example.counts[example.counts.length - 1];
    const lost = first - second;
    const n = (value: number) => intl.formatNumber(value);
    const divide = (a: number, b: number) =>
      intl.formatMessage({ id: 'tools.funnel.formulas.divide' }, { a: n(a), b: n(b), result: NumberFormat.percent(a, b) });
    const row = (key: string, sample: string) =>
      [
        intl.formatMessage({ id: `tools.funnel.formulas.${key}.name` }),
        intl.formatMessage({ id: `tools.funnel.formulas.${key}.how` }),
        sample,
      ] as const;
    return [
      row('ofFirst', divide(third, first)),
      row('dropped', intl.formatMessage({ id: 'tools.funnel.formulas.minus' }, { a: n(first), b: n(second), result: n(lost) })),
      row('dropRate', divide(lost, first)),
      row('wentOn', divide(second, first)),
      row('overall', divide(last, first)),
    ];
  }

  /**
   * 场景右栏要发的事件代码（设计稿 `sc.code`）：代码本身由 `TrackSnippet` 拼（与文档、控制台同一种写法），注释的字在语言包。
   * @param intl 这一页的 react-intl 实例
   */
  static codeOf(scenario: FunnelScenario, intl: IntlShape): string {
    switch (scenario.example.key) {
      case 'checkout':
        return `${TrackSnippet.event('add_to_cart')}\n${TrackSnippet.revenueWithKey()}`;
      case 'saas':
        return TrackSnippet.event('signup_started');
      case 'lead':
        return [
          `// ${intl.formatMessage({ id: 'tools.funnel.scenario.lead.codeStarted' })}`,
          TrackSnippet.event('form_started'),
          `// ${intl.formatMessage({ id: 'tools.funnel.scenario.lead.codeSubmitted' })}`,
          TrackSnippet.event('form_submitted'),
        ].join('\n');
      case 'newsletter':
        return TrackSnippet.event('newsletter_subscribe');
    }
  }

  /**
   * 示例算出来的结果。示例的数字是写死的，算不出来说明这里写错了：直接抛，构建（预渲染）就会失败。
   */
  static resultOf(example: FunnelExample) {
    const result = new FunnelMath(example.counts.map((count) => ({ name: '', count: String(count) }))).result;
    if (!result) throw new Error(`funnel example "${example.key}" does not compute`);
    return result;
  }
}
