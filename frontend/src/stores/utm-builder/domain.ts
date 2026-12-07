import type { ChannelCheck } from '@/repositories/tools/schema';

/**
 * UTM 生成器「IN UVMETER THIS LANDS IN」那一块的状态（设计稿 T1）：
 *
 * - `idle`：utm_source 与 utm_medium 都空着，不问后端（显示「—」与「Fill in utm_source or utm_medium…」）；
 * - `checking`：第一次在问、手上还没有结果（之后再问时保留上一次的结果，不闪）；
 * - `ready`：后端答了；`medium` 是**那一次**问的 utm_medium（提示「doesn’t know the medium “x”」要写问的那个，不是框里正在敲的）；
 * - `rejected`：后端说这个地址不合法（业务码 40051 `ERR_TOOL_URL_INVALID`：解析不了、或超过 2048 字节）。前端自己的检查放过了、
 *   后端没放过时才会到这里（例如太长）：网址框就地显示后端那句话，渠道不显示；
 * - `failed`：接口没答上来（网络、5xx）。契约：失败时结果框只显示生成的链接、不显示渠道（不猜）。
 */
export type ChannelState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'checking' }
  | { readonly kind: 'ready'; readonly check: ChannelCheck; readonly medium: string }
  | { readonly kind: 'rejected'; readonly message: string }
  | { readonly kind: 'failed' };
