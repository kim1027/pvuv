/**
 * 公开站的四块（设计稿 W1 页头的 `current`）：页头据此给当前那一项加下划线与 `aria-current`。
 * 条款与隐私同属 `legal`：它们不在页头导航里（只从页脚链出），所以页头上没有哪一项亮。
 * 免费工具页（2026-12-07 起，设计稿 T1 的 `current="tools"`）同理：只从页脚的 TOOLS 栏链出，页头不亮。
 */
export type PublicArea = 'home' | 'docs' | 'pricing' | 'legal' | 'tools';
