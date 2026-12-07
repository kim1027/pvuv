import type React from 'react';
import { useIntl } from 'react-intl';
import { Kicker } from '@/components/Card';
import { Link } from '@/core/router';

interface ToolHeroProps {
  /** 锚点（正文「Try these numbers ↑」跳回这里）。 */
  id: string;
  /** 面包屑最后一级：这一页在目录里的短名（`ToolCatalog` 的 `nav`）。 */
  name: string;
  /** 唯一的 H1。 */
  h1: string;
  /** H1 下的两句直接回答（GEO：这页给你什么、怎么做到；AI 摘取与精选摘要都摘这一段）。 */
  lead: React.ReactNode;
  /** 工具卡本身。 */
  children: React.ReactNode;
}

/**
 * 工具页首屏（设计稿 T1–T4 的 `#tool`，同一种排法）：面包屑 · FREE TOOL · 唯一的 H1 · 两句直接回答 · 工具卡。
 * 2026-12-07 随 T2 抽出（T1 `pages/ToolUtmBuilder/sections/ToolIntro` 是同一份排法，那一页的公开产物要零差异，迁过来另做）。
 * 字在语言包 `tools.common.*`；H1、首段由各页给。
 */
const ToolHero: React.FC<ToolHeroProps> = ({ id, name, h1, lead, children }) => {
  const intl = useIntl();
  return (
    <header id={id} className="flex flex-col gap-6">
      <div className="flex max-w-[820px] flex-col gap-3.5">
        <nav aria-label={intl.formatMessage({ id: 'tools.common.breadcrumbLabel' })} className="flex gap-2 text-[13px] text-muted">
          <Link to="/">{intl.formatMessage({ id: 'tools.common.home' })}</Link>
          <span aria-hidden="true">›</span>
          <span className="text-body">{name}</span>
        </nav>
        <Kicker>{intl.formatMessage({ id: 'tools.common.kicker' })}</Kicker>
        <h1 className="m-0 font-display text-[44px] leading-[1.08] font-bold tracking-[-0.03em] text-ink max-md:text-[34px]">{h1}</h1>
        <p className="m-0 text-[17px] leading-[1.65]">{lead}</p>
      </div>
      {children}
    </header>
  );
};

export default ToolHero;
