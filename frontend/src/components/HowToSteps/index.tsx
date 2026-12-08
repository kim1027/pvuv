import type React from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Tag } from '@/components/Tag';
import { type DocShotFile, type DocShotLang, DocShots } from '@/core/docs/doc-shots';
import { LocaleTags } from '@/core/locale/locale-tags';
import { Cx } from '@/core/ui/cx';

/** 一步的截图说明：截的是什么、图说、给读屏与图片搜索的描述。图本身按 `page` + `id` 到 `DocShots` 的清单里找。 */
export interface HowToShot {
  /** 步骤名，即文件名的第一段（`<id>-<语言>-<主题>.webp`）。 */
  readonly id: string;
  /** 标题条左边那句：截图里是哪个页面的哪一块（「Sources · Channels」）。 */
  readonly strip: string;
  /** `alt`：这一步在做什么、图里有什么（带这一页的词，不堆词）。 */
  readonly alt: string;
  /** 图下的说明（示例数据要说是示例）。 */
  readonly caption: React.ReactNode;
}

/** 一步：一句操作说明（界面上的名字用 ink 加粗，照控制台的写法）+ 可选的截图。 */
export interface HowToStep {
  readonly key: string;
  readonly text: React.ReactNode;
  readonly shot?: HowToShot;
}

interface HowToStepsProps {
  /** 截图所在的页面目录（`public/docs/shots/<page>/`）。 */
  page: string;
  steps: readonly HowToStep[];
  /** 给读屏的列表名。 */
  label: string;
}

/**
 * 步骤文字与图说里的界面名字（「+ New funnel」「Sources」）：照控制台的写法加粗（KitV2 08）。步骤文字里是 ink，
 * 图说本身是 muted 小字，里面的界面名字用 body（`caption`），层级比步骤文字低一档。各页的步骤都用它，不各写一份。
 */
export const UiName: React.FC<{ children: React.ReactNode; caption?: boolean }> = ({ children, caption }) => (
  <strong className={caption ? 'text-body' : 'text-ink'}>{children}</strong>
);

/** 一种主题的那张图要不要显示：`<html data-theme>` 由 `<head>` 的启动脚本写上（`ThemeDocument`）；没写时（JS 关掉）按深色。 */
class ShotTheme {
  static readonly DARK = '[[data-theme=light]_&]:hidden';
  static readonly LIGHT = 'hidden [[data-theme=light]_&]:block';
}

/** 截图框：标题条（截的是什么 + SAMPLE）· 图 · 图说 + 「Open full size ↗」。框上自带的两处字在语言包 `docs.howTo.*`，其余由各页传入。 */
const ShotFrame: React.FC<{ shot: HowToShot; dark: DocShotFile; light: DocShotFile }> = ({ shot, dark, light }) => (
  <figure className="m-0 overflow-hidden rounded-[12px] border border-line bg-surface">
    <div className="flex items-center justify-between gap-3 border-b border-line py-2 pr-2.5 pl-3.5">
      <span className="text-xs text-muted">{shot.strip}</span>
      {/* SAMPLE 放在标题条里、不压在图上：控制台的主按钮在右上角，压上去会挡住第 1 步要点的那个按钮（KitV2 08） */}
      <Tag>
        <FormattedMessage id="docs.howTo.sample" />
      </Tag>
    </div>
    {[
      { file: dark, show: ShotTheme.DARK },
      { file: light, show: ShotTheme.LIGHT },
    ].map(({ file, show }) => (
      <img
        key={file.path}
        src={file.path}
        width={file.width}
        height={file.height}
        loading="lazy"
        decoding="async"
        alt={shot.alt}
        className={Cx.join('h-auto w-full bg-ground', show)}
      />
    ))}
    <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5 border-t border-line px-3.5 py-2.5 text-[13px] leading-normal text-muted">
      <span className="min-w-0 flex-[1_1_380px]">{shot.caption}</span>
      {/* 点开看大图：就是图片文件本身（KitV2 08 不做灯箱脚本），新标签页打开当前主题那张 */}
      <a href={dark.path} target="_blank" rel="noopener" className={Cx.join('font-semibold whitespace-nowrap no-underline', ShotTheme.DARK)}>
        <FormattedMessage id="docs.howTo.openFull" />
      </a>
      <a href={light.path} target="_blank" rel="noopener" className={Cx.join('font-semibold whitespace-nowrap no-underline', ShotTheme.LIGHT)}>
        <FormattedMessage id="docs.howTo.openFull" />
      </a>
    </figcaption>
  </figure>
);

/**
 * 操作步骤（W5，KitV2 08，2026-12-07 用户「要有一些操作图，解释如何操作」；系统设计 `docs/design/2026-12-07-i18n-zh.md` §4b）：
 * 一个 `<ol>`，每步 = 编号圆（brandBg / brandSoft）+ 一句操作 + 截图框，步与步之间一条竖线。任何宽度都是一栏。
 *
 * 截图是脚本对真实控制台截的（示例数据，标 SAMPLE），**清单里没有的图就不画截图框**，只留文字步骤（`DocShots.find`）：
 * 不放占位图冒充截图。两种主题各一张，按页面当前主题显示其中一张。
 *
 * 刻意没做（KitV2 08）：图上的箭头 / 高亮层（界面一改就过期、缩小后看不清）、轮播或页签（藏起后面的步骤，爬虫与 AI 只读第一个）、GIF / 视频、灯箱脚本。
 *
 * 截图的语言跟这一页的文案走（`IntlProvider` 的 locale：公开页按地址给，`/zh` 页是 zh-CN），不由调用方传：原来是可选的 `lang`、缺省英文，
 * 而五个调用处都没传，`/zh` 页配的是英文截图、中文 alt（2026-12-08 中文截图上线时改）。判断放在这里，各页调用处不必各算一遍。
 */
export const HowToSteps: React.FC<HowToStepsProps> = ({ page, steps, label }) => {
  const lang: DocShotLang = LocaleTags.normalize(useIntl().locale) ?? LocaleTags.FALLBACK;
  return (
    <ol aria-label={label} className="m-0 flex list-none flex-col p-0">
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        const pair = step.shot ? DocShots.find(page, step.shot.id, lang) : null;
        return (
          <li key={step.key} className="grid grid-cols-[32px_minmax(0,1fr)] gap-x-4">
            <div aria-hidden="true" className="flex flex-col items-center gap-2">
              <span className="grid size-8 place-items-center rounded-full bg-brand-bg font-display text-[15px] font-bold text-brand-soft">{i + 1}</span>
              {last ? null : <span className="w-0.5 flex-auto rounded-[1px] bg-line" />}
            </div>
            <div className={Cx.join('flex min-w-0 flex-col gap-3.5', !last && 'pb-9')}>
              <p className="m-0 pt-1 text-base leading-relaxed">{step.text}</p>
              {step.shot && pair ? <ShotFrame shot={step.shot} dark={pair.dark} light={pair.light} /> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
};
