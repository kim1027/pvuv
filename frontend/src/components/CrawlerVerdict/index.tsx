import type React from 'react';
import { Cx } from '@/core/ui/cx';

/** 胶囊的两档：`l` 是检查器的结果（设计稿 T4 那颗 15px 的），`s` 是正文示例里的「In Uvmeter:」。 */
export type CrawlerVerdictSize = 'l' | 's';

/** 胶囊的类（尺寸与两种样子分开写成整类：`Cx.join` 不合并 Tailwind 类，谁赢看 CSS 顺序）。 */
class CrawlerVerdictStyle {
  private static readonly SIZE: Readonly<Record<CrawlerVerdictSize, { chip: string; dot: string }>> = {
    l: { chip: 'gap-2 px-3.5 py-1.5 text-[15px]', dot: 'size-2.5' },
    s: { chip: 'gap-[7px] px-3 py-[5px] text-[13px]', dot: 'size-[9px]' },
  };

  static chip(crawler: boolean, size: CrawlerVerdictSize): string {
    return Cx.join(
      'inline-flex items-center rounded-full border font-semibold text-ink',
      CrawlerVerdictStyle.SIZE[size].chip,
      crawler ? 'border-verdict-crawler bg-line2' : 'border-field bg-transparent',
    );
  }

  static dot(crawler: boolean, size: CrawlerVerdictSize): string {
    return Cx.join('shrink-0 rounded-full', CrawlerVerdictStyle.SIZE[size].dot, crawler ? 'bg-verdict-crawler' : 'bg-muted');
  }
}

/**
 * 爬虫判定胶囊（KitV2 10 CrawlerVerdict，2026-12-07，工具页 T4 起）：「Crawler · Googlebot」或中性的「Not a crawler by name」。
 *
 * 爬虫的判定色（数据色）**只用在圆点和描边上**：这里确实是一个判定，所以能用；字保持 ink。不是爬虫时是中性的 field 描边 + muted 圆点，
 * **绝不用 clean 的青色**：一段粘贴来的文字证明不了是真人（KitV2 10「never clean」）。
 *
 * @param crawler 是不是爬虫（决定用判定色还是中性色）
 * @param children 胶囊上的字（判定名 + 名字，由调用方拼好）
 */
export const CrawlerVerdict: React.FC<{ crawler: boolean; size?: CrawlerVerdictSize; children: React.ReactNode }> = ({
  crawler,
  size = 'l',
  children,
}) => (
  <span className={CrawlerVerdictStyle.chip(crawler, size)}>
    <span aria-hidden="true" className={CrawlerVerdictStyle.dot(crawler, size)} />
    {children}
  </span>
);

/**
 * 命中的那段字（KitV2 10 MatchHighlight）：深色代码块里的 User-Agent，判定依据的那几个字用 `<mark>` 加爬虫色描边标出来。
 * 代码块两种模式都是深色（挂 `theme-dark`，同 `CodeSnippet`）。
 *
 * @param text 实际判定的那段 User-Agent
 * @param span 命中的位置（UTF-16 下标，左闭右开，`String.prototype.slice` 直接用）；null = 没有命中，整段原样显示
 */
export const MatchHighlight: React.FC<{ text: string; span: { start: number; end: number } | null }> = ({ text, span }) => (
  <div className="theme-dark rounded-[12px] border border-line bg-code px-3.5 py-3 font-mono text-[12.5px] leading-[1.65] break-all text-code-ink">
    {span ? (
      <>
        {text.slice(0, span.start)}
        <mark className="rounded px-0.5 py-px text-ink outline outline-1 outline-verdict-crawler bg-brand-bg">{text.slice(span.start, span.end)}</mark>
        {text.slice(span.end)}
      </>
    ) : (
      text
    )}
  </div>
);
