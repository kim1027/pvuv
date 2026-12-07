/**
 * 上报的线上格式（snake_case）。
 *
 * 与 `crates/uvmeter-core/src/wire/ingest_event.rs` 的 `IngestEvent` / `ClientSignals` **一一对应**，
 * 边缘按那份 Rust 结构反序列化与校验（site_id 8 位字母数字、事件名与各 ID ≤ 64、URL 为 http(s) 且 ≤ 2048）。
 * 改字段要两边同时改，并照 `QueuedEvent` 的版本规则先发源站。
 */

/** 前端真实性信号：全部是粗粒度布尔值，不采原始值、不做指纹。 */
export interface ClientSignals {
  webdriver: boolean;
  automation_globals: boolean;
  device_mismatch: boolean;
  interacted: boolean;
  honeypot: boolean;
}

/** 单条事件。 */
export interface IngestEvent {
  site_id: string;
  event: string;
  url: string;
  referrer?: string;
  visitor_id: string;
  session_id: string;
  user_id?: string;
  screen_width?: number;
  screen_height?: number;
  lang?: string;
  duration_ms?: number;
  props?: EventProps;
  /** 去重键（`track` 的第三个参数 `{ key }`，2026-12-07）：同站点、同事件名、同键在报表里只算最早的一条。 */
  key?: string;
  signals: ClientSignals;
  client_ts: number;
}

/** 自定义事件属性：只收标量，嵌套对象在边缘与库里都不好用。 */
export type EventProps = Record<string, string | number | boolean | null>;

/**
 * `track` 的第三个参数：不进 `props` 的选项。
 *
 * `key` 单独放这里而不是占用 `props.key`：站长的属性里很可能已经有叫 `key` 的东西，占用了会把别人的数据误当成去重键。
 */
export interface TrackOptions {
  /** 去重键，例如订单号：同一件事发了几次（成功页刷新、两个标签页）都只算一次。 */
  key?: string;
}
