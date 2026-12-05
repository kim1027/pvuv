import type React from 'react';
import { Button } from '@/components/Button';
import { Card, Kicker } from '@/components/Card';
import type { FunnelStarter } from '@/repositories/funnels/schema';

/**
 * 16a 还没有漏斗：说漏斗是什么，给一个从站点热门页面与第一个目标拼出来的起步漏斗（一键加），或自己建。
 * 站点数据还拼不出两步时（`starter` 为空）只留「Build your own」。起步漏斗加失败的原因挂在按钮下面。
 */
export const FunnelsEmpty: React.FC<{
  starter: FunnelStarter | null;
  adding: boolean;
  error: string | null;
  onAddStarter: () => void;
  onBuild: () => void;
}> = ({ starter, adding, error, onAddStarter, onBuild }) => (
  <Card as="section" data-screen-label="16a No funnels yet" className="flex flex-col gap-[18px] p-7">
    <div className="flex max-w-[720px] flex-col gap-2">
      <Kicker>No funnels yet</Kicker>
      <h2 className="m-0 font-display text-xl font-bold text-ink">See where people drop out on the way to a goal</h2>
      <p className="m-0 text-sm leading-relaxed">
        A funnel is the path you expect: a few pages or events, in order. Uvmeter counts how many humans make each step, and works it out over
        your whole history, so the numbers are there as soon as you save.
      </p>
    </div>
    {starter ? (
      <div className="flex flex-col gap-3 rounded-[14px] border border-line2 p-[18px]">
        <Kicker tone="muted">
          {starter.goal_name ? `A starter, from your top pages and your goal “${starter.goal_name}”` : 'A starter, from your top pages'}
        </Kicker>
        <ol aria-label={starter.name} className="m-0 flex list-none flex-wrap items-center gap-2 p-0 text-[13px]">
          {starter.steps.map((step, i) => (
            <li key={`${step.kind}:${step.pattern}`} className="inline-flex items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-input border border-field px-2.5 py-1.5">
                <span className="font-mono text-[9.5px] tracking-[0.08em] text-muted">{step.kind === 'page' ? 'PAGE' : 'EVENT'}</span>
                <span className="font-mono text-ink">{step.pattern}</span>
              </span>
              {i < starter.steps.length - 1 ? (
                <span aria-hidden="true" className="text-muted">
                  →
                </span>
              ) : null}
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-2.5">
          <Button onClick={onAddStarter} busy={adding}>
            {adding ? 'Adding…' : 'Add this funnel'}
          </Button>
          <Button kind="ghost" onClick={onBuild} disabled={adding}>
            Build your own
          </Button>
        </div>
        {error ? (
          <span role="alert" className="text-xs text-red">
            {error}
          </span>
        ) : null}
      </div>
    ) : (
      <Button className="self-start" onClick={onBuild}>
        Build a funnel
      </Button>
    )}
  </Card>
);
