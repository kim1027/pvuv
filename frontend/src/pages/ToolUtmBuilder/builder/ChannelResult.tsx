import { observer } from 'mobx-react';
import { Kicker } from '@/components/Card';
import { ChannelChip, ChannelRail } from '@/components/ChannelChip';
import { ToolUtmBuilderContent } from '@/pages/ToolUtmBuilder/content';
import { useStores } from '@/stores';
import type { ChannelState } from '@/stores/utm-builder/domain';

/** 各状态下胶囊里的渠道与旁边那句话。 */
class ChannelLine {
  /**
   * @returns 渠道（null 画「—」）与说明；接口失败 / 地址被拒时只有 `note`：契约说这时不显示渠道（不猜），整块换成一句说明
   */
  static of(state: ChannelState): { channel: string | null; reason: string } | { note: string } {
    switch (state.kind) {
      case 'idle':
        return { channel: null, reason: 'Fill in utm_source or utm_medium to see the channel.' };
      case 'checking':
        return { channel: null, reason: 'Checking the channel…' };
      case 'ready':
        return { channel: state.check.channel, reason: ToolUtmBuilderContent.REASONS[state.check.channel] ?? '' };
      case 'rejected':
        // 错误本身已在网址框下就地写了，这里只说渠道为什么空着
        return { note: 'Fix the page address to see the channel.' };
      case 'failed':
        return { note: 'Couldn’t check the channel just now. The link works as it is.' };
    }
  }
}

/**
 * 「IN UVMETER THIS LANDS IN」（设计稿 T1 右栏下半）：渠道胶囊 + 一句为什么 + 规则链（命中的亮起）+ 规则说明。
 * 渠道由后端按 core 的 `ChannelClassifier` 判（`UtmBuilderStore`）；没答上来时只说一句、不显示渠道。
 */
const ChannelResult = observer(() => {
  const { utmBuilder: store } = useStores();
  const line = ChannelLine.of(store.channel);

  return (
    <div className="flex flex-col gap-3 border-t border-line2 pt-4">
      <Kicker tone="muted">In Uvmeter this lands in</Kicker>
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
          <ChannelRail order={ToolUtmBuilderContent.CHANNEL_ORDER} current={line.channel} label="Channel rules, first match wins" />
        </>
      )}
      <span className="text-xs leading-normal text-muted">
        The rules the Sources report uses, first match wins. They read the tags and the address; a link without tags is decided by the site it
        was clicked on.
      </span>
    </div>
  );
});

export default ChannelResult;
