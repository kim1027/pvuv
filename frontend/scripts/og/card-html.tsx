import type React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { IntlShape } from 'react-intl';
import { Logo } from '@/components/Logo';
import type { ContentLanguage } from '@/core/locale/domain';
import { LocaleTags } from '@/core/locale/locale-tags';
import { SiteDomain } from '@/core/site/domain';
import { ShareCard } from '@/core/site/share-card';
import { VerdictMeta } from '@/core/stats/verdict';
import type { Verdict } from '@/repositories/stats/schema';
import type { SiteStyle } from '@root/scripts/og/site-style';

/** 卡片上的字（已按这种语言取好）。 */
interface CardWords {
  readonly language: ContentLanguage;
  readonly intl: IntlShape;
}

/**
 * 判定图例条的各段比例：设计稿 W6 的示意比例（76 / 9 / 10 / 5）。图上不写数字，所以不是「示例数据」、不需要 SAMPLE 标；
 * 只是让四种判定色按大致的样子排开。
 */
const LEGEND_SHARES: Readonly<Record<Verdict, number>> = { clean: 76, suspect: 9, bot: 10, crawler: 5 };

/**
 * 一张分享卡的版面（设计稿 W6 `ShareCards.dc.html`，2026-12-08 确认）：品牌标 + 名字 · 标题 · 一句怎么做到 · 四种判定的图例条 · 网址。
 * 写成 React 组件再 `renderToStaticMarkup`：语言包里的富文本（`<em>`）照 react-intl 的正常用法变成元素，文字由 React 转义，不手拼 HTML。
 *
 * - 品牌标就是站点的 `Logo` 组件（图形「换图时只改那里」，卡片跟着变）；它用的工具类在 {@link ShareCardHtml} 的样式里对上。
 * - 判定名写判定的取值本身（`clean` 等，等宽小写，同设计稿；中文卡也不译，判定名不译是 2026-12-07 定的），顺序与颜色来自 `VerdictMeta`。
 * - 网址取正式源的主机名（`SiteDomain`）。
 */
const ShareCardView: React.FC<CardWords> = ({ language, intl }) => (
  <div className="card" lang={LocaleTags.html(language)}>
    <div className="brand">
      <Logo size={52} />
    </div>
    <div className="words">
      <span className="title">
        {intl.formatMessage(
          { id: 'shell.ogCard.title' },
          { em: (chunks: React.ReactNode[]) => <span className="key">{chunks}</span> },
        )}
      </span>
      <span className="lead">{intl.formatMessage({ id: 'shell.ogCard.lead' })}</span>
    </div>
    <div className="foot">
      <div className="legend">
        <div className="bar" aria-hidden="true">
          {VerdictMeta.ORDER.map(({ verdict }) => (
            <span key={verdict} style={{ flex: `${LEGEND_SHARES[verdict]} 1 0`, background: `var(--uv-verdict-${verdict})` }} />
          ))}
        </div>
        <div className="names" lang="en">
          {VerdictMeta.ORDER.map(({ verdict }) => (
            <span key={verdict}>
              <span style={{ color: `var(--uv-verdict-${verdict})` }}>●</span> {verdict}
            </span>
          ))}
        </div>
      </div>
      <span className="site" lang="en">
        {new URL(SiteDomain.CANONICAL_ORIGIN).host}
      </span>
    </div>
  </div>
);

/**
 * 分享卡的整份 HTML（给 `OgCardsRun` 在无头 Chrome 里 `setContent` 后截成 PNG）。字号、间距、颜色逐项照设计稿 W6；
 * 颜色与字体从 `tailwind.css` 读（`SiteStyle`），卡片样式里一律写 `var(--uv-*)`，与设计稿的写法一一对得上。
 *
 * 中英两张同一套版式，只差几处排版（`:lang(zh)`，照站点 `tailwind.css` 的做法）：中文标题 72px、行高 1.2、不加负字距（汉字挤在一起），
 * 副句 28px / 1.6，两块之间 24px。
 */
export class ShareCardHtml {
  /** 卡片用到的深色令牌（设计稿里的 `brandText` / `clean`… 在站点里叫 `--uv-brand-text` / `--uv-verdict-clean`…）。 */
  private static readonly TOKENS = [
    '--uv-ground',
    '--uv-line',
    '--uv-line2',
    '--uv-ink',
    '--uv-body',
    '--uv-muted',
    '--uv-brand-text',
    ...VerdictMeta.ORDER.map(({ verdict }) => `--uv-verdict-${verdict}`),
  ];

  constructor(private readonly style: SiteStyle) {}

  /**
   * 拍图时要确认已加载的字族（各字体栈的第一款，即站点自托管的 Inter / Space Grotesk / JetBrains Mono）：
   * 没加载上时 Chrome 会悄悄用回退字体画，图照样拍得出来。
   */
  families(): string[] {
    const stacks = this.style.fontStacks();
    return [stacks.sans, stacks.display, stacks.mono].map((stack) => stack.split(',')[0].trim().replace(/^['"]|['"]$/g, ''));
  }

  /**
   * @param language 卡片的语言
   * @param intl 这种语言的文案（`AppLocale.intl(language)`，语言包已就绪）
   * @returns 完整的 HTML 文档
   */
  document(language: ContentLanguage, intl: IntlShape): string {
    const markup = renderToStaticMarkup(<ShareCardView language={language} intl={intl} />);
    return `<!doctype html><html lang="${LocaleTags.html(language)}"><head><meta charset="utf-8"><style>${this.css()}</style></head><body>${markup}</body></html>`;
  }

  private css(): string {
    const tokens = this.style.darkTokens(ShareCardHtml.TOKENS);
    const fonts = this.style.fontStacks();
    const variables = Object.entries(tokens)
      .map(([name, value]) => `${name}:${value};`)
      .join('');
    return `${this.style.fontFaces()}
:root{${variables}--font-sans:${fonts.sans};--font-display:${fonts.display};--font-mono:${fonts.mono}}
*{box-sizing:border-box;margin:0}
html,body{width:${ShareCard.WIDTH}px;height:${ShareCard.HEIGHT}px;overflow:hidden;background:var(--uv-ground)}
body{-webkit-font-smoothing:antialiased}
.card{width:${ShareCard.WIDTH}px;height:${ShareCard.HEIGHT}px;padding:72px 80px 64px;display:flex;flex-direction:column;justify-content:space-between;
  background-color:var(--uv-ground);background-image:radial-gradient(var(--uv-line2) 1.5px,transparent 1.5px);background-size:22px 22px;
  border:1px solid var(--uv-line);overflow:hidden;font-family:var(--font-sans);color:var(--uv-body)}
${ShareCardHtml.logoCss()}
.words{display:flex;flex-direction:column;gap:22px}
.title{font-family:var(--font-display);font-weight:700;font-size:70px;line-height:1.04;letter-spacing:-0.035em;color:var(--uv-ink);max-width:1000px;white-space:pre-line}
.key{color:var(--uv-brand-text)}
.lead{font-size:27px;line-height:1.45;max-width:960px}
.card:lang(zh) .words{gap:24px}
.card:lang(zh) .title{font-size:72px;line-height:1.2;letter-spacing:0;max-width:none}
.card:lang(zh) .lead{font-size:28px;line-height:1.6;max-width:980px}
.foot{display:flex;align-items:flex-end;justify-content:space-between;gap:40px}
.legend{display:flex;flex-direction:column;gap:12px;flex:0 1 560px}
.bar{display:flex;height:14px;border-radius:7px;overflow:hidden;gap:3px}
.names{display:flex;gap:26px;font-family:var(--font-mono);font-size:19px;color:var(--uv-muted)}
.site{font-family:var(--font-mono);font-size:26px;color:var(--uv-brand-text)}`;
  }

  /**
   * `Logo` 组件标记里用到的工具类 → 令牌（卡片页面里没有 tailwind 产物），尺寸放大到设计稿 W6 的 52px 图形、16px 间距、40px 字标。
   * ⚠️ 改了 `components/Logo` 的类名要回来对：漏了的类不报错，图形会没有描边（`OgCardsRun` 拍之前查描边，查到 `none` 就失败）。
   */
  private static logoCss(): string {
    return [
      '.brand>span{display:flex;align-items:center;gap:16px;color:var(--uv-ink)}',
      '.brand .stroke-brand-text{stroke:var(--uv-brand-text)}',
      '.brand .stroke-ink{stroke:var(--uv-ink)}',
      '.brand .font-display{font-family:var(--font-display);font-weight:700;font-size:40px;letter-spacing:-0.02em}',
    ].join('\n');
  }
}
