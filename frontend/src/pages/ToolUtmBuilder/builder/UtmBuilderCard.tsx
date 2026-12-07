import { observer } from 'mobx-react';
import { type IntlShape, useIntl } from 'react-intl';
import { Button } from '@/components/Button';
import { ResultBox } from '@/components/ResultBox';
import { LlmsMarkup } from '@/core/prerender/domain';
import type { UtmLink } from '@/core/tools/utm-link';
import ChannelResult from '@/pages/ToolUtmBuilder/builder/ChannelResult';
import UtmFieldsForm from '@/pages/ToolUtmBuilder/builder/UtmFieldsForm';
import { useStores } from '@/stores';

/** 结果框还不能出链接时说还差什么（设计稿 `waitText`，语言包 `tools.utm.wait.*`）。 */
class LinkWait {
  static of(link: UtmLink, intl: IntlShape): string {
    if (link.address === 'invalid') return intl.formatMessage({ id: 'tools.utm.wait.invalid' });
    if (link.address === 'empty') return intl.formatMessage({ id: 'tools.utm.wait.empty' });
    // 参数名是要进链接的代码值，不译；照原样用「, 」连（不用 `formatList`：英文会多出「and」，与设计稿不一致）
    return intl.formatMessage({ id: 'tools.utm.wait.missing' }, { missing: link.missing.join(', ') });
  }
}

/**
 * UTM 生成器（设计稿 T1 `UtmBuilderCard`，KitV2 09 的原子拼成）：左栏填参数，右栏是拼好的链接 + 复制，下面是这条链接在 Uvmeter 里归到哪个渠道。
 * 状态：空 · 填好 · 网址不合法（T1a）· medium 不认识（T1b）—— 都由 `UtmBuilderStore` 的值推出来。
 *
 * 整块 `LlmsMarkup.SKIP`：输入框读成 Markdown 是噪音，`.md` 里靠首段的文字说清这个工具做什么（设计稿文件头）。
 * 与设计稿的出入（「Nothing you type is saved.」）见语言包 `tools.utm.builder.note` 上方的注释。
 */
const UtmBuilderCard = observer(() => {
  const { utmBuilder: store } = useStores();
  const intl = useIntl();
  const link = store.link;

  return (
    <section
      aria-label={intl.formatMessage({ id: 'tools.utm.builder.label' })}
      {...LlmsMarkup.SKIP}
      className="flex flex-wrap items-start gap-7 rounded-card border border-line bg-surface p-6 shadow-[6px_6px_0_var(--uv-brand)] max-sm:p-4"
    >
      <UtmFieldsForm />
      <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
        <ResultBox
          label={intl.formatMessage({ id: 'tools.utm.builder.result' })}
          value={link.href}
          waiting={LinkWait.of(link, intl)}
          copyLabel={intl.formatMessage({ id: 'tools.utm.builder.copy' })}
          copiedMessage={intl.formatMessage({ id: 'tools.utm.builder.copied' })}
        >
          <Button kind="ghost" size="l" onClick={store.clear}>
            {intl.formatMessage({ id: 'tools.utm.builder.clear' })}
          </Button>
          <span className="text-xs text-muted">{intl.formatMessage({ id: 'tools.utm.builder.note' })}</span>
        </ResultBox>
        <ChannelResult />
      </div>
    </section>
  );
});

export default UtmBuilderCard;
