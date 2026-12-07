import type React from 'react';
import { FormattedMessage } from 'react-intl';
import { Link } from '@/core/router';
import { Button } from '@/components/Button';
import { Card, Kicker } from '@/components/Card';
import { CodeSnippet } from '@/components/CodeSnippet';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { NumberFormat } from '@/core/format/number-format';
import { TrackSnippet } from '@/core/site/config';
import type { SeenEvent } from '@/repositories/goals/schema';

/**
 * 15a 还没有目标：两条路（数一个页面 / 发一个事件）+ 站点这段时间已经发过的事件（点一下就做成目标）。
 * 「Goals & events」链到安装指南新增的那一节（06，与本页同版上线）。文案在语言包 `goals.empty.*`。
 */
export const GoalsEmpty: React.FC<{
  days: number;
  seen: SeenEvent[];
  onNewPage: () => void;
  onMakeEvent: (name: string) => void;
}> = ({ days, seen, onNewPage, onMakeEvent }) => (
  <Card as="section" data-screen-label="15a No goals yet" className="flex flex-col gap-5 p-7">
    <div className="flex max-w-[720px] flex-col gap-2">
      <Kicker>
        <FormattedMessage id="goals.empty.kicker" />
      </Kicker>
      <h2 className="m-0 font-display text-xl font-bold text-ink">
        <FormattedMessage id="goals.empty.title" />
      </h2>
      <p className="m-0 text-sm leading-relaxed">
        <FormattedMessage id="goals.empty.lead" />
      </p>
    </div>
    <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4">
      <div className="flex flex-col gap-2.5 rounded-[14px] border border-line2 p-[18px]">
        <h3 className="m-0 font-display text-[15px] font-bold text-ink">
          <FormattedMessage id="goals.empty.page.title" />
        </h3>
        <p className="m-0 text-[13px] leading-relaxed">
          <FormattedMessage
            id="goals.empty.page.body"
            values={{
              first: <span className="font-mono text-xs">{GoalsEmptyCopy.PAGE_EXAMPLES[0]}</span>,
              second: <span className="font-mono text-xs">{GoalsEmptyCopy.PAGE_EXAMPLES[1]}</span>,
            }}
          />
        </p>
        <Button kind="ghost" className="self-start" onClick={onNewPage}>
          <FormattedMessage id="goals.empty.page.button" />
        </Button>
      </div>
      <div className="flex flex-col gap-2.5 rounded-[14px] border border-line2 p-[18px]">
        <h3 className="m-0 font-display text-[15px] font-bold text-ink">
          <FormattedMessage id="goals.empty.event.title" />
        </h3>
        <p className="m-0 text-[13px] leading-relaxed">
          <FormattedMessage
            id="goals.empty.event.body"
            values={{ revenue: <span className="font-mono text-xs">{GoalsEmptyCopy.REVENUE_PROP}</span> }}
          />
        </p>
        <CodeSnippet code={GoalsEmptyCopy.SNIPPET} showCopy={false} />
        <Link to={DocsCatalog.GOALS.path} className="self-start text-[13px] font-semibold">
          <FormattedMessage id="goals.empty.event.docs" />
        </Link>
      </div>
    </div>
    {seen.length ? (
      <div className="flex flex-col gap-2">
        <span className="font-mono text-[10px] tracking-[0.08em] text-muted">
          <FormattedMessage id="goals.empty.seen" values={{ days }} />
        </span>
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
                <FormattedMessage id="goals.makeIt" />
              </button>
            </span>
          </div>
        ))}
      </div>
    ) : null}
  </Card>
);

/**
 * 15a 里写死的示例代码（`TrackSnippet`，与文档同一种写法）与句中的路径 / 属性名（不译，作为参数传进文案）。
 * 文档链接 2026-12-07 起指向「Goals & revenue」文档页（`DocsCatalog.GOALS`；原来是安装指南的 #goals-and-events 一节，那一节搬走了）。
 */
class GoalsEmptyCopy {
  static readonly SNIPPET = `${TrackSnippet.event('signup')}\n${TrackSnippet.revenue()}`;
  static readonly PAGE_EXAMPLES = ['/thank-you', '/checkout/done'] as const;
  static readonly REVENUE_PROP = 'revenue';
}
