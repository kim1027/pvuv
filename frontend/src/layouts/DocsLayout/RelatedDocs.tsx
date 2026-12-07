import { Link } from '@tanstack/react-router';
import { Kicker } from '@/components/Card';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import type { DocsPath } from '@/core/docs/domain';

/**
 * 文末「Related」（设计稿 06，2026-12-07）：链两篇最相关的文档，每篇一张小卡（短名 + 一句话）。
 * 也是站内互链的一环：每篇新文档都至少从总览、导航与另一篇的「Related」链进来（构建检查查孤儿页）。
 *
 * @param current 当前页的地址
 */
const RelatedDocs = ({ current }: { current: DocsPath }) => (
  <section aria-labelledby="related-docs" className="flex flex-col gap-3">
    <span id="related-docs">
      <Kicker tone="muted">Related</Kicker>
    </span>
    <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
      {DocsCatalog.relatedTo(current).map((entry) => (
        <Link
          key={entry.path}
          to={entry.path}
          className="flex flex-col gap-1 rounded-[14px] border border-line bg-surface p-4 no-underline hover:border-brand"
        >
          <span className="font-display text-base font-bold text-ink">{entry.nav} →</span>
          <span className="text-[13px] leading-relaxed text-muted">{entry.blurb}</span>
        </Link>
      ))}
    </div>
  </section>
);

export default RelatedDocs;
