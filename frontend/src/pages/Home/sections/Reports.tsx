import { Link } from '@tanstack/react-router';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import PointsBand from '@/pages/Home/sections/PointsBand';

/**
 * 每张报表一句：加粗的名字 + 后半句（`rest` 自带开头的破折号或空格，「Several domains」那条是一句话里加粗开头）。
 * 事实取自 11–14 与 W4 的实现，与文档「Traffic sources & quality」同一说法。
 */
class ReportPoints {
  static readonly POINTS: ReadonlyArray<{ name: string; rest: string }> = [
    { name: 'Pages', rest: ' — views, visitors and real time on page from the tab’s visibility' },
    { name: 'Sources', rest: ' — channels, referring sites, UTM campaigns and ad click ids' },
    { name: 'Audience', rest: ' — countries, devices, browsers and languages' },
    { name: 'Traffic quality', rest: ' — what was not counted, which crawlers, why, and from which networks' },
    { name: 'Last 30 minutes', rest: ' — who is on the site right now' },
    { name: 'Several domains', rest: ' and subdomains in one site' },
  ];
}

/**
 * 「What reports do I get?」（设计稿 01 Home #reports，2026-12-07 改版；原来的「Analytics」一节）：报表清单，链去来源报表文档。
 * 原来清单里的「IP 不存」「保留 24 个月」两条搬去了下面的 #privacy 一节。
 */
const Reports = () => (
  <PointsBand
    id="reports"
    kicker="Reports"
    title="What reports do I get?"
    intro={
      <>
        <p className="m-0 text-base leading-relaxed">
          The numbers you already rely on, counted for humans only. A filter set on one report stays on as you move to the next.
        </p>
        <p className="m-0 text-sm leading-relaxed text-muted">
          See how to read the <Link to={DocsCatalog.TRAFFIC.path}>traffic sources report</Link>.
        </p>
      </>
    }
    points={ReportPoints.POINTS.map((point) => ({
      key: point.name,
      content: (
        <>
          <strong className="text-ink">{point.name}</strong>
          {point.rest}
        </>
      ),
    }))}
  />
);

export default Reports;
