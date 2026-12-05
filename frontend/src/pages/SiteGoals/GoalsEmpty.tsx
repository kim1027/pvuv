import { Link } from '@tanstack/react-router';
import type React from 'react';
import { Button } from '@/components/Button';
import { Card, Kicker } from '@/components/Card';
import { CodeSnippet } from '@/components/CodeSnippet';
import { NumberFormat } from '@/core/format/number-format';
import { TrackSnippet } from '@/core/site/config';
import { DocsContent } from '@/pages/Docs/content';
import type { SeenEvent } from '@/repositories/goals/schema';

/**
 * 15a 还没有目标：两条路（数一个页面 / 发一个事件）+ 站点这段时间已经发过的事件（点一下就做成目标）。
 * 「Goals & events」链到安装指南新增的那一节（06，与本页同版上线）。
 */
export const GoalsEmpty: React.FC<{
  days: number;
  seen: SeenEvent[];
  onNewPage: () => void;
  onMakeEvent: (name: string) => void;
}> = ({ days, seen, onNewPage, onMakeEvent }) => (
  <Card as="section" data-screen-label="15a No goals yet" className="flex flex-col gap-5 p-7">
    <div className="flex max-w-[720px] flex-col gap-2">
      <Kicker>No goals yet</Kicker>
      <h2 className="m-0 font-display text-xl font-bold text-ink">Decide what counts as a conversion</h2>
      <p className="m-0 text-sm leading-relaxed">
        A goal is a page people reach or an event your site sends. Goals count your whole history, so if those visits are already here
        you’ll see numbers straight away. Only human visits count; bot conversions are listed apart.
      </p>
    </div>
    <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4">
      <div className="flex flex-col gap-2.5 rounded-[14px] border border-line2 p-[18px]">
        <h3 className="m-0 font-display text-[15px] font-bold text-ink">Count a page</h3>
        <p className="m-0 text-[13px] leading-relaxed">
          Like <span className="font-mono text-xs">/thank-you</span> or <span className="font-mono text-xs">/checkout/done</span>. Works
          with the script you already have, nothing to change on your site.
        </p>
        <Button kind="ghost" className="self-start" onClick={onNewPage}>
          Add a page goal
        </Button>
      </div>
      <div className="flex flex-col gap-2.5 rounded-[14px] border border-line2 p-[18px]">
        <h3 className="m-0 font-display text-[15px] font-bold text-ink">Send an event</h3>
        <p className="m-0 text-[13px] leading-relaxed">
          For things that aren’t a page: a signup, a download, a purchase. Add <span className="font-mono text-xs">revenue</span> to see
          money.
        </p>
        <CodeSnippet code={GoalsEmptyCopy.SNIPPET} showCopy={false} />
        <Link to="/docs/install-analytics-script" hash={GoalsEmptyCopy.DOCS_HASH} className="self-start text-[13px] font-semibold">
          Goals &amp; events in the install guide →
        </Link>
      </div>
    </div>
    {seen.length ? (
      <div className="flex flex-col gap-2">
        <span className="font-mono text-[10px] tracking-[0.08em] text-muted">EVENTS YOUR SITE ALREADY SENDS · LAST {days} DAYS</span>
        {seen.map((event) => (
          <div key={event.name} className="flex items-center justify-between gap-3 border-b border-line2 py-2 text-[13px]">
            <span className="font-mono text-ink">{event.name}</span>
            <span className="inline-flex items-center gap-3.5">
              <span className="font-mono text-body">{NumberFormat.int(event.count)}</span>
              <button
                type="button"
                onClick={() => onMakeEvent(event.name)}
                className="cursor-pointer appearance-none border-0 bg-transparent p-0 text-[13px] font-semibold text-brand-text hover:text-brand-text-h"
              >
                Make it a goal
              </button>
            </span>
          </div>
        ))}
      </div>
    ) : null}
  </Card>
);

/** 15a 里写死的两样：示例代码（`TrackSnippet`，与安装指南同一种写法）、安装指南那一节的锚点（`DocsContent.GOALS_ID`）。 */
class GoalsEmptyCopy {
  static readonly SNIPPET = `${TrackSnippet.event('signup')}\n${TrackSnippet.revenue()}`;
  static readonly DOCS_HASH = DocsContent.GOALS_ID;
}
