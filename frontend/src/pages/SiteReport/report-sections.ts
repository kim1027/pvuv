import type { ReportColumn, ReportTableRow } from '@/components/ReportTable';
import { DateFormat } from '@/core/format/number-format';
import { ReportLabels } from '@/core/report/report-labels';
import { type FilterDimension, ReportSearch } from '@/core/report/report-search';
import { SignalMeta } from '@/core/stats/signal';
import type {
  AudienceReport,
  DimensionRow,
  HumanShareRow,
  PagesReport,
  QualityReport,
  ReportTotals,
  SourcesReport,
} from '@/repositories/reports/schema';
import type { DailyPoint, QualityRow } from '@/repositories/stats/schema';
import type { ReportData } from '@/stores/report';

/** 一个区块里的一个 tab（没有 tab 的区块只有一个 view）。 */
export interface ReportView {
  key: string;
  label: string;
  columns: ReportColumn[];
  rows: ReportTableRow[];
  foot: string;
  /** 这个 view 没有行时画的说明（设计稿 12a / 12b / 14b）；不给就说一句通用的「这段时间里没有」。 */
  empty?: { label: string; title: string; text: string; code?: string };
}

/**
 * 报表页的一个区块（设计稿 `REPORTS` 的一项）。
 * 原来还有一种 `soon`（14.5 Ad protection · SOON）：2026-12-07 用户「AdSense 先不提，等我们把功能上了」，那张卡删了，
 * 这一种画法没人用了也一起删（设计稿留着它的渲染分支备用；代码不留死代码，广告防护上线时照新设计稿再加）。
 */
export type ReportSection =
  | { kind: 'table'; id: string; title: string; wide: boolean; views: ReportView[] }
  | { kind: 'verdicts'; id: string; title: string; wide: true; verdicts: QualityRow[]; daily: DailyPoint[] };

/**
 * 报表数据 → 区块（设计稿 AnalyticsReport 的 `REPORTS`：每页的区块、列、筛选、脚注照它）。页面只按这里给的画，
 * 表格组件也不认识报表；改一张表的列或脚注只改这一个文件。
 *
 * 与设计稿不同的地方（2026-12-04 第 2 期，回写设计稿）：
 * - 11.4 外链、14.2 异常日、14.4 三栏的行**不能点成筛选**：外链 / 天 / 信号 / 网络 / 爬虫都不是访问级的维度，
 *   放进跨报表的筛选里 11–13 会全空（系统设计 §6.1 只给 14 用的 `flag` / `network` 先不做）。
 * - 14.4 Networks 没有 HUMAN SHARE 列：明细只统计 bot / suspect，没有「这个网络的真人浏览」；换成「是不是数据中心」。
 * - 13.3 不展开浏览器 / 系统的版本（设计稿「Open a browser for its versions」）：访问表没有版本列，以后要再加。
 * - 13.2 / 13.3 / 13.4 / 13.5 只列有真人访客的行（这几张表没有 HUMAN SHARE 列，0 个真人的行只是噪音）。
 */
export class ReportSections {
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

  private static readonly PAGE: ReportColumn = { head: 'PAGE', kind: 'label', width: 'minmax(0,2fr)' };

  private static pages(report: PagesReport): ReportSection[] {
    return [
      ReportSections.table('11.1', 'All pages', true, {
        key: 'all',
        label: 'All',
        columns: [
          ReportSections.PAGE,
          { head: 'VISITORS', kind: 'n', width: '90px', fewVisits: true },
          { head: 'VIEWS', kind: 'n', width: '80px' },
          { head: 'VISIBLE TIME', kind: 'dur', width: '110px' },
          { head: 'BOUNCE', kind: 'p', width: '80px' },
          { head: 'EXIT', kind: 'p', width: '70px' },
        ],
        rows: report.all_pages.map((row) => ({
          key: row.path,
          title: row.path,
          filter: ReportSearch.term('page', row.path),
          cells: [
            row.path,
            row.visitors,
            row.pageviews,
            row.avg_visible_ms,
            row.entries > 0 ? row.bounces / row.entries : null,
            row.pageviews > 0 ? row.exits / row.pageviews : null,
          ],
        })),
        foot: `${report.all_pages.length} of ${report.pages_total} pages. Visible time: how long the tab was in front, per view. Bounce: visits that entered here and saw only this page. Exit: views that ended the visit.`,
      }),
      ReportSections.table('11.2', 'Entry pages', false, {
        key: 'all',
        label: 'All',
        columns: [ReportSections.PAGE, { head: 'ENTRIES', kind: 'n', width: '80px' }, { head: 'BOUNCE', kind: 'p', width: '80px' }],
        rows: report.entry_pages.map((row) => ({
          key: row.path,
          title: row.path,
          filter: ReportSearch.term('landing_page', row.path),
          cells: [row.path, row.entries, row.entries > 0 ? row.bounces / row.entries : null],
        })),
        foot: 'The first page of each visit: where people get their first impression.',
      }),
      ReportSections.table('11.3', 'Exit pages', false, {
        key: 'all',
        label: 'All',
        columns: [ReportSections.PAGE, { head: 'EXITS', kind: 'n', width: '80px' }, { head: 'EXIT RATE', kind: 'p', width: '90px' }],
        rows: report.exit_pages.map((row) => ({
          key: row.path,
          title: row.path,
          filter: ReportSearch.term('exit_page', row.path),
          cells: [row.path, row.exits, row.pageviews > 0 ? row.exits / row.pageviews : null],
        })),
        foot: 'The last page of each visit. A thank-you page with a high exit rate is fine; a pricing page isn’t.',
      }),
      ReportSections.table('11.4', 'Outbound links', true, {
        key: 'all',
        label: 'All',
        columns: [
          { head: 'LINK', kind: 'label', width: 'minmax(0,2fr)' },
          { head: 'CLICKS', kind: 'n', width: '80px' },
          { head: 'VISITORS', kind: 'n', width: '90px' },
          { head: 'MOSTLY FROM', kind: 'txt', width: 'minmax(0,1.2fr)' },
        ],
        rows: report.outbound_links.map((row) => ({
          key: row.url,
          title: row.url,
          cells: [row.url.replace(/^https?:\/\//, ''), row.clicks, row.visitors, row.top_path],
        })),
        foot: 'Links to other sites that visitors clicked. Collected automatically, nothing to add to your pages.',
      }),
    ];
  }

  private static sources(report: SourcesReport): ReportSection[] {
    const total = report.totals.visitors;
    const campaigns = {
      label: '12a No campaigns yet',
      title: 'No campaigns yet',
      text: 'Add UTM tags to the links you share (newsletter, social posts, ads) to see each one here. Links without tags still show under Channels and Referring sites.',
      code: 'https://example.com/?utm_source=newsletter&utm_medium=email&utm_campaign=dec',
    };
    const utm = (key: string, label: string, head: string, dimension: FilterDimension, rows: DimensionRow[], foot: string) =>
      ReportSections.humanView(key, label, head, dimension, rows, null, foot, campaigns);
    return [
      ReportSections.table('12.1', 'Channels', true, {
        key: 'all',
        label: 'All',
        columns: [
          { head: 'CHANNEL', kind: 'label', width: 'minmax(0,1.2fr)' },
          { head: 'VISITORS', kind: 'n', width: '90px', fewVisits: true },
          { head: 'SHARE', kind: 'share', width: 'minmax(140px,1.6fr)' },
          { head: 'CHANGE', kind: 'delta', width: '80px' },
          { head: 'HUMAN SHARE', kind: 'human', width: '150px' },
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
        // AI 渠道（2026-12-07，系统设计 site-reports §18；设计稿 AnalyticsReport 12.1 同日的底注）：渠道判定只在 uvmeter-core 的
        // `ChannelClassifier`，前端不枚举渠道，这里只解释 AI 怎么认出来，以及 AI 爬虫不执行脚本、本来就不在报表里（§18 第 5 条）。
        // 设计稿底注没有「Change: …」那句，这里保留：CHANGE 列只在这张表有，说明它比的是什么仍有用。
        // 设计稿写「AI crawlers don’t run the script, so they’re never here」：「never」太满——`CrawlerCatalog` 认得 GPTBot 等，
        // 个别执行了脚本的会以爬虫身份进 14 的 Crawlers（不算访客、不进这张表），所以改成「多数不执行、执行了的算爬虫」
        foot: 'Search, Social, Email, Paid and AI are worked out from the referrer, UTM tags and ad click ids; AI = links clicked in AI assistants (ChatGPT, Perplexity, Gemini…), known by their address or the utm_source they add. AI crawlers aren’t here: most don’t run the script, and those that do are listed as crawlers in Traffic quality. Direct = no referrer. Change: against the same number of days just before. Human share = human visitors ÷ all visitors from that channel.',
      }),
      ReportSections.table('12.2', 'Referring sites', false, [
        ReportSections.humanView(
          'all',
          'All',
          'SITE',
          'source',
          report.referrers,
          null,
          'Open a site to see the exact pages that linked here (it becomes a filter; then look at Pages).',
        ),
      ]),
      ReportSections.table('12.3', 'Campaigns', false, [
        utm('campaign', 'Campaign', 'CAMPAIGN', 'utm_campaign', report.utm_campaigns, 'From utm_campaign.'),
        utm('source', 'Source', 'UTM SOURCE', 'utm_source', report.utm_sources, 'From utm_source.'),
        utm('medium', 'Medium', 'UTM MEDIUM', 'utm_medium', report.utm_mediums, 'From utm_medium.'),
      ]),
      ReportSections.table('12.4', 'Paid clicks', true, {
        key: 'all',
        label: 'All',
        columns: [
          { head: 'AD NETWORK', kind: 'label', width: 'minmax(0,1.4fr)' },
          { head: 'AD CLICKS', kind: 'n', width: '90px' },
          { head: 'HUMAN', kind: 'n', width: '80px' },
          { head: 'NOT HUMAN', kind: 'n', width: '100px' },
          { head: 'HUMAN SHARE', kind: 'human', width: '150px' },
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
        // fbclid 不在这里：Facebook 给自然分享的链接也加它，单看它会把自然流量记成广告（系统设计 §5，2026-12-04）
        foot: 'Recognised by the click id the ad network adds to the link (gclid, msclkid, ttclid): no setup. A paid click from a bot is money spent on nobody; your ad network’s invalid-click report is where to ask for it back.',
        empty: {
          label: '12b No paid clicks',
          title: 'No ad clicks in this period',
          text: 'Clicks from Google Ads, Microsoft Ads and TikTok Ads show here by themselves: they’re recognised by the click id the network adds to the link. Nothing to set up.',
        },
      }),
    ];
  }

  private static audience(report: AudienceReport): ReportSection[] {
    const total = report.totals;
    const location = (key: string, label: string, dimension: FilterDimension, rows: DimensionRow[], foot: string) =>
      ReportSections.humanView(key, label, label.toUpperCase(), dimension, rows, total, foot);
    const share = (key: string, label: string, head: string, dimension: FilterDimension, rows: DimensionRow[], foot: string) =>
      ReportSections.shareView(key, label, head, dimension, rows, total, foot);
    // 屏宽按档位从窄到宽排（设计稿 13.5），不按人数
    const order = ReportLabels.SCREENS.map((bucket) => bucket.key);
    const screens = [...report.screens].sort((a, b) => ReportSections.rank(order, a.value) - ReportSections.rank(order, b.value));
    return [
      ReportSections.table('13.1', 'Location', true, [
        location('country', 'Country', 'country', report.countries, 'From Cloudflare’s location of the visit; no IP is stored.'),
        location('region', 'Region', 'region', report.regions, 'Region as Cloudflare reports it (state, province, nation).'),
        location('city', 'City', 'city', report.cities, 'Cities with fewer than 30 human visitors are marked FEW VISITS.'),
      ]),
      ReportSections.table('13.2', 'Devices', false, [
        share('all', 'All', 'DEVICE', 'device', report.devices, 'From the screen width: under 768 px phone, under 1024 px tablet, else desktop.'),
      ]),
      ReportSections.table('13.3', 'Browsers & systems', false, [
        share('browser', 'Browser', 'BROWSER', 'browser', report.browsers, 'From the browser’s user agent, read when the visit arrives.'),
        share('os', 'System', 'SYSTEM', 'os', report.systems, 'From the browser’s user agent, read when the visit arrives.'),
      ]),
      ReportSections.table('13.4', 'Languages', false, [
        share('all', 'All', 'LANGUAGE', 'lang', report.languages, 'The browser’s preferred language, not the country.'),
      ]),
      ReportSections.table('13.5', 'Screen widths', false, [
        share('all', 'All', 'WIDTH', 'screen', screens, 'CSS pixels, for layout decisions: what to test first.'),
      ]),
    ];
  }

  private static quality(report: QualityReport): ReportSection[] {
    const clean = {
      label: '14b Nothing flagged',
      title: 'Nothing flagged in this period',
      text: 'Every pageview passed the checks. If you run ads, this is the number to keep an eye on.',
    };
    const by = (key: string, label: string, dimension: FilterDimension, rows: HumanShareRow[], unknown: string, foot: string): ReportView => ({
      key,
      label,
      columns: [
        { head: label.toUpperCase(), kind: 'label', width: 'minmax(0,1.6fr)' },
        { head: 'HUMAN', kind: 'n', width: '90px' },
        { head: 'NOT HUMAN', kind: 'n', width: '100px' },
        { head: 'HUMAN SHARE', kind: 'human', width: '150px' },
      ],
      rows: rows.map((row) => ({
        key: row.value ?? `(${unknown})`,
        muted: row.value === null,
        title: row.value ?? undefined,
        filter: row.value === null ? undefined : ReportSearch.term(dimension, row.value),
        cells: [
          row.value === null ? unknown : ReportLabels.value(dimension, row.value),
          row.human,
          row.not_human,
          ReportSections.ratio(row.human, row.human + row.not_human),
        ],
      })),
      foot,
      empty: clean,
    });
    const crawlerTotal = report.breakdown.crawlers.reduce((sum, row) => sum + row.pageviews, 0);
    return [
      { kind: 'verdicts', id: '14.1', title: 'Verdicts', wide: true, verdicts: report.verdicts, daily: report.daily },
      ReportSections.table('14.2', 'Unusual days', true, {
        key: 'all',
        label: 'All',
        columns: [
          { head: 'DAY', kind: 'label', width: '130px' },
          { head: 'NOT HUMAN', kind: 'p', width: '100px' },
          { head: 'USUAL', kind: 'p', width: '80px' },
          { head: 'TOP REASON', kind: 'txt', width: 'minmax(0,1.2fr)' },
          { head: 'TOP NETWORK', kind: 'txt', width: 'minmax(0,1.2fr)' },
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
        foot: 'A day is unusual when its not-human share is at least twice the median day, 5 points above it, and it had 50 pageviews or more (the amber dots in the chart above).',
        empty: { label: '14b No unusual days', title: 'No unusual days', text: 'No day in this period stood out from the others.' },
      }),
      ReportSections.table('14.3', 'Human share by', true, [
        by('source', 'Source', 'source', report.by_source, '(direct)', 'Pageviews, by the site the visit came from. Sorted by not-human pageviews.'),
        by('page', 'Page', 'page', report.by_page, 'Unknown', 'Pageviews. Pages that draw form spam or scrapers show up first.'),
        by('country', 'Country', 'country', report.by_country, 'Unknown', 'Pageviews.'),
      ]),
      ReportSections.table('14.4', 'Where the rest comes from', true, [
        {
          key: 'crawlers',
          label: 'Crawlers',
          columns: [
            { head: 'CRAWLER', kind: 'label', width: 'minmax(0,1.2fr)' },
            { head: 'WHO', kind: 'txt', width: 'minmax(0,1.2fr)' },
            { head: 'PAGEVIEWS', kind: 'n', width: '100px' },
            { head: 'SHARE', kind: 'share', width: 'minmax(140px,1.4fr)' },
          ],
          rows: report.breakdown.crawlers.map((row) => ({
            key: row.name ?? '(other)',
            muted: row.name === null,
            cells: [row.name ?? 'Other crawlers', row.operator ?? 'unrecognised or smaller', row.pageviews, ReportSections.ratio(row.pageviews, crawlerTotal)],
          })),
          foot: 'Self-declared crawlers, by name. Bots that hide their name are under Why flagged.',
          empty: { label: '14b No crawlers', title: 'No crawlers in this period', text: 'No search engine or other self-declared crawler visited.' },
        },
        {
          key: 'reasons',
          label: 'Why flagged',
          columns: [
            { head: 'SIGNAL', kind: 'label', width: 'minmax(0,1fr)' },
            { head: 'MEANING', kind: 'txt', width: 'minmax(0,2fr)' },
            { head: 'PAGEVIEWS', kind: 'n', width: '100px' },
          ],
          rows: report.breakdown.signals.map((row) => {
            const look = SignalMeta.of(row.signal);
            return {
              key: row.signal,
              cells: [row.hard ? `${look.name} · always bot` : look.name, look.help || null, row.bot_pageviews + row.suspect_pageviews],
            };
          }),
          foot: 'Bot and suspect pageviews. One visit can fire several signals, so the rows add up to more than the total.',
          empty: clean,
        },
        {
          key: 'networks',
          label: 'Networks',
          columns: [
            { head: 'NETWORK', kind: 'label', width: 'minmax(0,1.6fr)' },
            { head: 'ASN', kind: 'txt', width: '100px' },
            { head: 'NOT HUMAN', kind: 'n', width: '100px' },
            { head: 'TYPE', kind: 'txt', width: '110px' },
          ],
          rows: report.breakdown.networks.map((row) => ({
            key: row.is_other ? '(other)' : `AS${row.asn ?? '?'}`,
            muted: row.is_other,
            cells: [
              row.is_other ? 'Other networks' : (row.as_organization ?? 'Unknown network'),
              row.asn === null || row.is_other ? null : `AS${row.asn}`,
              row.bot_pageviews + row.suspect_pageviews,
              row.datacenter ? 'Data center' : null,
            ],
          })),
          foot: 'Who runs the network the bot and suspect visits came from, as Cloudflare sees it.',
          empty: clean,
        },
      ]),
    ];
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
    const columns: ReportColumn[] = [
      { head, kind: 'label', width: 'minmax(0,1.4fr)' },
      { head: 'VISITORS', kind: 'n', width: '90px', fewVisits: true },
    ];
    if (totals) columns.push({ head: 'SHARE', kind: 'share', width: 'minmax(120px,1.4fr)' });
    columns.push({ head: 'HUMAN SHARE', kind: 'human', width: '150px' });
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
    return {
      key,
      label,
      columns: [
        { head, kind: 'label', width: 'minmax(0,1.4fr)' },
        { head: 'VISITORS', kind: 'n', width: '90px' },
        { head: 'SHARE', kind: 'share', width: 'minmax(120px,1.4fr)' },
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
    return value === null ? 'Unknown' : ReportLabels.value(dimension, value);
  }

  private static table(id: string, title: string, wide: boolean, views: ReportView | ReportView[]): ReportSection {
    return { kind: 'table', id, title, wide, views: Array.isArray(views) ? views : [views] };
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
