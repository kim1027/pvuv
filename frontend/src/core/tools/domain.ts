/**
 * 免费工具页（2026-12-07 用户「4 做，其他的按建议」：每个长尾词一张真能用的工具页，第一张是 `/utm-builder`）的类型。
 * 规则与行为在同目录的类里（`UtmLink`），这里只放形状。
 */

/** UTM 生成器里除了网址之外的五个参数（设计稿 T1 `UtmBuilderCard`）。前三个必填，后两个可选。 */
export type UtmTag = 'source' | 'medium' | 'campaign' | 'term' | 'content';

/** 生成器的一组输入：网址 + 五个参数，都是用户原样敲的字（未去空白）。 */
export interface UtmFields {
  readonly url: string;
  readonly source: string;
  readonly medium: string;
  readonly campaign: string;
  readonly term: string;
  readonly content: string;
}

/** 网址框的三种状态：空着 · 不是一个完整的 http(s) 网址（设计稿 T1a）· 可用。 */
export type UtmAddressState = 'empty' | 'invalid' | 'ok';
