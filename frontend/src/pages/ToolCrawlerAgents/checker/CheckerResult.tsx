import { observer } from 'mobx-react';
import { useId } from 'react';
import { type IntlShape, useIntl } from 'react-intl';
import { Kicker } from '@/components/Card';
import { CopyButton } from '@/components/CopyButton';
import { CrawlerVerdict, MatchHighlight } from '@/components/CrawlerVerdict';
import { HintNote } from '@/components/HintNote';
import { SiteConfig } from '@/core/site/config';
import type { CrawlerCheckOutcome } from '@/core/tools/domain';
import { CrawlerReading } from '@/pages/ToolCrawlerAgents/checker/crawler-reading';
import { useStores } from '@/stores';
import type { CrawlerCheckStore } from '@/stores/crawler-check';

/** 还没有结果时虚线框里那句：空着 · wasm 下载失败 · 还在下载。 */
class WaitText {
  static of(store: CrawlerCheckStore, intl: IntlShape): string {
    if (store.blank) return intl.formatMessage({ id: 'tools.crawlers.result.waiting' }, { brand: SiteConfig.NAME });
    if (store.checker === 'failed') return intl.formatMessage({ id: 'tools.crawlers.result.failed' });
    return intl.formatMessage({ id: 'tools.crawlers.result.loading' });
  }
}

/** 一次判定读出来的样子：胶囊 + 那句 · 高亮的 User-Agent · 「IN UVMETER」几行（AI 类别多一条 T4a 提示）。 */
const ReadingView = ({ outcome, reading }: { outcome: CrawlerCheckOutcome; reading: CrawlerReading }) => {
  const intl = useIntl();
  const brand = { brand: SiteConfig.NAME };
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center gap-3">
        <CrawlerVerdict crawler={reading.crawler}>{reading.verdict}</CrawlerVerdict>
        <span className="min-w-0 flex-[1_1_200px] text-sm leading-normal">{reading.who}</span>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs text-muted">{reading.matchLabel}</span>
        <MatchHighlight text={outcome.user_agent} span={outcome.matched} />
      </div>
      <div className="flex flex-col gap-2 border-t border-line2 pt-3">
        <Kicker tone="muted">{intl.formatMessage({ id: 'tools.crawlers.in.kicker' }, brand)}</Kicker>
        {reading.lines.map((line) => (
          <p key={line} className="m-0 text-sm leading-relaxed text-body">
            {line}
          </p>
        ))}
        {reading.ai ? (
          <HintNote title={intl.formatMessage({ id: 'tools.crawlers.ai.title' })}>
            {intl.formatMessage({ id: 'tools.crawlers.ai.text' }, brand)}
          </HintNote>
        ) : null}
      </div>
    </div>
  );
};

/**
 * 检查器右栏（设计稿 T4 `CrawlerCheckCard`）：RESULT · 判定（或等待说明）· 「Copy result」+ 一句说明 · 只看文字、不验 IP 的说明。
 * 判定来自 core 的 wasm（`CrawlerCheckStore.outcome`），怎么说由 `CrawlerReading` 决定。
 * 输入空着时是虚线框 + 等待说明，「Copy result」变暗（`CopyButton`）；wasm 还在下载或下载失败时虚线框里说明（设计稿没有这两个状态）。
 */
const CheckerResult = observer(() => {
  const { crawlerCheck: store } = useStores();
  const intl = useIntl();
  const waitId = useId();
  const outcome = store.outcome;
  const reading = outcome ? new CrawlerReading(outcome, intl) : null;

  return (
    <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-3.5">
      <Kicker tone="muted">{intl.formatMessage({ id: 'tools.crawlers.result.kicker' })}</Kicker>
      {outcome && reading ? (
        <div aria-live="polite">
          <ReadingView outcome={outcome} reading={reading} />
        </div>
      ) : (
        <div
          id={waitId}
          className="flex min-h-[140px] items-center rounded-[12px] border border-dashed border-field p-4 text-[13px] leading-relaxed text-muted"
        >
          {WaitText.of(store, intl)}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2.5">
        <CopyButton
          value={reading?.copyText ?? null}
          label={intl.formatMessage({ id: 'tools.crawlers.result.copy' })}
          copiedMessage={intl.formatMessage({ id: 'tools.crawlers.result.copied' })}
          failedMessage={intl.formatMessage({ id: 'tools.common.copyFailed' })}
          describedBy={waitId}
        />
        <span className="text-xs text-muted">{intl.formatMessage({ id: 'tools.crawlers.result.note' })}</span>
      </div>
      <p className="m-0 border-t border-line2 pt-3 text-xs leading-normal text-muted">{intl.formatMessage({ id: 'tools.crawlers.result.ip' })}</p>
    </div>
  );
});

export default CheckerResult;
