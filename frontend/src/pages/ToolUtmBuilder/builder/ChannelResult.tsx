import { observer } from 'mobx-react';
import { type IntlShape, useIntl } from 'react-intl';
import { Kicker } from '@/components/Card';
import { ChannelChip, ChannelRail } from '@/components/ChannelChip';
import { ToolUtmBuilderContent } from '@/pages/ToolUtmBuilder/content';
import { useStores } from '@/stores';
import type { ChannelState } from '@/stores/utm-builder/domain';

/** 各状态下胶囊里的渠道与旁边那句话（语言包 `tools.utm.result.*`、`tools.utm.reason.*`）。 */
class ChannelLine {
  /**
   * @returns 渠道（null 画「—」）与说明；接口失败 / 地址被拒时只有 `note`：契约说这时不显示渠道（不猜），整块换成一句说明
   */
  static of(state: ChannelState, intl: IntlShape): { channel: string | null; reason: string } | { note: string } {
    switch (state.kind) {
      case 'idle':
        return { channel: null, reason: intl.formatMessage({ id: 'tools.utm.result.idle' }) };
      case 'checking':
        return { channel: null, reason: intl.formatMessage({ id: 'tools.utm.result.checking' }) };
      case 'ready':
        return { channel: state.check.channel, reason: ChannelLine.reason(state.check.channel, intl) };
      case 'rejected':
        // 错误本身已在网址框下就地写了，这里只说渠道为什么空着
        return { note: intl.formatMessage({ id: 'tools.utm.result.rejected' }) };
      case 'failed':
        return { note: intl.formatMessage({ id: 'tools.utm.result.failed' }) };
    }
  }

  /** 后端将来多出的渠道没有这一句（`REASONS` 里没有），只显示胶囊。 */
  private static reason(channel: string, intl: IntlShape): string {
    const reason = ToolUtmBuilderContent.REASONS[channel];
    if (!reason) return '';
    return intl.formatMessage(reason);
  }
}

/**
 * 「IN UVMETER THIS LANDS IN」（设计稿 T1 右栏下半）：渠道胶囊 + 一句为什么 + 规则链（命中的亮起）+ 规则说明。
 * 渠道由后端按 core 的 `ChannelClassifier` 判（`UtmBuilderStore`）；没答上来时只说一句、不显示渠道。
 */
const ChannelResult = observer(() => {
  const { utmBuilder: store } = useStores();
  const intl = useIntl();
  const line = ChannelLine.of(store.channel, intl);

  return (
    <div className="flex flex-col gap-3 border-t border-line2 pt-4">
      <Kicker tone="muted">{intl.formatMessage({ id: 'tools.utm.result.kicker' })}</Kicker>
      {'note' in line ? (
        <p role="status" className="m-0 text-[13px] leading-normal text-muted">
          {line.note}
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3.5">
            <span aria-live="polite">
              <ChannelChip name={line.channel} size="l" />
            </span>
            <span className="min-w-0 flex-[1_1_220px] text-[13px] leading-normal text-body">{line.reason}</span>
          </div>
          <ChannelRail
            order={ToolUtmBuilderContent.CHANNEL_ORDER}
            current={line.channel}
            label={intl.formatMessage({ id: 'tools.utm.result.rail' })}
          />
        </>
      )}
      <span className="text-xs leading-normal text-muted">{intl.formatMessage({ id: 'tools.utm.result.rules' })}</span>
    </div>
  );
});

export default ChannelResult;
