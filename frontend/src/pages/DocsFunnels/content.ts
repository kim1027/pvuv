import type { MessageDescriptor } from 'react-intl';
import type { DocsTocItem } from '@/core/docs/domain';
import { TrackSnippet } from '@/core/site/config';

/**
 * 漏斗文档 `/docs/set-up-conversion-funnel` 的固定文案数据（2026-12-07）。
 * 每一条产品事实都取自源站 `modules/funnel` 与控制台 `pages/SiteFunnels`（`funnel-view.ts` 的「Steps happen」两项说明、
 * `FunnelDropCard` 的 ¾ 标红规则、`FunnelComputing` 的「计算中」文案），那边改了这里要跟着改。
 * 示例数字只作演示，页面上一律标「Sample」（`docs/standards/seo-geo.md`：不编真实数据）。
 */
export class DocsFunnelsContent {
  /** 各节的锚点：目录与 `<DocSection id>` 共用这一份；发布后不改（已收录或被外链的 `#…` 不能落空）。 */
  static readonly SETUP_ID = 'set-up';
  static readonly SCOPE_ID = 'scope';
  static readonly DROP_OFF_ID = 'drop-off';
  static readonly CALCULATION_ID = 'calculation';
  static readonly COMPUTING_ID = 'computing';

  /** 左侧「ON THIS PAGE」：与各节的 id 一一对应、顺序一致。 */
  static readonly TOC: readonly DocsTocItem[] = [
    { id: DocsFunnelsContent.SETUP_ID, label: { id: 'docs.funnels.toc.setup' } },
    { id: DocsFunnelsContent.SCOPE_ID, label: { id: 'docs.funnels.toc.scope' } },
    { id: DocsFunnelsContent.DROP_OFF_ID, label: { id: 'docs.funnels.toc.dropOff' } },
    { id: DocsFunnelsContent.CALCULATION_ID, label: { id: 'docs.funnels.toc.calculation' } },
    { id: DocsFunnelsContent.COMPUTING_ID, label: { id: 'docs.funnels.toc.computing' } },
  ];

  /**
   * 「How do I set up…」那组操作截图的目录（`public/docs/shots/<目录>/`，截图脚本 `scripts/docs-shots` 的 `FunnelDocShots` 同名）
   * 与第一张的步骤名（TechArticle 的 `image` 用它，§4b）。
   */
  static readonly SHOTS_PAGE = 'set-up-conversion-funnel';
  static readonly FIRST_SHOT = 'new-funnel';

  /** 示例漏斗第 2 步的事件名：与下面的示例代码、示例步骤表同一个名字，改一处全跟着改。 */
  private static readonly EXAMPLE_EVENT = 'signup_started';

  /**
   * 示例漏斗的三步：价格页 → 点「开始注册」的事件 → 注册完成后的欢迎页（页面步与事件步都演示到）。
   * 中间一列是步骤类型（界面上的叫法，进语言包）；第三列是路径 / 事件名（代码，不译）。
   */
  static readonly EXAMPLE_STEPS: ReadonlyArray<readonly [string, MessageDescriptor, string]> = [
    ['1', { id: 'docs.funnels.stepType.page' }, '/pricing'],
    ['2', { id: 'docs.funnels.stepType.event' }, DocsFunnelsContent.EXAMPLE_EVENT],
    ['3', { id: 'docs.funnels.stepType.page' }, '/welcome'],
  ];

  /** 第 2 步要在站点上发出的事件（写在按钮的点击处理里）。 */
  static readonly EXAMPLE_EVENT_CODE = `// in the click handler of your "Start signup" button\n${TrackSnippet.event(DocsFunnelsContent.EXAMPLE_EVENT)}`;

  /**
   * 「Steps happen」两项：文案照控制台 M5 的说明（`pages/SiteFunnels/funnel-view.ts` 的 `WITHINS`），这里改成完整句子。
   * 三列（选项名 · 算什么 · 适合什么）都在语言包 `docs.funnels.scope.<项>.*`。
   */
  static readonly SCOPES: ReadonlyArray<readonly [MessageDescriptor, MessageDescriptor, MessageDescriptor]> = [
    [{ id: 'docs.funnels.scope.visit' }, { id: 'docs.funnels.scope.visit.counts' }, { id: 'docs.funnels.scope.visit.goodFor' }],
    [{ id: 'docs.funnels.scope.days' }, { id: 'docs.funnels.scope.days.counts' }, { id: 'docs.funnels.scope.days.goodFor' }],
  ];

  /**
   * 示例报表（Sample）：每步人数、这一步有多少人没走到下一步、到下一步的中位时间。数字是编的，只为让人看懂三列怎么读。
   * 流失记在「走掉的那一步」上，与控制台 16.2 一致（`funnel-view.ts` 的 `steps`：「N left · x%」挂在第 i 步下）：
   * 1 200 → 312 走掉 888（74%），312 → 205 走掉 107（34%）；最后一步没有下一步，两列为「—」。
   * 末列是分钟数（`null` = 没有下一步），由调用处套语言包的「N min」，数字与其它列是示例数据、不译。
   */
  static readonly SAMPLE_REPORT: ReadonlyArray<readonly [string, string, string, number | null]> = [
    ['1 · /pricing', '1,200', '888 · 74%', 2],
    [`2 · ${DocsFunnelsContent.EXAMPLE_EVENT}`, '312', '107 · 34%', 6],
    ['3 · /welcome', '205', '—', null],
  ];
}
