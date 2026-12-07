import type { IntlShape } from 'react-intl';
import { SiteConfig } from '@/core/site/config';
import type { FaqItem } from '@/core/site/structured-data';

/**
 * 首页的文案数据（设计稿 01 Home）。只放「同一份内容被两处用到」的部分：
 * FAQ 同时画在页面上、写进 FAQPage 结构化数据，必须是同一份，否则搜索引擎看到的问答与页面不一致。
 * 计费问答不在这里：它们只在定价页（`PricingContent.faq`），两组不重叠。
 * 问答的字在语言包 `home.faq.*`（2026-12-07 i18n 第 1 期）：页面传 `useIntl()`，`head()` 传 `AppLocale.forPage('/')`，两处同一份。
 *
 * 诚实规则（设计稿保留的）：不写 guaranteed、不点名竞品、不说 cookieless、不写自托管。
 *
 * 2026-12-07 改版（用户「AdSense 先不提，等我们把功能上了」，设计稿 01 同日）：去掉 AdSense 的两问与「What counts as invalid traffic?」，
 * 换成统计 + 转化的三问（会不会算进机器人、转化率怎么算、单页应用）；口径与文档「Goals & revenue」「Install guide」一致。
 * 「Will ad blockers stop it?」的答案**仍偏离设计稿**：设计稿写「可以经自己域名的小代理转发」，但安装指南（06 #domain）写明代理会让
 * 网络层检测失效、暂不推荐（SOON）。两页不能互相矛盾，以指南的诚实说法为准（2026-12-03 起就是这样）。
 */
export class HomeContent {
  /** 各问答：语言包 key 的中段、答案里要变成站内链接的那几个字（`link`，语言包 `.link`）与去向。 */
  private static readonly ITEMS: ReadonlyArray<{ key: string; to?: NonNullable<FaqItem['link']>['to'] }> = [
    { key: 'bots' },
    { key: 'rate' },
    { key: 'spa', to: '/docs/install-analytics-script' },
    { key: 'data', to: '/privacy' },
    { key: 'blockers', to: '/docs/install-analytics-script' },
  ];

  /**
   * @param intl 这一页的 react-intl 实例
   * @returns 首页 FAQ（页面与 FAQPage 结构化数据共用）
   */
  static faq(intl: IntlShape): FaqItem[] {
    const values = { brand: SiteConfig.NAME };
    return HomeContent.ITEMS.map(({ key, to }) => ({
      question: intl.formatMessage({ id: `home.faq.${key}.question` }, values),
      answer: intl.formatMessage({ id: `home.faq.${key}.answer` }, values),
      ...(to ? { link: { text: intl.formatMessage({ id: `home.faq.${key}.link` }), to } } : {}),
    }));
  }
}
