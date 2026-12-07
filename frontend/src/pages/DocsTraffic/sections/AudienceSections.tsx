import DocSection from '@/layouts/DocsLayout/DocSection';
import DocsTable from '@/layouts/DocsLayout/DocsTable';
import { DocsTrafficContent } from '@/pages/DocsTraffic/content';

/**
 * 「Which pages do people enter and leave on?」（#pages，设计稿 11 Pages）：All pages 的列口径表 + 进入 / 退出 / 外链三张表。
 * 外链点击由 SDK 自动记（`outbound_click`：链到别的主机名的链接），所以写「no code」。
 */
export const PagesSection = () => (
  <DocSection id={DocsTrafficContent.PAGES_ID} title="Which pages do people enter and leave on?">
    <p>
      The <strong className="text-ink">Pages</strong> report answers it: <strong className="text-ink">Entry pages</strong> lists where visits
      start, with entries and bounce, and <strong className="text-ink">Exit pages</strong> where they end, with exits and exit rate. Above them,{' '}
      <strong className="text-ink">All pages</strong> shows every page with these columns:
    </p>
    <DocsTable head={['COLUMN', 'WHAT IT MEANS']} rows={DocsTrafficContent.PAGE_COLUMNS} />
    <p>
      <strong className="text-ink">Outbound links</strong> lists clicks on links to other sites, with clicks, visitors and the page most of
      them came from. These clicks are recorded without any code.
    </p>
  </DocSection>
);

/**
 * 「Where are your visitors and what do they use?」（#audience，设计稿 13 Audience）。
 * 位置来自 Cloudflare 边缘、不存 IP（隐私政策同一说法）；设备按屏宽分（< 768 手机、< 1024 平板），没有屏宽时退回 user agent；
 * 语言只取主子标签；屏宽分档与看板一致。
 */
export const AudienceSection = () => (
  <DocSection id={DocsTrafficContent.AUDIENCE_ID} title="Where are your visitors and what do they use?">
    <p>
      The <strong className="text-ink">Audience</strong> report shows it, counted in human visitors:
    </p>
    <ul>
      <li>
        <strong className="text-ink">Location</strong>, with Country, Region and City tabs and a human share per row. It comes from
        Cloudflare’s network as the visit passes through; the IP address is not stored.
      </li>
      <li>
        <strong className="text-ink">Devices</strong>: a phone when the screen is narrower than 768 px, a tablet when narrower than 1024 px,
        otherwise a desktop. Without a screen width, the user agent decides.
      </li>
      <li>
        <strong className="text-ink">Browser</strong> and <strong className="text-ink">System</strong>, by name, without versions.
      </li>
      <li>
        <strong className="text-ink">Languages</strong>: the browser’s main language, so en-US and en-GB both count as en.
      </li>
      <li>
        <strong className="text-ink">Screen widths</strong> in six bands: under 400, 400–767, 768–1023, 1024–1439, 1440–1919 and 1920 px or
        wider.
      </li>
    </ul>
  </DocSection>
);
