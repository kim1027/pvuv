import { AppLocale } from '@/core/locale';
import type { ContentLanguage } from '@/core/locale/domain';
import { PageLanguage } from '@/core/locale/page-language';
import { SiteConfig } from '@/core/site/config';
import { SiteDomain } from '@/core/site/domain';
import { SiteUrl } from '@/core/site/site-url';
import { HomeSeo } from '@/pages/Home/seo';
import type { CapturedPage } from './domain';

/**
 * `llms.txt` 与 `llms-full.txt`（llmstxt.org 的提案，GEO），照 museify 的 `LlmsTxt`，去掉它的价格与目录那几节（本站还没有）。
 *
 * - `llms.txt`：H1 站名 + 引用块一句话（取首页的 meta description，与页面同一份）+ 几条要点 + 每个公开页的 `.md` 链接与简介；
 * - `llms-full.txt`：同一个开头，后面是每页 Markdown 全文，各页之间 `---` 隔开，每页标出正式地址。
 *
 * 要点只写页面上已经说过的事实，诚实规则同首页（`HomeContent` 的文件头）：不承诺、不点名竞品、还没做的标出来。
 */
export class LlmsTxt {
  /**
   * 每条都是公开页上已经写着的话（首页，或某篇文档的首段）；改那些说法时这里一起改。
   * 2026-12-07：删掉 v1 留下的「Self-hosted…」一条（2026-12-03 已定不做自托管，`docs/product.md`；首页早改了，这里漏了四天还在线上），
   * 换成首页常见问题里的数据去向；补上已上线的转化分析（目标与收入、漏斗、留存，各文档首段的说法），原来的要点只讲了机器人与 AdSense。
   * 作废说法由 `SnapshotCheck.retracted` 机械拦截。
   * 同日去掉两条 AdSense（广告防护还没做；用户「AdSense 先不提，等我们把功能上了」，公开页与控制台都不提，`docs/product.md`）。
   */
  private static readonly FACTS: readonly string[] = [
    'Scores every visit as clean, suspect, bot or crawler; all numbers count clean pageviews only, and excluded traffic is shown separately.',
    'Custom conversion analysis on the same human-only numbers: turn any event or page into a goal with optional revenue, line up two to eight steps as a funnel to see where visitors drop off, and follow signed-in users in weekly retention cohorts.',
    'Visits are collected on Cloudflare’s network and stored in Uvmeter’s database. IP addresses are hashed at the edge and never stored, and raw visits are deleted after 24 months.',
    'Installs with one script tag.',
  ];

  /**
   * 译本那一组的小标题（2026-12-07 i18n 第 2 期，照 meme 的 `llms.txt`「按语言分组」）：自己的文字 + 英文名，读英文的模型也知道这组是什么。
   * 英文那一组仍叫「Pages」、一行不改（英文产物零差异）。
   */
  private static readonly GROUP_TITLES: Readonly<Partial<Record<ContentLanguage, string>>> = { zh: '简体中文 (Simplified Chinese)' };

  static render(pages: readonly CapturedPage[]): string {
    const groups = PageLanguage.published()
      .filter((language) => language !== PageLanguage.DEFAULT)
      .flatMap((language) => {
        const inLanguage = pages.filter((page) => PageLanguage.ofPath(page.path) === language);
        if (inLanguage.length === 0) return [];
        return [`## ${LlmsTxt.GROUP_TITLES[language] ?? language}`, '', ...inLanguage.map((page) => LlmsTxt.link(page)), ''];
      });
    return [
      ...LlmsTxt.head(),
      '## Pages',
      '',
      ...pages.filter((page) => PageLanguage.ofPath(page.path) === PageLanguage.DEFAULT).map((page) => LlmsTxt.link(page)),
      '',
      ...groups,
      '## Optional',
      '',
      `- [Full text of every page](${SiteUrl.absolute(SiteDomain.LLMS_FULL_PATH)}): all public pages above as one Markdown file`,
      '',
    ].join('\n');
  }

  static renderFull(pages: readonly CapturedPage[]): string {
    const sections = pages.map((page) => `Source: ${SiteUrl.canonical(page.path)}\n\n${page.markdown}`);
    return `${LlmsTxt.head().join('\n')}\n${sections.map((section) => `---\n\n${section}\n`).join('\n')}`;
  }

  /** 两份文件共用的开头：站名、一句话（首页的 meta description，取英文首页的语言）、要点。 */
  private static head(): string[] {
    const description = HomeSeo.description(AppLocale.forPage(HomeSeo.PATH));
    return [`# ${SiteConfig.NAME}`, '', `> ${description}`, '', ...LlmsTxt.FACTS.map((fact) => `- ${fact}`), ''];
  }

  /** 一页一行：链接到它的 `.md`，后面是 meta description。 */
  private static link(page: CapturedPage): string {
    return `- [${LlmsTxt.label(page)}](${SiteUrl.markdown(page.path)}): ${page.description.trim()}`;
  }

  /** 链接文字：`<title>` 去掉「— 站名」的尾巴。 */
  private static label(page: CapturedPage): string {
    return page.title.replace(new RegExp(`\\s*[—|-]\\s*${SiteConfig.NAME}$`), '').trim() || SiteConfig.NAME;
  }
}
