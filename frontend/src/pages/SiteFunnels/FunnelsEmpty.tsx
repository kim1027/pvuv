import type React from 'react';
import { FormattedMessage } from 'react-intl';
import { Button } from '@/components/Button';
import { Card, Kicker } from '@/components/Card';
import type { FunnelStarter } from '@/repositories/funnels/schema';

/**
 * 16a 还没有漏斗：说漏斗是什么，给一个从站点热门页面与第一个目标拼出来的起步漏斗（一键加），或自己建。
 * 站点数据还拼不出两步时（`starter` 为空）只留「Build your own」。起步漏斗加失败的原因挂在按钮下面。
 * 按钮的字（「Add this funnel」…）文档截图脚本 `scripts/docs-shots/` 也按它找，改语言包要同步那边。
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
      <Kicker>
        <FormattedMessage id="funnels.empty.kicker" />
      </Kicker>
      <h2 className="m-0 font-display text-xl font-bold text-ink">
        <FormattedMessage id="funnels.empty.title" />
      </h2>
      <p className="m-0 text-sm leading-relaxed">
        <FormattedMessage id="funnels.empty.lead" />
      </p>
    </div>
    {starter ? (
      <div className="flex flex-col gap-3 rounded-[14px] border border-line2 p-[18px]">
        <Kicker tone="muted">
          {starter.goal_name ? (
            <FormattedMessage id="funnels.empty.starter.goal" values={{ goal: starter.goal_name }} />
          ) : (
            <FormattedMessage id="funnels.empty.starter" />
          )}
        </Kicker>
        <ol aria-label={starter.name} className="m-0 flex list-none flex-wrap items-center gap-2 p-0 text-[13px]">
          {starter.steps.map((step, i) => (
            <li key={`${step.kind}:${step.pattern}`} className="inline-flex items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-input border border-field px-2.5 py-1.5">
                <span className="font-mono text-[9.5px] tracking-[0.08em] text-muted">
                  <FormattedMessage id={step.kind === 'page' ? 'funnels.kind.page' : 'funnels.kind.event'} />
                </span>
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
            <FormattedMessage id={adding ? 'funnels.empty.adding' : 'funnels.empty.addStarter'} />
          </Button>
          <Button kind="ghost" onClick={onBuild} disabled={adding}>
            <FormattedMessage id="funnels.empty.buildOwn" />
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
        <FormattedMessage id="funnels.empty.build" />
      </Button>
    )}
  </Card>
);
