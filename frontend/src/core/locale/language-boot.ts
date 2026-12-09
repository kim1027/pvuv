import { LocaleTags } from '@/core/locale/locale-tags';
import { PageLanguage } from '@/core/locale/page-language';

/**
 * 英文公开页**按访客上次选的语言打开**（用户 2026-12-09：「上次已经选择了非英语的其他语言，下次进来时应该是默认我的习惯，
 * 不应该让用户再手动选择」）。
 *
 * 本机记过的语言（localStorage `uvmeter-locale`，`LocaleTags.STORAGE_KEY`）是已发布的非英文语言、这一页又有那种语言的版本时，
 * 首屏前就 `location.replace` 到那一页（`/pricing` → `/zh/pricing`），不留历史、不闪英文。会记下这个键的只有明确的选择：
 * 打开过那种语言的公开页（`LanguageLayout`）、页脚切过语言（`LanguageSwitch`）、控制台选过或账号上存着（`AppLocale.prepare` / `apply`）；
 * 按浏览器语言猜的结果不记（`AppLocale.prepare` 只切不存），所以这里**不看浏览器语言**。
 * 想看英文页的人点页脚的「English」就记成 `en`，之后不再跳。
 *
 * 与 i18n 系统设计 §1「不自动跳转」、meme（英文公开页固定英文）的出入：那条防的是按 IP / 浏览器语言猜——爬虫没有
 * 访客的选择，猜错会让它永远看不到另一种语言。这里只认访客自己存过的选择，爬虫每次都是空的 localStorage，看到的仍是
 * 按地址定的那一页，收录不受影响；同一个地址对爬虫也永远是同一种语言。
 */
export class LanguageBoot {
  /**
   * `<head>` 里的内联启动脚本（根路由在主题启动脚本之前挂上，尽早开始跳转）。
   *
   * 跟 `ThemeDocument.bootScript` 一样要在应用的 JS 加载之前跑完，所以是纯 JS；哪些地址有哪种语言的版本不在脚本里另算一遍，
   * 由 {@link targets} 按 `PageLanguage` 的规则先推成对照表拼进来，规则只在 `PageLanguage` 一处。
   * 中文页、应用页不在对照表里（表的键只有英文公开页的路径），脚本什么都不做。
   */
  static script(): string {
    const key = JSON.stringify(LocaleTags.STORAGE_KEY);
    const targets = JSON.stringify(LanguageBoot.targets());
    return (
      `(function(){var l;try{l=localStorage.getItem(${key})}catch(e){return}` +
      // hasOwnProperty：存的值是 `constructor` 这类原型上的名字时不当成语言
      `var t=${targets};var m=Object.prototype.hasOwnProperty.call(t,l)?t[l]:null;` +
      `var p=m&&m[location.pathname];if(p)location.replace(p+location.search+location.hash)})()`
    );
  }

  /**
   * 已发布的非英文语言 → { 英文公开页路径 → 这种语言的地址 }。草稿语言不进表（`PageLanguage.published`）：它的页不存在，跳过去是 404。
   * @returns 形如 `{ zh: { '/': '/zh', '/pricing': '/zh/pricing', … } }`
   */
  private static targets(): Record<string, Record<string, string>> {
    const languages = PageLanguage.published().filter((language) => language !== PageLanguage.DEFAULT);
    return Object.fromEntries(
      languages.map((language) => [
        language,
        Object.fromEntries(PageLanguage.PUBLIC.map((path) => [path, PageLanguage.pathIn(language, path)])),
      ]),
    );
  }
}
