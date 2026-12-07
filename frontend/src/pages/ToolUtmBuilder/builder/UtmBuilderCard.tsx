import { observer } from 'mobx-react';
import { Button } from '@/components/Button';
import { ResultBox } from '@/components/ResultBox';
import { LlmsMarkup } from '@/core/prerender/domain';
import type { UtmLink } from '@/core/tools/utm-link';
import ChannelResult from '@/pages/ToolUtmBuilder/builder/ChannelResult';
import UtmFieldsForm from '@/pages/ToolUtmBuilder/builder/UtmFieldsForm';
import { useStores } from '@/stores';

/** 结果框还不能出链接时说还差什么（设计稿 `waitText`）。 */
class LinkWait {
  static of(link: UtmLink): string {
    if (link.address === 'invalid') return 'Fix the page address to get your link.';
    if (link.address === 'empty') return 'Your link appears here once the page address and the three required tags are filled in.';
    return `Add ${link.missing.join(', ')} to finish the link.`;
  }
}

/**
 * UTM 生成器（设计稿 T1 `UtmBuilderCard`，KitV2 09 的原子拼成）：左栏填参数，右栏是拼好的链接 + 复制，下面是这条链接在 Uvmeter 里归到哪个渠道。
 * 状态：空 · 填好 · 网址不合法（T1a）· medium 不认识（T1b）—— 都由 `UtmBuilderStore` 的值推出来。
 *
 * 整块 `LlmsMarkup.SKIP`：输入框读成 Markdown 是噪音，`.md` 里靠首段的文字说清这个工具做什么（设计稿文件头）。
 * 与设计稿的出入：设计稿写「Nothing you type leaves your browser.」（它设想把 core 编成 wasm 在页面里跑）；2026-12-07 的接口契约改为调源站
 * `GET /api/tools/channel`（不落库），所以改成「Nothing you type is saved.」，不说不出浏览器。
 */
const UtmBuilderCard = observer(() => {
  const { utmBuilder: store } = useStores();
  const link = store.link;

  return (
    <section
      aria-label="UTM builder"
      {...LlmsMarkup.SKIP}
      className="flex flex-wrap items-start gap-7 rounded-card border border-line bg-surface p-6 shadow-[6px_6px_0_var(--uv-brand)] max-sm:p-4"
    >
      <UtmFieldsForm />
      <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
        <ResultBox label="Your link" value={link.href} waiting={LinkWait.of(link)} copyLabel="Copy link" copiedMessage="Link copied">
          <Button kind="ghost" size="l" onClick={store.clear}>
            Clear
          </Button>
          <span className="text-xs text-muted">Free, no sign-up. Nothing you type is saved.</span>
        </ResultBox>
        <ChannelResult />
      </div>
    </section>
  );
});

export default UtmBuilderCard;
