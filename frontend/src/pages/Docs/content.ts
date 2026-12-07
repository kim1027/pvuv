import type { MessageDescriptor } from 'react-intl';
import { EmbedSnippet, TrackSnippet } from '@/core/site/config';
import type { DocsTocItem } from '@/core/docs/domain';

/**
 * 安装指南的固定文案数据（设计稿 06）。每一条事实都取自 `packages/sdk/src`（config / identity / signals / tracker，2026-12-03），
 * SDK 改了这里要跟着改：`data-site` / `data-spa` / `data-exclude` / `data-api`、`uvmeter.track / identify / reset`、
 * 事件名 ≤ 64 字符、属性 ≤ 20 个且只留标量、`data-uv-honeypot`、一方 cookie `_hm_vid` 13 个月。
 * 2026-12-07「Goals & revenue」「Signed-in users」两节搬到各自的文档页（`pages/DocsGoals`、`pages/DocsUsers`），
 * 它们的锚点常量与示例代码一起走了；末尾选项表仍列全部 API（参考表就该全）。
 */
export class DocsContent {
  /** 访客看到的占位 ID（登录后换成所选站点的真 ID）。 */
  static readonly PLACEHOLDER_ID = 'YOUR_SITE_ID';

  /** 正文里的 `<head>`：作参数传进文案（写进消息会被 ICU 当成富文本标签），是代码不译。 */
  static readonly HEAD_TAG = '<head>';

  /** 左侧「ON THIS PAGE」：与各节的 id 一一对应（目录里的字在语言包 `docs.install.toc.*`）。 */
  static readonly TOC: readonly DocsTocItem[] = [
    { id: 'paste', label: { id: 'docs.install.toc.paste' } },
    { id: 'check', label: { id: 'docs.install.toc.check' } },
    { id: 'events', label: { id: 'docs.install.toc.events' } },
    { id: 'spa', label: { id: 'docs.install.toc.spa' } },
    { id: 'exclude', label: { id: 'docs.install.toc.exclude' } },
    { id: 'honeypot', label: { id: 'docs.install.toc.honeypot' } },
    { id: 'domain', label: { id: 'docs.install.toc.domain' } },
    { id: 'cookies', label: { id: 'docs.install.toc.cookies' } },
    { id: 'reference', label: { id: 'docs.install.toc.reference' } },
  ];

  /** #check 按顺序排查的五条（字面 key 写全，`locales:check` 才查得到拼错）。 */
  static readonly CHECKS: readonly MessageDescriptor[] = [
    { id: 'docs.install.check.tag' },
    { id: 'docs.install.check.domain' },
    { id: 'docs.install.check.blocker' },
    { id: 'docs.install.check.automated' },
    { id: 'docs.install.check.cap' },
  ];

  /** 末尾的选项表：第一列是代码（不译），说明在语言包 `docs.install.reference.*`。 */
  static readonly REFERENCE: ReadonlyArray<{ option: string; does: MessageDescriptor }> = [
    { option: 'data-site', does: { id: 'docs.install.reference.site' } },
    { option: 'data-spa="false"', does: { id: 'docs.install.reference.spa' } },
    { option: 'data-exclude', does: { id: 'docs.install.reference.exclude' } },
    { option: 'data-uv-honeypot', does: { id: 'docs.install.reference.honeypot' } },
    { option: 'uvmeter.track(name, props)', does: { id: 'docs.install.reference.track' } },
    { option: 'revenue, currency', does: { id: 'docs.install.reference.revenue' } },
    { option: 'uvmeter.identify(id)', does: { id: 'docs.install.reference.identify' } },
    { option: 'uvmeter.reset()', does: { id: 'docs.install.reference.reset' } },
  ];

  static readonly TRACK_CODE = TrackSnippet.withProps();
  static readonly EXCLUDE_CODE = 'data-exclude="/admin/*,/preview/*"';
  static readonly HONEYPOT_CODE =
    '<a href="/uv-trap" data-uv-honeypot rel="nofollow" tabindex="-1"\n   aria-hidden="true" style="position:absolute;left:-9999px"></a>';

  /**
   * 粘贴用的嵌入代码，折成两行好读（与控制台 `EmbedSnippet.forSite` 的一行版是同一个标签）。
   * @param siteId 站点 ID 或占位符
   */
  static embed(siteId: string): string {
    return `<script defer src="${EmbedSnippet.SRC}"\n        data-site="${siteId}"></script>`;
  }

  /**
   * 关掉 SPA 计数的写法。
   * @param siteId 站点 ID 或占位符
   */
  static embedNoSpa(siteId: string): string {
    return `<script defer src="${EmbedSnippet.SRC}" data-site="${siteId}"\n        data-spa="false"></script>`;
  }
}
