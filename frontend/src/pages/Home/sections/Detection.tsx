import type React from 'react';
import { FormattedMessage, type MessageDescriptor, useIntl } from 'react-intl';
import { Card } from '@/components/Card';
import { Tag } from '@/components/Tag';
import { Link } from '@/core/router';
import { SiteConfig } from '@/core/site/config';
import { ToolCatalog } from '@/core/tools/tool-catalog';
import SectionHeading from '@/pages/Home/sections/SectionHeading';

/** 三层识别。第三层（跨访问的每日分析）还没做，标 SOON。文案在语言包 `home.detection.*`。 */
class DetectionLayers {
  static readonly LAYERS: ReadonlyArray<{ key: string; title: MessageDescriptor; text: MessageDescriptor; soon?: boolean }> = [
    { key: 'browser', title: { id: 'home.detection.browser.title' }, text: { id: 'home.detection.browser.text' } },
    { key: 'edge', title: { id: 'home.detection.edge.title' }, text: { id: 'home.detection.edge.text' } },
    { key: 'visits', title: { id: 'home.detection.visits.title' }, text: { id: 'home.detection.visits.text' }, soon: true },
  ];
}

/** 三层识别；卡下一行 muted 小字链到爬虫 UA 工具页（设计稿 01 link slot → T4，2026-12-07）。 */
const Detection = () => {
  const intl = useIntl();
  return (
    <section id="detection" className="mx-auto flex max-w-[1200px] flex-col gap-8 px-6 py-16">
      {/* 2026-12-07 改版：H2 写成人会问的问题；次词 website analytics with bot detection 放在导语里（设计稿 01 文件头） */}
      <SectionHeading
        kicker={intl.formatMessage({ id: 'home.detection.kicker' })}
        title={intl.formatMessage({ id: 'home.detection.title' })}
        lead={intl.formatMessage({ id: 'home.detection.lead' }, { brand: SiteConfig.NAME })}
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
        {DetectionLayers.LAYERS.map((layer) => (
          <Card key={layer.key} className="flex flex-col gap-2.5 p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="m-0 font-display text-xl font-bold text-ink">{intl.formatMessage(layer.title)}</h3>
              {layer.soon ? <Tag>{intl.formatMessage({ id: 'home.soon' })}</Tag> : null}
            </div>
            <p className="m-0 text-sm leading-relaxed">{intl.formatMessage(layer.text)}</p>
          </Card>
        ))}
      </div>
      <p className="m-0 text-sm leading-relaxed text-muted">
        <FormattedMessage
          id="home.detection.crawlerLink"
          values={{
            brand: SiteConfig.NAME,
            link: (chunks: React.ReactNode[]) => <Link to={ToolCatalog.CRAWLER_AGENTS.path}>{chunks}</Link>,
          }}
        />
      </p>
    </section>
  );
};

export default Detection;
