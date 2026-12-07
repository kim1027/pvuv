import { Link } from '@tanstack/react-router';
import { ContentsFrame, ContentsListStyle } from '@/components/ContentsList';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import type { DocsPath } from '@/core/docs/domain';

/**
 * 左侧「DOCS」导航（设计稿 06 / 06h，2026-12-07）：总览 + 五篇文章，本页高亮并标 `aria-current`。
 * 与「ON THIS PAGE」同一个目录原子，放在它上面：先选哪一篇，再在篇内跳。
 *
 * @param current 当前页的地址
 */
const DocsNav = ({ current }: { current: DocsPath }) => (
  <ContentsFrame title="Docs">
    {DocsCatalog.NAV.map((entry) => {
      const on = entry.path === current;
      return (
        <Link key={entry.path} to={entry.path} aria-current={on ? 'page' : undefined} className={ContentsListStyle.row(on)}>
          {entry.nav}
        </Link>
      );
    })}
  </ContentsFrame>
);

export default DocsNav;
