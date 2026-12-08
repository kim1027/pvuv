import type { CheckIssue } from '@root/scripts/prerender/domain';
import type { ContentLanguage } from '@/core/locale/domain';
import { PageLanguage } from '@/core/locale/page-language';
import type { KeywordZone, PageKeywordPlan, PageZones } from './domain';

/**
 * 选词核对：选词计划（`KeywordPlan`）里每个词，在页面的哪些位置出现了、计划要求的位置有没有缺。缺一个位置报一条 error。
 * 构建检查（`SnapshotCheck`）不查这个：选词是会随文案改的判断，放在发版后对线上跑（`seo:live`），不挡构建。
 */
export class KeywordCheck {
  /**
   * 各语言怎么比（按页面语言选，`Record` 保证加一种语言时必须定它的规则）：
   * 英文不分大小写、连字符当空格（`logged-in users` 与 `logged in users`、`Drop-off` 与 `drop off` 互相命中）；
   * 中文按原样子串比（没有大小写；连字符与空格在中文里本来就少见，写了就是有意的）。
   */
  private static readonly NORMALIZE: Readonly<Record<ContentLanguage, (text: string) => string>> = {
    en: (text) => text.toLowerCase().replace(/-/g, ' ').replace(/\s+/g, ' '),
    zh: (text) => text,
  };

  /**
   * @param plan 这一页的选词
   * @param zones 这一页按位置切好的文字（`PageText.zones`）
   * @returns 给人看的逐词报告行，与缺位置的 error
   */
  static run(plan: PageKeywordPlan, zones: PageZones): { readonly lines: string[]; readonly issues: CheckIssue[] } {
    const normalize = KeywordCheck.NORMALIZE[PageLanguage.ofPath(plan.path)];
    // 报告里位置的顺序就是 `PageText.zones` 写出各键的顺序（title → body）
    const texts = (Object.entries(zones) as [KeywordZone, string][]).map(([zone, text]) => [zone, normalize(text)] as const);
    const body = normalize(zones.body);
    const lines: string[] = [];
    const issues: CheckIssue[] = [];
    for (const keyword of plan.keywords) {
      const term = normalize(keyword.term);
      const found = texts.filter(([, text]) => text.includes(term)).map(([zone]) => zone);
      const missing = keyword.zones.filter((zone) => !found.includes(zone));
      const mentions = body.split(term).length - 1;
      lines.push(
        `  ${missing.length ? '✗' : '✓'} ${keyword.term} — in [${found.join(', ') || '-'}], body ×${mentions}, want [${keyword.zones.join(', ')}]`,
      );
      if (missing.length === 0) continue;
      issues.push({ path: plan.path, level: 'error', message: `keyword "${keyword.term}" missing from ${missing.join(', ')}` });
    }
    return { lines, issues };
  }
}
