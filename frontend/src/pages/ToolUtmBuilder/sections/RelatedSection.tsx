import { type MessageDescriptor, useIntl } from 'react-intl';
import { Link } from '@/core/router';
import { Kicker } from '@/components/Card';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import type { DocsPath } from '@/core/docs/domain';

/**
 * 「Related」三张卡（设计稿 T1）：链出报表文档、安装指南、首页。卡上的字是设计稿的（锚文本带对方的主词：traffic sources report、
 * add the analytics script to your website、首页的 web analytics and conversion tracking），不用 `DocsCatalog` 的短名。
 * 不用文档的 `RelatedDocs`：那个按文档目录的相关表取、且只链文档，这里还要链首页。字在语言包 `tools.utm.related.*`。
 */
class RelatedLinks {
  static readonly CARDS: ReadonlyArray<{ to: DocsPath | '/'; title: MessageDescriptor; text: MessageDescriptor }> = [
    {
      to: DocsCatalog.TRAFFIC.path,
      title: { id: 'tools.utm.related.traffic.title' },
      text: { id: 'tools.utm.related.traffic.text' },
    },
    {
      to: DocsCatalog.INSTALL.path,
      title: { id: 'tools.utm.related.install.title' },
      text: { id: 'tools.utm.related.install.text' },
    },
    {
      to: '/',
      title: { id: 'tools.utm.related.home.title' },
      text: { id: 'tools.utm.related.home.text' },
    },
  ];
}

const RelatedSection = () => {
  const intl = useIntl();
  return (
    <section aria-labelledby="related" className="flex flex-col gap-3">
      <span id="related">
        <Kicker tone="muted">{intl.formatMessage({ id: 'tools.utm.related.kicker' })}</Kicker>
      </span>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3.5">
        {RelatedLinks.CARDS.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="flex flex-col gap-1.5 rounded-[14px] border border-line bg-surface p-4 no-underline hover:border-brand"
          >
            <span className="text-[15px] font-semibold text-ink">{intl.formatMessage(card.title)}</span>
            <span className="text-[13px] leading-normal text-muted">{intl.formatMessage(card.text)}</span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default RelatedSection;
