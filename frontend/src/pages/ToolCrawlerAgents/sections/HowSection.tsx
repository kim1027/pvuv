import { useIntl } from 'react-intl';
import { Kicker } from '@/components/Card';
import { SiteConfig } from '@/core/site/config';
import { CrawlerCheck } from '@/core/tools/crawler-check';
import ToolHeading from '@/layouts/ToolLayout/ToolHeading';

/**
 * 「How does Uvmeter decide a user agent is a crawler?」（设计稿 T4 `#how`）：左边两段说明，右边列出判定关键词。
 * 关键词来自 core 的 `CrawlerMatcher`（经 wasm 快照 `CrawlerCheck.NEEDLES`），个数也从它数，不手抄。
 * 关键词框的描边用爬虫判定色：这几个词就是「判为 Crawler」的依据（KitV2 10）。字在语言包 `tools.crawlers.how.*`。
 */
const HowSection = () => {
  const intl = useIntl();
  const brand = { brand: SiteConfig.NAME };
  return (
    <section id="how" className="flex flex-wrap items-start gap-x-10 gap-y-6">
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3 [&>p]:m-0 [&>p]:text-[15px] [&>p]:leading-[1.7]">
        <ToolHeading>{intl.formatMessage({ id: 'tools.crawlers.how.title' }, brand)}</ToolHeading>
        <p>{intl.formatMessage({ id: 'tools.crawlers.how.text' }, { count: CrawlerCheck.NEEDLES.length })}</p>
        <p>{intl.formatMessage({ id: 'tools.crawlers.how.apart' })}</p>
      </div>
      <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-3 rounded-[14px] border border-line bg-surface p-5">
        <Kicker tone="muted">{intl.formatMessage({ id: 'tools.crawlers.how.kicker' })}</Kicker>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {CrawlerCheck.NEEDLES.map((needle) => (
            <li key={needle}>
              {/* 全站行内代码的样式在 base 层（`tailwind.css`），这里的工具类排在它后面，直接盖得住 */}
              <code className="border border-verdict-crawler px-2.5 py-1 text-[13px]">{needle}</code>
            </li>
          ))}
        </ul>
        <p className="m-0 text-[13px] leading-relaxed text-muted">{intl.formatMessage({ id: 'tools.crawlers.how.name' }, brand)}</p>
      </div>
    </section>
  );
};

export default HowSection;
