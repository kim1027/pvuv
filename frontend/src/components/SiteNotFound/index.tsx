import { Link } from '@tanstack/react-router';
import type React from 'react';
import { Card } from '@/components/Card';

/**
 * 站点下的页面打开了一个不存在 / 不属于自己的站点（后端统一 404）：一句话 + 回列表。
 * 04、05、11–14 共用（原先在 04 与 05 各写一份）。
 */
export const SiteNotFound: React.FC = () => (
  <main className="px-8 py-7">
    <Card className="flex max-w-[480px] flex-col gap-3 p-7">
      <h1 className="m-0 font-display text-xl font-bold text-ink">Site not found</h1>
      <p className="m-0 text-sm text-muted">It may have been deleted, or it belongs to another account.</p>
      <Link to="/sites">← All sites</Link>
    </Card>
  </main>
);
