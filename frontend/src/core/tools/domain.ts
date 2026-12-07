import type { MessageDescriptor } from 'react-intl';
import type { FaqItem } from '@/core/site/structured-data';

/**
 * 免费工具页（2026-12-07 用户「4 做，其他的按建议」：每个长尾词一张真能用的工具页，第一张是 `/utm-builder`）的类型。
 * 规则与行为在同目录的类里（`UtmLink`），这里只放形状。
 */

/**
 * 一张工具页的 SEO 文字（语言包 key，品牌名写 `{brand}`），`ToolPageSeo` 据此出 `<head>` 与结构化数据（同 `DocsArticleMeta`）。
 * 地址不在这里：取工具目录条目的 `path`（`ToolCatalog`），免得两处各写一份。
 */
export interface ToolPageMeta {
  /** `<title>`：主词靠前、带 ` — Uvmeter` 后缀、约 60 字符内。 */
  readonly title: MessageDescriptor;
  /** 唯一的 H1（页面首屏用）。 */
  readonly h1: MessageDescriptor;
  /** ≤ 160 字符；要别的参数时由 `ToolPageSeo` 的 `descriptionValues` 给。 */
  readonly description: MessageDescriptor;
  /** WebApplication 的 name：可用 `{brand}` 与 `{name}`（这一页在目录里的短名）。 */
  readonly appName: MessageDescriptor;
}

/**
 * 工具页的一条问答（问 · 答的语言包 key），`ToolQuestions.of` 格式化成页面与 FAQPage 共用的 `FaqItem`。
 * `link`：答案里要做成站内链接的那几个字（必须原样出现在答案里）与去向，结构化数据里仍是纯文本。
 */
export interface ToolQuestion {
  readonly question: MessageDescriptor;
  readonly answer: MessageDescriptor;
  readonly link?: { readonly text: MessageDescriptor; readonly to: NonNullable<FaqItem['link']>['to'] };
}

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

/**
 * 计算器里一个数字框（T2 每一步的人数，T3 的访客 / 转化 / 收入）读出来的样子（`CountInput`，2026-12-07 设计稿 KitV2 10 number field states）：
 * 空着 · 一个数 · 不是数（红：「Whole numbers only」）· 超过上限（红：「Up to 1 trillion」）。
 */
export type CountParse =
  | { readonly kind: 'blank' }
  | { readonly kind: 'ok'; readonly value: number }
  | { readonly kind: 'format' }
  | { readonly kind: 'too_big' };

/** 漏斗计算器的一行输入（设计稿 T2 `FunnelCalcCard`）：步骤名可以不填（结果里叫「Step n」），人数是用户原样敲的字。 */
export interface FunnelCalcStep {
  readonly name: string;
  readonly count: string;
}

/**
 * 漏斗计算器一行的就地提示（设计稿 T2a / T2b / T2e）：前三种是红字、结果不出；`grew` 是琥珀色（后一步比前一步多，照填的数照算）。
 * `count` / `previous` 是这一步与上一步的人数（提示里要写出来）。
 */
export type FunnelRowIssue =
  | { readonly kind: 'format' }
  | { readonly kind: 'too_big' }
  | { readonly kind: 'zero_start' }
  | { readonly kind: 'grew'; readonly count: number; readonly previous: number };

/**
 * 漏斗计算器的结果为什么还出不来（设计稿 T2 的 `waitText`，按这个顺序判）：一个数都没有 · 第 `step` 步要改 · 第 `step` 步空着
 * （中间的空行）· 只有一步 · 第 1 步是 0。`step` 从 1 数。
 */
export type FunnelWait =
  | { readonly kind: 'empty' }
  | { readonly kind: 'fix'; readonly step: number }
  | { readonly kind: 'gap'; readonly step: number }
  | { readonly kind: 'one_step' }
  | { readonly kind: 'zero_start' };

/** 一步到下一步之间（设计稿 KitV2 10 DropLine）。比例在这一步没人时为 null（没有可除的，画「—」，不说「0% went on」）。 */
export interface FunnelCalcTransition {
  /** 这一步 − 下一步；下一步更多时为负（`grew`）。 */
  readonly lost: number;
  /** 下一步比这一步多（T2b：画「↑ N more at the next step」）。 */
  readonly grew: boolean;
  /** 流失率 = lost ÷ 这一步。 */
  readonly drop_rate: number | null;
  /** 继续率 = 下一步 ÷ 这一步。 */
  readonly went_on: number | null;
  /** 流失率超过 `FunnelMath.HEAVY_DROP`（红字，与 16 Funnels 同一条线）。 */
  readonly heavy: boolean;
  /** 整条漏斗里流失率最高的那一段（BIGGEST DROP-OFF，只标一处）。 */
  readonly biggest: boolean;
}

/** 结果里的一步：人数、占第 1 步的比例、到下一步那一段（最后一步没有）。 */
export interface FunnelCalcStepResult {
  readonly count: number;
  readonly of_first: number;
  readonly next: FunnelCalcTransition | null;
}

/** 漏斗计算器算好的结果（只在 `FunnelMath.wait` 为 null 时有）。 */
export interface FunnelCalcResult {
  readonly steps: readonly FunnelCalcStepResult[];
  /** 整体转化 = 最后一步 ÷ 第 1 步。 */
  readonly overall: number;
  /** 流失最多的那一段的起点下标（第 i 步 → 第 i+1 步）；每一段都是「变多」时为 null。 */
  readonly biggest: number | null;
}

/** 转化率计算器的输入（设计稿 T3 `ConversionRateCard`）：都是用户原样敲的字；币种缺省 `USD`（同目标的币种）。 */
export interface RateCalcFields {
  readonly visitors: string;
  readonly conversions: string;
  readonly revenue: string;
  readonly currency: string;
  readonly bots: string;
}

/**
 * 转化率计算器各框的红字（设计稿 T3a / T3d 与各框的规则）：不是数 · 超过上限 · 访客是 0（转化率要除以它）· 币种不是 3 个字母 ·
 * 机器人占比不在 0–95。
 */
export type RateFieldIssue = 'format' | 'too_big' | 'zero_visitors' | 'currency' | 'bots_range';

/** 转化率还出不来的原因（设计稿 T3 `waitText`，按这个顺序判）：两个都空 · 有红字 · 缺访客 · 缺转化。 */
export type RateWait = 'empty' | 'fix' | 'visitors' | 'conversions';

/** 转化率计算器算好的结果（只在 `ConversionMath.wait` 为 null 时有）。 */
export interface RateCalcResult {
  readonly visitors: number;
  readonly conversions: number;
  /** 转化率 = 转化 ÷ 访客（比例，0.032 即 3.2%）。转化多于访客时照填的算（T3b），会大于 1。 */
  readonly rate: number;
  /** 转化多于访客（T3b 琥珀色提示）。 */
  readonly more_than_visitors: boolean;
  /** 填了收入且币种合法时才有：每访客收入与客单价（转化是 0 时客单价为 null）。 */
  readonly revenue: {
    readonly total: number;
    readonly currency: string;
    readonly per_visitor: number;
    readonly average_order: number | null;
  } | null;
  /** 填了大于 0 的机器人占比时才有（T3c，ESTIMATE）：去掉机器人后的人数与转化率，假设机器人都没转化。 */
  readonly bots: { readonly share: number; readonly humans: number; readonly rate: number } | null;
}

/**
 * 名录里的一个爬虫（工具页 T4，设计稿 `CrawlerCheckCard` / `ToolCrawlerAgents`，2026-12-07）。数据来自 `uvmeter-core` 的
 * `CrawlerCatalog`（经 wasm，`CrawlerCheck`），字段同 core。
 *
 * ⚠️ `operator` 是 core 原文：`Mediapartners-Google` 那条写的是 `Google AdSense`，公开页在 AdSense 上线前一律不提
 * （`docs/product.md`），展示层要显示成 `Google`（2026-12-07 用户定）；控制台照原文。
 */
export interface KnownCrawlerInfo {
  /** 爬虫自报的名字，按官方大小写，如 `Googlebot`。 */
  readonly name: string;
  readonly operator: string;
  /** 类别（core `CrawlerCategory`）。名录表按它分组；`ai` 时检查器给设计稿 T4a 的「You may never see this one」。 */
  readonly category: CrawlerCategory;
}

/**
 * 爬虫的类别：core `CrawlerCategory::key()` 的写法，逐字一致（2026-12-07 用户定「AI 爬虫 7 个都算」，把原来的 `ai: boolean` 换成类别）。
 * 现有 27 条里没有 `other`，名录以后加进来归不进前四类的才会有。
 */
export type CrawlerCategory = 'search_engine' | 'ai' | 'seo_tool' | 'link_preview' | 'other';

/** 名录全表的一行：多一列判定用的小写子串（页面「LOOK FOR」一列）。顺序即判定顺序。 */
export interface CrawlerCatalogRow extends KnownCrawlerInfo {
  readonly needle: string;
}

/** 命中的那段字在 `user_agent` 里的位置，UTF-16 下标（`String.prototype.slice` 直接可用），左闭右开。 */
export interface CrawlerMatchSpan {
  readonly start: number;
  readonly end: number;
}

/** 检查器对一段输入的判定（与 Uvmeter 线上同一套规则）。 */
export interface CrawlerCheckOutcome {
  /** 实际判定的那段字：去掉首尾空白与粘贴时带的 `User-Agent:` 前缀后的输入；`matched` 的下标就落在它上面。 */
  readonly user_agent: string;
  /** 是否去掉了 `User-Agent:` 前缀（设计稿 T4e 要给一行提示）。 */
  readonly header_removed: boolean;
  readonly is_crawler: boolean;
  /** 要高亮的那段：认得出名字时是名录的子串（「Matched “googlebot”」），否则是判定关键词（「bot」）；不是爬虫时为 `null`。 */
  readonly matched: CrawlerMatchSpan | null;
  /** 名录里的名字；不是爬虫、或是名录外的爬虫（看板上归「Other crawlers」）时为 `null`。 */
  readonly known: KnownCrawlerInfo | null;
}
