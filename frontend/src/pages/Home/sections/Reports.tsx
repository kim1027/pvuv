import type React from 'react';
import { useIntl } from 'react-intl';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { Link } from '@/core/router';
import PointsBand from '@/pages/Home/sections/PointsBand';

/**
 * 每张报表一句：加粗的名字 + 后半句（「Several domains」那条是一句话里加粗开头）。语言包里写成一整句、名字用 `<b>` 包住
 * （渲染成 `<strong class="text-ink">`，与抽语言包之前一样），不拆成两段：译文的语序与英文不同。
 * 事实取自 11–14 与 W4 的实现，与文档「Traffic sources & quality」同一说法。
 */
class ReportPoints {
  static readonly KEYS: readonly string[] = ['pages', 'sources', 'audience', 'quality', 'live', 'domains'];
}

/**
 * 「What reports do I get?」（设计稿 01 Home #reports，2026-12-07 改版；原来的「Analytics」一节）：报表清单，链去来源报表文档。
 * 原来清单里的「IP 不存」「保留 24 个月」两条搬去了下面的 #privacy 一节。
 */
const Reports = () => {
  const intl = useIntl();
  return (
    <PointsBand
      id="reports"
      kicker={intl.formatMessage({ id: 'home.reports.kicker' })}
      title={intl.formatMessage({ id: 'home.reports.title' })}
      intro={
        <>
          <p className="m-0 text-base leading-relaxed">{intl.formatMessage({ id: 'home.reports.intro' })}</p>
          <p className="m-0 text-sm leading-relaxed text-muted">
            {intl.formatMessage(
              { id: 'home.reports.docsLink' },
              { link: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.TRAFFIC.path}>{chunks}</Link> },
            )}
          </p>
        </>
      }
      points={ReportPoints.KEYS.map((key) => ({ key, content: intl.formatMessage({ id: `home.reports.point.${key}` }) }))}
    />
  );
};

export default Reports;
