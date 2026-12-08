import type { MessageDescriptor } from 'react-intl';
import type { ReportColumn, ReportTableRow } from '@/components/ReportTable';
import { DateFormat, NumberFormat } from '@/core/format/number-format';
import { AppLocale } from '@/core/locale';
import { ReportLabels } from '@/core/report/report-labels';
import { type FilterDimension, ReportSearch } from '@/core/report/report-search';
import { SignalMeta } from '@/core/stats/signal';
import type {
  AudienceReport,
  DimensionRow,
  HumanShareRow,
  PageChangeRow,
  PagesReport,
  QualityReport,
  ReportTotals,
  SourcesReport,
} from '@/repositories/reports/schema';
import type { BotPageRow, BotPageSource, BotPages, DailyPoint, QualityRow } from '@/repositories/stats/schema';
import type { ReportData } from '@/stores/report';

/** 一个区块里的一个 tab（没有 tab 的区块只有一个 view）。 */
export interface ReportView {
  key: string;
  label: string;
  columns: ReportColumn[];
  rows: ReportTableRow[];
  foot: string;
  /** 脚注下的「诚实边界」一句（蓝色信息图标，KitV2 11；14.4 Pages：只看得到执行了脚本的 bot / 爬虫）。 */
  honest?: string;
  /** 这个 view 没有行时画的说明（设计稿 12a / 12b / 14b）；不给就说一句通用的「这段时间里没有」。`label` 是设计稿编号，不译。 */
  empty?: { label: string; title: string; text: string; code?: string };
  /** 带查找框（11.1 All）：`rows` 是可找的全部行，平时只画前 `limit` 行。 */
  finder?: ViewFinder;
}

/**
 * 一个 view 的查找框（2026-12-08 设计稿 11.1 All 的「Find a page」）：按路径的一部分找（不分大小写），找的是 `rows` 的全部
 * （后端给的前 500 页），不只是画出来的那 `limit` 行。框里的字是卡片自己的状态，不进地址。
 */
export interface ViewFinder {
  limit: number;
  label: string;
  placeholder: string;
  clearLabel: string;
  /** 没输入时脚注前面那句（「20 of 214 pages, most visitors first; …」）。 */
  count: string;
  /** 输入时换成的那句（「3 pages match “/recipes”.」）。 */
  match: (count: number, query: string) => string;
}

/**
 * 卡片内的筛选（14.4 Pages 的爬虫胶囊，2026-12-08 设计稿 14d）：只作用于这张卡片的一个 view，不是 W3 筛选。
 * 带 `pick` 的行（Crawlers 的一行）选中一个值，卡片切到 `view` 并在页签下方出胶囊；点胶囊清掉、仍停在 `view`。
 * 选中的值在地址里（`QualitySearch`），这里只给画胶囊要的字。
 */
export interface LocalFilter {
  /** 胶囊作用于哪个 view（14.4 → `pages`）。 */
  view: string;
  /** 已选中时胶囊上的字、旁边常驻的说明、按钮的读屏名；null = 没选。 */
  chip: { label: string; note: string; clearLabel: string } | null;
}

/**
 * 报表页的一个区块（设计稿 `REPORTS` 的一项）。
 * 原来还有一种 `soon`（14.5 Ad protection · SOON）：2026-12-07 用户「AdSense 先不提，等我们把功能上了」，那张卡删了，
 * 这一种画法没人用了也一起删（设计稿留着它的渲染分支备用；代码不留死代码，广告防护上线时照新设计稿再加）。
 */
export type ReportSection =
  | {
      kind: 'table';
      id: string;
      title: string;
      wide: boolean;
      views: ReportView[];
      local?: LocalFilter;
      /** 页签组的读屏名（11.1 是「Show」）；不给用标题。 */
      tabsLabel?: string;
      /** 收在「更多」后面、默认不画（11.2 / 11.3，2026-12-08 用户「收进更多」）；开关的字由 `ReportSections.more` 给。 */
      more?: boolean;
    }
  | { kind: 'verdicts'; id: string; title: string; wide: true; verdicts: QualityRow[]; daily: DailyPoint[] };

/**
 * 报表数据 → 区块（设计稿 AnalyticsReport 的 `REPORTS`：每页的区块、列、筛选、脚注照它）。页面只按这里给的画，
 * 表格组件也不认识报表；改一张表的列或脚注只改这一个文件（字在语言包 `report.*`：表头 `report.head.*`、tab `report.view.*`、
 * 各页的标题与脚注 `report.pages|sources|audience|quality.*`，脚注的出处注释跟着搬到了语言包里那条 key 的上方）。
 * 字取当前界面语言（`AppLocale.intl()`）：区块是每次渲染现算的，切语言后下一次渲染就是新语言。
 *
 * 与设计稿不同的地方（2026-12-04 第 2 期，回写设计稿）：
 * - 11.4 外链、14.2 异常日、14.4 三栏的行**不能点成筛选**：外链 / 天 / 信号 / 网络 / 爬虫都不是访问级的维度，
 *   放进跨报表的筛选里 11–13 会全空（系统设计 §6.1 只给 14 用的 `flag` / `network` 先不做）。
 *   2026-12-08 起 14.4 Crawlers 的行改为选中卡片内的爬虫胶囊、切到 Pages（`LocalFilter`，设计稿 14d），仍不是 W3 筛选；
 *   Why flagged / Networks / Pages 的行不能点（设计稿同日对齐了这一条）。
 * - 14.4 Networks 没有 HUMAN SHARE 列：明细只统计 bot / suspect，没有「这个网络的真人浏览」；换成「是不是数据中心」。
 * - 13.3 不展开浏览器 / 系统的版本（设计稿「Open a browser for its versions」）：访问表没有版本列，以后要再加。
 * - 13.2 / 13.3 / 13.4 / 13.5 只列有真人访客的行（这几张表没有 HUMAN SHARE 列，0 个真人的行只是噪音）。
 */
export class ReportSections {
  /** 11.1 All 平时画几行（与后端 `PageInsights::TAB_ROWS` 一致，其余页签也是这么多行）；查找时在全部行里找。 */
  private static readonly PAGE_ROWS = 20;

  static of(data: ReportData): ReportSection[] {
    switch (data.kind) {
      case 'pages':
        return ReportSections.pages(data.report);
      case 'sources':
        return ReportSections.sources(data.report);
      case 'audience':
        return ReportSections.audience(data.report);
      case 'quality':
        return ReportSections.quality(data.report);
    }
  }

  /** 取一条文案（当前界面语言）。收 `{ id }` 而不是裸 key：`locales:check` 只认 `id: '…'` 的写法，这样拼错的 key 能被门禁拦住。 */
  private static t(message: MessageDescriptor, values?: Record<string, string | number>): string {
    return AppLocale.intl().formatMessage(message, values);
  }

  private static pageColumn(): ReportColumn {
    return { head: ReportSections.t({ id: 'report.head.page' }), kind: 'label', width: 'minmax(0,2fr)' };
  }

  /**
   * 11 Pages（2026-12-08 设计稿 11，用户「pages 默认打开增长的，收进更多」→「确认」）：
   * 11.1 Pages 五个页签（Growing 在前）· 11.5 Sections · 11.4 Outbound（半宽，挨着 Sections）· 更多（11.2 Entry / 11.3 Exit，默认收起）。
   * 哪些页进 Growing / Declining / New / To improve 由后端 `PageInsights` 判（门槛 20 个访客 / 30 次搜索访问），这里只画。
   *
   * 与设计稿不同：11.5 只有「下面还有页面」的目录行（`/recipes/…`）把目录填进 All 的查找框；单页的行（`/about`、`/`）加 Page is 筛选——
   * 设计稿每行都填查找框，但 `/` 填进去会匹配全部页面、`/cookbook` 会连 `/cookbook-2` 一起列出，单页本来就是一个完整路径，筛选更准。
   */
  private static pages(report: PagesReport): ReportSection[] {
    const t = ReportSections.t;
    const all = t({ id: 'report.view.all' });
    const quiet = {
      label: '11e Not enough visits to compare',
      title: t({ id: 'report.pages.quiet.title' }),
      text: t({ id: 'report.pages.quiet.text' }),
    };
    const pageRow = (path: string, cells: ReportTableRow['cells']): ReportTableRow => ({
      key: path,
      title: path,
      filter: ReportSearch.term('page', path),
      cells: [path, ...cells],
    });
    const change = (key: 'growing' | 'declining', rows: PageChangeRow[]): ReportView => ({
      key,
      label: t({ id: `report.view.${key}` }),
      columns: [
        { ...ReportSections.pageColumn(), width: 'minmax(0,2.2fr)' },
        { head: t({ id: 'report.head.visitors' }), kind: 'n', width: '90px', fewVisits: true },
        { head: t({ id: key === 'growing' ? 'report.head.gained' : 'report.head.lost' }), kind: 'gain', width: '90px' },
        { head: t({ id: 'report.head.change' }), kind: 'delta', width: '90px' },
        { head: t({ id: 'report.head.fromSearch' }), kind: 'p', width: '110px' },
      ],
      rows: report.comparable
        ? rows.map((row) =>
            pageRow(row.path, [
              row.visitors,
              row.visitors - row.previous_visitors,
              { cur: row.visitors, prev: row.previous_visitors },
              row.visits > 0 ? row.search_visits / row.visits : null,
            ]),
          )
        : [],
      foot: t({ id: `report.pages.${key}.foot` }),
      empty: report.comparable ? undefined : quiet,
    });
    const site = report.site;
    const siteBounce = NumberFormat.percent(site.bounces, site.entries);
    const siteVisible = NumberFormat.duration(site.avg_visible_ms);
    const shown = Math.min(ReportSections.PAGE_ROWS, report.all_pages.length);
    const capped = report.pages_total > report.all_pages.length;
    return [
      {
        ...ReportSections.table('11.1', t({ id: 'report.pages.all' }), true, [
          change('growing', report.growing),
          change('declining', report.declining),
          {
            key: 'new',
            label: t({ id: 'report.view.new' }),
            columns: [
              { ...ReportSections.pageColumn(), width: 'minmax(0,2.2fr)' },
              { head: t({ id: 'report.head.visitors' }), kind: 'n', width: '90px', fewVisits: true },
              { head: t({ id: 'report.head.firstVisit' }), kind: 'txt', width: '110px' },
              { head: t({ id: 'report.head.mostlyFrom' }), kind: 'txt', width: 'minmax(0,1.2fr)' },
            ],
            rows: report.new_pages.map((row) =>
              pageRow(row.path, [
                row.visitors,
                DateFormat.shortDay(row.first_seen_at.slice(0, 10)),
                ReportSections.origin(row.channel, row.referrer_host),
              ]),
            ),
            foot: t({ id: 'report.pages.new.foot' }),
          },
          {
            key: 'improve',
            label: t({ id: 'report.view.improve' }),
            columns: [
              { ...ReportSections.pageColumn(), width: 'minmax(0,1.8fr)' },
              { head: t({ id: 'report.head.searchVisits' }), kind: 'n', width: '110px' },
              { head: t({ id: 'report.head.bounce' }), kind: 'p', width: '80px' },
              { head: t({ id: 'report.head.visibleTime' }), kind: 'dur', width: '100px' },
              { head: t({ id: 'report.head.why' }), kind: 'txt', width: 'minmax(0,1.4fr)' },
            ],
            rows: report.search_comparable
              ? report.to_improve.map((row) => {
                  const bounce = NumberFormat.percent(row.bounces, row.search_visits);
                  const visible = NumberFormat.duration(row.avg_visible_ms);
                  const why =
                    row.high_bounce && row.short_visible
                      ? t({ id: 'report.pages.improve.both' }, { bounce, visible })
                      : row.high_bounce
                        ? t({ id: 'report.pages.improve.bounce' }, { bounce, site: siteBounce })
                        : t({ id: 'report.pages.improve.visible' }, { visible, site: siteVisible });
                  return pageRow(row.path, [
                    row.search_visits,
                    row.search_visits > 0 ? row.bounces / row.search_visits : null,
                    row.avg_visible_ms,
                    why,
                  ]);
                })
              : [],
            foot: t({ id: 'report.pages.improve.foot' }, { bounce: siteBounce, visible: siteVisible }),
            empty: report.search_comparable ? undefined : quiet,
          },
          {
            key: 'all',
            label: all,
            columns: [
              { ...ReportSections.pageColumn(), width: 'minmax(0,2.4fr)' },
              { head: t({ id: 'report.head.visitors' }), kind: 'n', width: '90px', fewVisits: true },
              { head: t({ id: 'report.head.views' }), kind: 'n', width: '80px' },
              { head: t({ id: 'report.head.change' }), kind: 'delta', width: '90px' },
              { head: t({ id: 'report.head.visibleTime' }), kind: 'dur', width: '100px' },
              { head: t({ id: 'report.head.bounce' }), kind: 'p', width: '80px' },
              { head: t({ id: 'report.head.exit' }), kind: 'p', width: '70px' },
            ],
            rows: report.all_pages.map((row) =>
              pageRow(row.path, [
                row.visitors,
                row.pageviews,
                { cur: row.visitors, prev: row.previous_visitors },
                row.avg_visible_ms,
                row.entries > 0 ? row.bounces / row.entries : null,
                row.pageviews > 0 ? row.exits / row.pageviews : null,
              ]),
            ),
            foot: t({ id: 'report.pages.all.foot' }),
            finder: {
              limit: ReportSections.PAGE_ROWS,
              label: t({ id: 'report.pages.find' }),
              placeholder: t({ id: 'report.pages.find.placeholder' }),
              clearLabel: t({ id: 'report.pages.find.clear' }),
              // `{shown}` / `{total}` 原样的整数（不加千分位，与原来 All pages 的脚注一致）
              count: capped
                ? t({ id: 'report.pages.all.countCapped' }, { shown, total: report.pages_total, cap: report.all_pages.length })
                : t({ id: 'report.pages.all.count' }, { shown, total: report.pages_total }),
              match: (count, query) => t({ id: 'report.pages.all.match' }, { count, query }),
            },
          },
        ]),
        tabsLabel: t({ id: 'report.pages.tabs' }),
      },
      ReportSections.table('11.5', t({ id: 'report.pages.sections' }), false, {
        key: 'all',
        label: all,
        columns: [
          { head: t({ id: 'report.head.section' }), kind: 'label', width: 'minmax(0,1.4fr)' },
          { head: t({ id: 'report.head.visitors' }), kind: 'n', width: '80px' },
          { head: t({ id: 'report.head.change' }), kind: 'delta', width: '84px' },
          { head: t({ id: 'report.head.pages' }), kind: 'n', width: '64px' },
        ],
        rows: report.sections.map((row) => {
          // 「下面还有页面」的目录写成 `/recipes/…`（根 `/` 不会是目录：后端把 `/about` 这类算作自己一段）
          const label = row.folder ? `${row.section}/…` : row.section;
          const cells = [label, row.visitors, { cur: row.visitors, prev: row.previous_visitors }, row.pages];
          if (!row.folder) return { key: row.section, title: row.section, filter: ReportSearch.term('page', row.section), cells };
          return {
            key: row.section,
            title: t({ id: 'report.pages.sections.open' }, { section: label }),
            find: `${row.section}/`,
            cells,
          };
        }),
        foot: t({ id: 'report.pages.sections.foot' }),
      }),
      ReportSections.table('11.4', t({ id: 'report.pages.outbound' }), false, {
        key: 'all',
        label: all,
        columns: [
          { head: t({ id: 'report.head.link' }), kind: 'label', width: 'minmax(0,2fr)' },
          { head: t({ id: 'report.head.clicks' }), kind: 'n', width: '80px' },
          { head: t({ id: 'report.head.visitors' }), kind: 'n', width: '90px' },
          { head: t({ id: 'report.head.mostlyFrom' }), kind: 'txt', width: 'minmax(0,1.2fr)' },
        ],
        rows: report.outbound_links.map((row) => ({
          key: row.url,
          title: row.url,
          cells: [row.url.replace(/^https?:\/\//, ''), row.clicks, row.visitors, row.top_path],
        })),
        foot: t({ id: 'report.pages.outbound.foot' }),
      }),
      {
        ...ReportSections.table('11.2', t({ id: 'report.pages.entry' }), false, {
        key: 'all',
        label: all,
        columns: [
          ReportSections.pageColumn(),
          { head: t({ id: 'report.head.entries' }), kind: 'n', width: '80px' },
          { head: t({ id: 'report.head.bounce' }), kind: 'p', width: '80px' },
        ],
        rows: report.entry_pages.map((row) => ({
          key: row.path,
          title: row.path,
          filter: ReportSearch.term('landing_page', row.path),
          cells: [row.path, row.entries, row.entries > 0 ? row.bounces / row.entries : null],
        })),
        foot: t({ id: 'report.pages.entry.foot' }),
        }),
        more: true,
      },
      {
        ...ReportSections.table('11.3', t({ id: 'report.pages.exit' }), false, {
          key: 'all',
          label: all,
          columns: [
            ReportSections.pageColumn(),
            { head: t({ id: 'report.head.exits' }), kind: 'n', width: '80px' },
            { head: t({ id: 'report.head.exitRate' }), kind: 'p', width: '90px' },
          ],
          rows: report.exit_pages.map((row) => ({
            key: row.path,
            title: row.path,
            filter: ReportSearch.term('exit_page', row.path),
            cells: [row.path, row.exits, row.pageviews > 0 ? row.exits / row.pageviews : null],
          })),
          foot: t({ id: 'report.pages.exit.foot' }),
        }),
        more: true,
      },
    ];
  }

  /** 「更多」开关的字（11 的 Entry / Exit pages）：开着说收起，关着说展开。 */
  static more(open: boolean): string {
    return ReportSections.t({ id: open ? 'report.pages.more.hide' : 'report.pages.more.show' });
  }

  /** New 的 MOSTLY FROM：「Search · google.com」；没有来源网站时只写渠道（Email、Direct）。 */
  private static origin(channel: string | null, host: string | null): string {
    if (!channel) return '—';
    return host ? `${channel} · ${host}` : channel;
  }

  private static sources(report: SourcesReport): ReportSection[] {
    const t = ReportSections.t;
    const total = report.totals.visitors;
    const campaigns = {
      label: '12a No campaigns yet',
      title: t({ id: 'report.sources.campaigns.empty.title' }),
      text: t({ id: 'report.sources.campaigns.empty.text' }),
      code: 'https://example.com/?utm_source=newsletter&utm_medium=email&utm_campaign=dec',
    };
    const utm = (key: string, label: string, head: string, dimension: FilterDimension, rows: DimensionRow[], foot: string) =>
      ReportSections.humanView(key, label, head, dimension, rows, null, foot, campaigns);
    return [
      ReportSections.table('12.1', t({ id: 'report.sources.channels' }), true, {
        key: 'all',
        label: t({ id: 'report.view.all' }),
        columns: [
          { head: t({ id: 'report.head.channel' }), kind: 'label', width: 'minmax(0,1.2fr)' },
          { head: t({ id: 'report.head.visitors' }), kind: 'n', width: '90px', fewVisits: true },
          { head: t({ id: 'report.head.share' }), kind: 'share', width: 'minmax(140px,1.6fr)' },
          { head: t({ id: 'report.head.change' }), kind: 'delta', width: '80px' },
          { head: t({ id: 'report.head.humanShare' }), kind: 'human', width: '150px' },
        ],
        rows: report.channels.map((row) => ({
          key: row.value,
          filter: ReportSearch.term('channel', row.value),
          cells: [
            row.value,
            row.visitors,
            total > 0 ? row.visitors / total : 0,
            { cur: row.visitors, prev: row.previous_visitors },
            ReportSections.ratio(row.visitors, row.all_visitors),
          ],
        })),
        // AI 渠道的底注（2026-12-07）：为什么这么写、与设计稿的出入，见语言包这条 key 上方的注释
        foot: t({ id: 'report.sources.channels.foot' }),
      }),
      ReportSections.table('12.2', t({ id: 'report.sources.referrers' }), false, [
        ReportSections.humanView(
          'all',
          t({ id: 'report.view.all' }),
          t({ id: 'report.head.site' }),
          'source',
          report.referrers,
          null,
          t({ id: 'report.sources.referrers.foot' }),
        ),
      ]),
      ReportSections.table('12.3', t({ id: 'report.sources.campaigns' }), false, [
        utm(
          'campaign',
          t({ id: 'report.view.campaign' }),
          t({ id: 'report.head.campaign' }),
          'utm_campaign',
          report.utm_campaigns,
          t({ id: 'report.sources.campaigns.foot' }),
        ),
        utm(
          'source',
          t({ id: 'report.view.source' }),
          t({ id: 'report.head.utmSource' }),
          'utm_source',
          report.utm_sources,
          t({ id: 'report.sources.utmSource.foot' }),
        ),
        utm(
          'medium',
          t({ id: 'report.view.medium' }),
          t({ id: 'report.head.utmMedium' }),
          'utm_medium',
          report.utm_mediums,
          t({ id: 'report.sources.utmMedium.foot' }),
        ),
      ]),
      ReportSections.table('12.4', t({ id: 'report.sources.paid' }), true, {
        key: 'all',
        label: t({ id: 'report.view.all' }),
        columns: [
          { head: t({ id: 'report.head.adNetwork' }), kind: 'label', width: 'minmax(0,1.4fr)' },
          { head: t({ id: 'report.head.adClicks' }), kind: 'n', width: '90px' },
          { head: t({ id: 'report.head.human' }), kind: 'n', width: '80px' },
          { head: t({ id: 'report.head.notHuman' }), kind: 'n', width: '100px' },
          { head: t({ id: 'report.head.humanShare' }), kind: 'human', width: '150px' },
        ],
        rows: report.paid_clicks.map((row) => ({
          key: row.value,
          filter: ReportSearch.term('ad_network', row.value),
          cells: [
            ReportLabels.value('ad_network', row.value),
            row.clicks,
            row.human,
            row.clicks - row.human,
            ReportSections.ratio(row.human, row.clicks),
          ],
        })),
        // 为什么没有 fbclid：见语言包这条 key 上方的注释
        foot: t({ id: 'report.sources.paid.foot' }),
        empty: {
          label: '12b No paid clicks',
          title: t({ id: 'report.sources.paid.empty.title' }),
          text: t({ id: 'report.sources.paid.empty.text' }),
        },
      }),
    ];
  }

  private static audience(report: AudienceReport): ReportSection[] {
    const t = ReportSections.t;
    const total = report.totals;
    const location = (key: string, label: string, head: string, dimension: FilterDimension, rows: DimensionRow[], foot: string) =>
      ReportSections.humanView(key, label, head, dimension, rows, total, foot);
    const share = (key: string, label: string, head: string, dimension: FilterDimension, rows: DimensionRow[], foot: string) =>
      ReportSections.shareView(key, label, head, dimension, rows, total, foot);
    // 屏宽按档位从窄到宽排（设计稿 13.5），不按人数
    const order = ReportLabels.SCREENS;
    const screens = [...report.screens].sort((a, b) => ReportSections.rank(order, a.value) - ReportSections.rank(order, b.value));
    const all = t({ id: 'report.view.all' });
    const userAgent = t({ id: 'report.audience.userAgent.foot' });
    return [
      ReportSections.table('13.1', t({ id: 'report.audience.location' }), true, [
        location(
          'country',
          t({ id: 'report.view.country' }),
          t({ id: 'report.head.country' }),
          'country',
          report.countries,
          t({ id: 'report.audience.country.foot' }),
        ),
        location(
          'region',
          t({ id: 'report.view.region' }),
          t({ id: 'report.head.region' }),
          'region',
          report.regions,
          t({ id: 'report.audience.region.foot' }),
        ),
        location('city', t({ id: 'report.view.city' }), t({ id: 'report.head.city' }), 'city', report.cities, t({ id: 'report.audience.city.foot' })),
      ]),
      ReportSections.table('13.2', t({ id: 'report.audience.devices' }), false, [
        share('all', all, t({ id: 'report.head.device' }), 'device', report.devices, t({ id: 'report.audience.devices.foot' })),
      ]),
      ReportSections.table('13.3', t({ id: 'report.audience.browsers' }), false, [
        share('browser', t({ id: 'report.view.browser' }), t({ id: 'report.head.browser' }), 'browser', report.browsers, userAgent),
        share('os', t({ id: 'report.view.system' }), t({ id: 'report.head.system' }), 'os', report.systems, userAgent),
      ]),
      ReportSections.table('13.4', t({ id: 'report.audience.languages' }), false, [
        share('all', all, t({ id: 'report.head.language' }), 'lang', report.languages, t({ id: 'report.audience.languages.foot' })),
      ]),
      ReportSections.table('13.5', t({ id: 'report.audience.screens' }), false, [
        share('all', all, t({ id: 'report.head.width' }), 'screen', screens, t({ id: 'report.audience.screens.foot' })),
      ]),
    ];
  }

  private static quality(report: QualityReport): ReportSection[] {
    const t = ReportSections.t;
    const all = t({ id: 'report.view.all' });
    const unknown = t({ id: 'report.value.unknown' });
    const humanHeads = {
      human: t({ id: 'report.head.human' }),
      notHuman: t({ id: 'report.head.notHuman' }),
      humanShare: t({ id: 'report.head.humanShare' }),
    };
    const clean = {
      label: '14b Nothing flagged',
      title: t({ id: 'report.quality.clean.title' }),
      text: t({ id: 'report.quality.clean.text' }),
    };
    const by = (
      key: string,
      label: string,
      head: string,
      dimension: FilterDimension,
      rows: HumanShareRow[],
      unknownLabel: string,
      foot: string,
    ): ReportView => ({
      key,
      label,
      columns: [
        { head, kind: 'label', width: 'minmax(0,1.6fr)' },
        { head: humanHeads.human, kind: 'n', width: '90px' },
        { head: humanHeads.notHuman, kind: 'n', width: '100px' },
        { head: humanHeads.humanShare, kind: 'human', width: '150px' },
      ],
      rows: rows.map((row) => ({
        // 没有值的行只有一行，key 用固定的占位（不随语言变）
        key: row.value ?? '(unknown)',
        muted: row.value === null,
        title: row.value ?? undefined,
        filter: row.value === null ? undefined : ReportSearch.term(dimension, row.value),
        cells: [
          row.value === null ? unknownLabel : ReportLabels.value(dimension, row.value),
          row.human,
          row.not_human,
          ReportSections.ratio(row.human, row.human + row.not_human),
        ],
      })),
      foot,
      empty: clean,
    });
    const crawlerTotal = report.breakdown.crawlers.reduce((sum, row) => sum + row.pageviews, 0);
    // 14.4 的 Crawlers / Pages 空了画哪一种（设计稿 `emptyOn` 与 `sec.empty`）：这段时间一条都没被标记 → 14b Nothing flagged；
    // 有标记、只是没有爬虫 / 没有 bot 与爬虫执行脚本 → 各自的 14b No crawlers / 14c。原来 Crawlers 空了一律画 14b No crawlers。
    const flagged = report.verdicts.some((row) => row.verdict !== 'clean' && row.pageviews > 0);
    const noCrawlers = {
      label: '14b No crawlers',
      title: t({ id: 'report.quality.crawlers.empty.title' }),
      text: t({ id: 'report.quality.crawlers.empty.text' }),
    };
    const noScriptBots = {
      label: '14c Pages · no bot ran the script',
      title: t({ id: 'report.quality.pages.empty.title' }),
      text: t({ id: 'report.quality.pages.empty.text' }),
    };
    return [
      { kind: 'verdicts', id: '14.1', title: t({ id: 'report.quality.verdicts' }), wide: true, verdicts: report.verdicts, daily: report.daily },
      ReportSections.table('14.2', t({ id: 'report.quality.unusual' }), true, {
        key: 'all',
        label: all,
        columns: [
          { head: t({ id: 'report.head.day' }), kind: 'label', width: '130px' },
          { head: humanHeads.notHuman, kind: 'p', width: '100px' },
          { head: t({ id: 'report.head.usual' }), kind: 'p', width: '80px' },
          { head: t({ id: 'report.head.topReason' }), kind: 'txt', width: 'minmax(0,1.2fr)' },
          { head: t({ id: 'report.head.topNetwork' }), kind: 'txt', width: 'minmax(0,1.2fr)' },
        ],
        rows: report.unusual_days.map((row) => ({
          key: row.date,
          cells: [
            DateFormat.longDay(row.date),
            row.not_human_share,
            row.usual_share,
            row.top_signal ? SignalMeta.of(row.top_signal).name : null,
            ReportSections.network(row.top_as_organization, row.top_asn),
          ],
        })),
        foot: t({ id: 'report.quality.unusual.foot' }),
        empty: {
          label: '14b No unusual days',
          title: t({ id: 'report.quality.unusual.empty.title' }),
          text: t({ id: 'report.quality.unusual.empty.text' }),
        },
      }),
      ReportSections.table('14.3', t({ id: 'report.quality.humanShare' }), true, [
        by(
          'source',
          t({ id: 'report.view.source' }),
          t({ id: 'report.head.source' }),
          'source',
          report.by_source,
          t({ id: 'report.value.direct' }),
          t({ id: 'report.quality.bySource.foot' }),
        ),
        by(
          'page',
          t({ id: 'report.view.page' }),
          t({ id: 'report.head.page' }),
          'page',
          report.by_page,
          unknown,
          t({ id: 'report.quality.byPage.foot' }),
        ),
        by(
          'country',
          t({ id: 'report.view.country' }),
          t({ id: 'report.head.country' }),
          'country',
          report.by_country,
          unknown,
          t({ id: 'report.quality.byCountry.foot' }),
        ),
      ]),
      ReportSections.table(
        '14.4',
        t({ id: 'report.quality.rest' }),
        true,
        [
          {
            key: 'crawlers',
            label: t({ id: 'report.view.crawlers' }),
            columns: [
              { head: t({ id: 'report.head.crawler' }), kind: 'label', width: 'minmax(0,1.2fr)' },
              { head: t({ id: 'report.head.who' }), kind: 'txt', width: 'minmax(0,1.2fr)' },
              { head: t({ id: 'report.head.pageviews' }), kind: 'n', width: '100px' },
              // 占比条用 crawler 色（2026-12-08 设计稿：判定色是数据，青色会被读成「真人」）
              { head: t({ id: 'report.head.share' }), kind: 'share', width: 'minmax(140px,1.4fr)', crawlerTone: true },
            ],
            rows: report.breakdown.crawlers.map((row) => ({
              key: row.name ?? '(other)',
              muted: row.name === null,
              // 叫得出名字的一行点了看它抓了哪些页（14d）；「Other crawlers」不是一个爬虫，不能点
              pick: row.name ?? undefined,
              title: row.name === null ? undefined : t({ id: 'report.quality.pages.pick' }, { name: row.name }),
              cells: [
                row.name ?? t({ id: 'report.value.otherCrawlers' }),
                row.operator ?? t({ id: 'report.value.crawlerOperatorUnknown' }),
                row.pageviews,
                ReportSections.ratio(row.pageviews, crawlerTotal),
              ],
            })),
            foot: t({ id: 'report.quality.crawlers.foot' }),
            empty: flagged ? noCrawlers : clean,
          },
          {
            key: 'reasons',
            label: t({ id: 'report.view.reasons' }),
            columns: [
              { head: t({ id: 'report.head.signal' }), kind: 'label', width: 'minmax(0,1fr)' },
              { head: t({ id: 'report.head.meaning' }), kind: 'txt', width: 'minmax(0,2fr)' },
              { head: t({ id: 'report.head.pageviews' }), kind: 'n', width: '100px' },
            ],
            rows: report.breakdown.signals.map((row) => {
              const look = SignalMeta.of(row.signal);
              return {
                key: row.signal,
                cells: [
                  row.hard ? t({ id: 'report.value.alwaysBot' }, { signal: look.name }) : look.name,
                  look.help || null,
                  row.bot_pageviews + row.suspect_pageviews,
                ],
              };
            }),
            foot: t({ id: 'report.quality.reasons.foot' }),
            empty: clean,
          },
          {
            key: 'networks',
            label: t({ id: 'report.view.networks' }),
            columns: [
              { head: t({ id: 'report.head.network' }), kind: 'label', width: 'minmax(0,1.6fr)' },
              { head: t({ id: 'report.head.asn' }), kind: 'txt', width: '100px' },
              { head: humanHeads.notHuman, kind: 'n', width: '100px' },
              { head: t({ id: 'report.head.type' }), kind: 'txt', width: '110px' },
            ],
            rows: report.breakdown.networks.map((row) => ({
              key: row.is_other ? '(other)' : `AS${row.asn ?? '?'}`,
              muted: row.is_other,
              cells: [
                row.is_other
                  ? t({ id: 'report.value.otherNetworks' })
                  : (row.as_organization ?? t({ id: 'report.value.unknownNetwork' })),
                row.asn === null || row.is_other ? null : `AS${row.asn}`,
                row.bot_pageviews + row.suspect_pageviews,
                row.datacenter ? t({ id: 'report.value.dataCenter' }) : null,
              ],
            })),
            foot: t({ id: 'report.quality.networks.foot' }),
            empty: clean,
          },
          ReportSections.botPages(report.bot_pages, flagged ? noScriptBots : clean),
        ],
        ReportSections.crawlerChip(report.bot_pages.crawler),
      ),
    ];
  }

  /**
   * 14.4 Pages（2026-12-08 用户「可以看下 bot 爬取的页面有哪些」，设计稿 14.4 Pages / 14d）：bot + crawler 浏览量按页，suspect 不算。
   * 没有爬虫胶囊：PAGE · PAGEVIEWS · BOT / CRAWLER · MOSTLY FROM；有胶囊：PAGE · PAGEVIEWS · SHARE（这个爬虫的浏览里占多少，crawler 色），
   * 两色条与 MOSTLY FROM 只会重复胶囊。两种都不标 FEW VISITS（那是说真人样本太少；一页被爬 6 次不是「访问少」），行都不能点
   * （页面不是 W3 筛选；11 Pages 只算真人，点过去看到的不是 bot 干了什么）。诚实边界两种都写。
   * @param empty 不带胶囊、一行都没有时画什么（14c；这段时间一条都没被标记时是 14b Nothing flagged，同设计稿 `sec.empty`）
   */
  private static botPages(pages: BotPages, empty: NonNullable<ReportView['empty']>): ReportView {
    const t = ReportSections.t;
    const head = { page: ReportSections.pageColumn(), pageviews: t({ id: 'report.head.pageviews' }) };
    const base = { key: 'pages', label: t({ id: 'report.view.pages' }), honest: t({ id: 'report.quality.pages.honest' }) };
    const page = (row: BotPageRow) => row.path ?? t({ id: 'report.value.otherPages' });
    const key = (row: BotPageRow) => row.path ?? '(other)';
    const name = pages.crawler;
    if (name === null) {
      return {
        ...base,
        columns: [
          { ...head.page, width: 'minmax(0,1.6fr)' },
          { head: head.pageviews, kind: 'n', width: '100px' },
          { head: t({ id: 'report.head.botCrawler' }), kind: 'split', width: 'minmax(150px,1.4fr)' },
          { head: t({ id: 'report.head.mostlyFrom' }), kind: 'txt', width: 'minmax(0,1fr)' },
        ],
        rows: pages.rows.map((row) => ({
          key: key(row),
          muted: row.is_other,
          title: row.path ?? undefined,
          cells: [
            page(row),
            row.bot_pageviews + row.crawler_pageviews,
            { bot: row.bot_pageviews, crawler: row.crawler_pageviews },
            ReportSections.mostlyFrom(row.mostly_from),
          ],
        })),
        foot: t({ id: 'report.quality.pages.foot' }),
        empty,
      };
    }
    const total = pages.rows.reduce((sum, row) => sum + row.crawler_pageviews, 0);
    return {
      ...base,
      columns: [
        { ...head.page, width: 'minmax(0,1.6fr)' },
        { head: head.pageviews, kind: 'n', width: '100px' },
        { head: t({ id: 'report.head.share' }), kind: 'share', width: 'minmax(140px,1.6fr)', crawlerTone: true },
      ],
      rows: pages.rows.map((row) => ({
        key: key(row),
        muted: row.is_other,
        title: row.path ?? undefined,
        cells: [page(row), row.crawler_pageviews, ReportSections.ratio(row.crawler_pageviews, total)],
      })),
      foot: t({ id: 'report.quality.pages.footOne' }, { name }),
      // 设计稿没有这一态：胶囊只从有浏览的 Crawlers 行点出来，只有换了周期 / 筛选或手改地址才会空
      empty: {
        label: '14d Pages · one crawler, no pages',
        title: t({ id: 'report.quality.pages.emptyOne.title' }, { name }),
        text: t({ id: 'report.quality.pages.emptyOne.text' }),
      },
    };
  }

  /** 14.4 的卡片内筛选：胶囊作用于 Pages；`crawler` 是后端回的（名录里的写法），没有就不出胶囊。 */
  private static crawlerChip(crawler: string | null): LocalFilter {
    const t = ReportSections.t;
    if (crawler === null) return { view: 'pages', chip: null };
    return {
      view: 'pages',
      chip: {
        label: t({ id: 'report.quality.pages.chip' }, { name: crawler }),
        note: t({ id: 'report.quality.pages.chipNote' }),
        clearLabel: t({ id: 'report.quality.pages.chipClear' }, { name: crawler }),
      },
    };
  }

  /**
   * MOSTLY FROM：bot 只写「bot」（判定名不翻译；bot 伪装成浏览器、没有名字；2026-12-08 设计稿 OPEN 22 按建议，不带网络）；
   * 爬虫写名录里的名字；名录外的写「Other crawlers」。
   */
  private static mostlyFrom(source: BotPageSource | null): string | null {
    if (source === null) return null;
    if (source.verdict === 'bot') return 'bot';
    return source.name ?? ReportSections.t({ id: 'report.value.otherCrawlers' });
  }

  /** 带 HUMAN SHARE 的维度表（12.2、12.3、13.1）；`totals` 给了就多一列 SHARE。 */
  private static humanView(
    key: string,
    label: string,
    head: string,
    dimension: FilterDimension,
    rows: DimensionRow[],
    totals: ReportTotals | null,
    foot: string,
    empty?: ReportView['empty'],
  ): ReportView {
    const t = ReportSections.t;
    const columns: ReportColumn[] = [
      { head, kind: 'label', width: 'minmax(0,1.4fr)' },
      { head: t({ id: 'report.head.visitors' }), kind: 'n', width: '90px', fewVisits: true },
    ];
    if (totals) columns.push({ head: t({ id: 'report.head.share' }), kind: 'share', width: 'minmax(120px,1.4fr)' });
    columns.push({ head: t({ id: 'report.head.humanShare' }), kind: 'human', width: '150px' });
    return {
      key,
      label,
      columns,
      rows: rows.map((row) => {
        const cells = [ReportSections.valueLabel(dimension, row.value), row.visitors];
        if (totals) cells.push(ReportSections.ratio(row.visitors, totals.visitors));
        cells.push(ReportSections.ratio(row.visitors, row.all_visitors));
        return ReportSections.dimensionRow(dimension, row, cells);
      }),
      foot,
      empty,
    };
  }

  /** 只有 VISITORS 与 SHARE 的维度表（13.2–13.5）。 */
  private static shareView(
    key: string,
    label: string,
    head: string,
    dimension: FilterDimension,
    rows: DimensionRow[],
    totals: ReportTotals,
    foot: string,
  ): ReportView {
    const t = ReportSections.t;
    return {
      key,
      label,
      columns: [
        { head, kind: 'label', width: 'minmax(0,1.4fr)' },
        { head: t({ id: 'report.head.visitors' }), kind: 'n', width: '90px' },
        { head: t({ id: 'report.head.share' }), kind: 'share', width: 'minmax(120px,1.4fr)' },
      ],
      rows: rows
        .filter((row) => row.visitors > 0)
        .map((row) =>
          ReportSections.dimensionRow(dimension, row, [
            ReportSections.valueLabel(dimension, row.value),
            row.visitors,
            ReportSections.ratio(row.visitors, totals.visitors),
          ]),
        ),
      foot,
    };
  }

  private static dimensionRow(dimension: FilterDimension, row: DimensionRow, cells: ReportTableRow['cells']): ReportTableRow {
    return {
      key: row.value ?? '(unknown)',
      muted: row.value === null,
      title: row.value ?? undefined,
      filter: row.value === null ? undefined : ReportSearch.term(dimension, row.value),
      cells,
    };
  }

  private static valueLabel(dimension: FilterDimension, value: string | null): string {
    return value === null ? ReportSections.t({ id: 'report.value.unknown' }) : ReportLabels.value(dimension, value);
  }

  private static table(
    id: string,
    title: string,
    wide: boolean,
    views: ReportView | ReportView[],
    local?: LocalFilter,
  ): Extract<ReportSection, { kind: 'table' }> {
    return { kind: 'table', id, title, wide, views: Array.isArray(views) ? views : [views], local };
  }

  private static ratio(part: number, whole: number): number {
    return whole > 0 ? part / whole : 0;
  }

  private static rank(order: readonly string[], value: string | null): number {
    const at = value === null ? -1 : order.indexOf(value);
    return at < 0 ? order.length : at;
  }

  private static network(organization: string | null, asn: number | null): string | null {
    if (organization === null && asn === null) return null;
    return [organization, asn === null ? null : `AS${asn}`].filter(Boolean).join(' · ');
  }
}
