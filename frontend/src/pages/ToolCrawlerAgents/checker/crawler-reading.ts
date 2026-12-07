import type { IntlShape } from 'react-intl';
import { SiteConfig } from '@/core/site/config';
import { VerdictMeta } from '@/core/stats/verdict';
import type { CrawlerCheckOutcome } from '@/core/tools/domain';
import { ToolCrawlerAgentsContent } from '@/pages/ToolCrawlerAgents/content';

/**
 * 检查器结果的四种说法（设计稿 T4 / T4a–T4d）：
 * - `named`：是爬虫、名录里有名字（AI 类别多一条 T4a 提示）；
 * - `unnamed`：是爬虫、名录里没有（T4b，看板上归 Other crawlers）；
 * - `script`：不是爬虫，但看起来是脚本驱动的浏览器（T4d，只影响说法，见 `ToolCrawlerAgentsContent.SCRIPT_MARKERS`）；
 * - `browser`：不是爬虫（T4c）。
 */
type ReadingKind = 'named' | 'unnamed' | 'script' | 'browser';

/**
 * 把一次判定（`CrawlerCheckOutcome`，来自 core 的 wasm）读成检查器右栏要显示的字：胶囊、旁边那句、高亮上方的小标题、「IN UVMETER」几行、
 * 要不要 AI 提示、复制进剪贴板的那段。判定本身不在这里做，这里只决定怎么说。
 */
export class CrawlerReading {
  readonly kind: ReadingKind;
  /** 胶囊上的字（「Crawler · Googlebot」「Crawler」「Not a crawler by name」）。 */
  readonly verdict: string;
  /** 胶囊旁那句（「Google Search · Search engine」…）。 */
  readonly who: string;
  /** 代码块上方的小标题（「Matched “googlebot” (case doesn’t matter)」/「User agent」）。 */
  readonly matchLabel: string;
  /** 「IN UVMETER」下的几行。 */
  readonly lines: readonly string[];
  /** AI 类别的爬虫：给设计稿 T4a 的「You may never see this one」。 */
  readonly ai: boolean;
  /** 复制进剪贴板的纯文字（判定 — 那句说明 + 判定的那段 User-Agent）。 */
  readonly copyText: string;

  /**
   * @param outcome 一次判定（输入不为空时才有）
   * @param intl 当前页面的 react-intl 实例
   */
  constructor(outcome: CrawlerCheckOutcome, intl: IntlShape) {
    const brand = { brand: SiteConfig.NAME };
    const lowered = outcome.user_agent.toLowerCase();
    const needle = outcome.matched ? outcome.user_agent.slice(outcome.matched.start, outcome.matched.end).toLowerCase() : '';
    const known = outcome.known;
    this.kind = CrawlerReading.kindOf(outcome, lowered);
    this.ai = known?.category === 'ai';

    switch (this.kind) {
      case 'named': {
        // 名录里有名字时 known 一定在（kindOf 按它判）；这里再挡一次只为让类型收窄
        if (!known) throw new Error('named reading without a known crawler');
        this.verdict = CrawlerReading.crawlerChip(intl, known.name);
        this.who = intl.formatMessage(
          { id: 'tools.crawlers.who.named' },
          { operator: ToolCrawlerAgentsContent.operator(intl, known), category: intl.formatMessage(ToolCrawlerAgentsContent.CATEGORY[known.category]) },
        );
        this.matchLabel = intl.formatMessage({ id: 'tools.crawlers.match.named' }, { needle });
        this.lines = [intl.formatMessage({ id: 'tools.crawlers.in.crawler' }, brand), intl.formatMessage({ id: 'tools.crawlers.in.named' })];
        break;
      }
      case 'unnamed':
        this.verdict = intl.formatMessage(VerdictMeta.look('crawler').name);
        this.who = intl.formatMessage({ id: 'tools.crawlers.who.unnamed' }, { ...brand, count: ToolCrawlerAgentsContent.NAMED, needle });
        this.matchLabel = intl.formatMessage({ id: 'tools.crawlers.match.keyword' }, { needle });
        this.lines = [intl.formatMessage({ id: 'tools.crawlers.in.crawler' }, brand), intl.formatMessage({ id: 'tools.crawlers.in.unnamed' })];
        break;
      case 'script':
        this.verdict = intl.formatMessage({ id: 'tools.crawlers.verdict.none' });
        this.who = intl.formatMessage({ id: 'tools.crawlers.who.script' });
        this.matchLabel = intl.formatMessage({ id: 'tools.crawlers.match.none' });
        this.lines = [intl.formatMessage({ id: 'tools.crawlers.in.script' }, brand)];
        break;
      case 'browser':
        this.verdict = intl.formatMessage({ id: 'tools.crawlers.verdict.none' });
        this.who = intl.formatMessage({ id: 'tools.crawlers.who.browser' });
        this.matchLabel = intl.formatMessage({ id: 'tools.crawlers.match.none' });
        this.lines = [intl.formatMessage({ id: 'tools.crawlers.in.browser' }, brand)];
        break;
    }
    this.copyText = intl.formatMessage(
      { id: 'tools.crawlers.result.copyText' },
      { verdict: this.verdict, who: this.who, userAgent: outcome.user_agent },
    );
  }

  /**
   * 「Crawler · {name}」：检查器的具名结果与正文示例的胶囊同一种写法（判定名取 `VerdictMeta`，不译）。
   * @param name 爬虫名，或示例里的一个短语（「rarely seen」）
   */
  static crawlerChip(intl: IntlShape, name: string): string {
    return intl.formatMessage({ id: 'tools.crawlers.verdict.named' }, { verdict: intl.formatMessage(VerdictMeta.look('crawler').name), name });
  }

  /** 是不是爬虫（胶囊用判定色还是中性色）。 */
  get crawler(): boolean {
    return this.kind === 'named' || this.kind === 'unnamed';
  }

  private static kindOf(outcome: CrawlerCheckOutcome, lowered: string): ReadingKind {
    if (outcome.is_crawler) return outcome.known ? 'named' : 'unnamed';
    if (ToolCrawlerAgentsContent.SCRIPT_MARKERS.some((marker) => lowered.includes(marker))) return 'script';
    return 'browser';
  }
}
