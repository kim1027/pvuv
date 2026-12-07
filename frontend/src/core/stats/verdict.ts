import type { MessageDescriptor } from 'react-intl';
import type { Verdict } from '@/repositories/stats/schema';

/** 一种判定在界面上的样子。 */
export interface VerdictLook {
  verdict: Verdict;
  /** 判定名（语言包 `common.verdict.*`；组件里 `intl.formatMessage(look.name)`）。 */
  name: MessageDescriptor;
  /** 色块的 Tailwind 背景类（判定色令牌，Kit 02，只给数据用）。 */
  swatch: string;
  help: MessageDescriptor;
}

/**
 * 判定的展示定义，图例、分段条、表格、提示框都从这里取，顺序固定（clean → suspect → bot → crawler），
 * 不随数量排序变色（dataviz：颜色跟着实体走，不跟名次）。名字与说明在语言包（2026-12-07 i18n 第 1 期），这里只放 key。
 */
export class VerdictMeta {
  static readonly ORDER: readonly VerdictLook[] = [
    { verdict: 'clean', name: { id: 'common.verdict.clean' }, swatch: 'bg-verdict-clean', help: { id: 'common.verdict.clean.help' } },
    { verdict: 'suspect', name: { id: 'common.verdict.suspect' }, swatch: 'bg-verdict-suspect', help: { id: 'common.verdict.suspect.help' } },
    { verdict: 'bot', name: { id: 'common.verdict.bot' }, swatch: 'bg-verdict-bot', help: { id: 'common.verdict.bot.help' } },
    { verdict: 'crawler', name: { id: 'common.verdict.crawler' }, swatch: 'bg-verdict-crawler', help: { id: 'common.verdict.crawler.help' } },
  ];

  /** 取一种判定的样子（明细栏的图例与条形图配色也从这里取，颜色只定义一次）。 */
  static look(verdict: Verdict): VerdictLook {
    return VerdictMeta.ORDER.find((look) => look.verdict === verdict) ?? VerdictMeta.ORDER[0];
  }
}
