use std::time::Instant;

use axum::body::{Body, Bytes, to_bytes};
use axum::extract::Request;
use axum::http::{HeaderMap, Method, header};
use axum::middleware::Next;
use axum::response::{IntoResponse, Response};
use serde_json::{Map, Value};
use tracing::info;

use crate::http::error::{ApiError, ApiFailureCode};

/// HTTP 请求日志，照 meme 的 `LoggerMiddleware`，INFO 级：
/// ```text
/// [Request Start] method=POST | path=/api/sites                                  data.body={"domain":"example.com"}
/// [Request End] method=POST | path=/api/sites | status=200 | latency=3.21ms | OK  data.response={"code":0,…}
/// [Request End] method=GET | path=/api/sites/1/reports/pages | status=200 | latency=8.10ms | OK  data.query=… data.response=…
/// ```
/// 接口失败时 `OK` 那一格换成信封码：`code=404 | ERR_COMMON_NOT_FOUND`。
///
/// 正文只放短的几格，请求参数与响应体（`query` / `body` / `response`）放结构化字段（2026-12-08 用户：「日志的颜色没了」）：
/// 起初它们也拼在正文里，正文一长，Railway 把 `context`、`requestId`、`data.*` 这些字段渲染成灰色跟在正文后面，
/// 全被挤出屏幕，整行只剩白字；放进字段后正文一眼读完，长的内容按字段展开、检索。
/// 字段值是脱敏、截断后的 JSON **字符串**而不是对象：截断后的 JSON 不完整、解析不回对象，
/// 而且展开成对象会被 Railway 拍平成几十个 `data.response.data.…` 字段。
///
/// 开始那条只给会改东西的方法打（POST / PUT / PATCH / DELETE），读请求只打结束那条——同 meme 生产的配置
/// （`backend/src/main.ts` 的 `singleLineMethods: ['GET', 'HEAD', 'OPTIONS']`）：开始那条的用处是写请求卡住
/// 不返回时还留得下记录、看得出它进来过；读请求占大多数，再各打一条会让日志量翻倍（meme 因此撞过平台的日志限流）。
/// 读请求没有开始那条，它的参数（`query`）就记在结束那条上。
///
/// 请求参数（query、JSON 请求体）与响应体都记（2026-12-08 用户），同 meme 只记 JSON、超长截断（见 [`LogPayload`]）。
/// 与 meme 的差别（有意不照抄）：
/// - **按字段名脱敏**（密码、令牌、签名、带会话令牌的收银台地址…，见 [`LogPayload::is_secret`]）：meme 只靠路径前缀
///   整段不记，可登录、注册、改密、结账一大片接口都带凭证，列路径迟早漏一个；字段名在本仓是固定的契约，按它挡更稳；
/// - 只有支付回调的请求体 / 响应体不记（[`Self::OMIT_BODY_PATH_PREFIXES`]，开始 / 结束两条照打，体记成 `[omitted]`）：
///   回调体是 Waffo 定的结构，满是买家的邮箱、账单地址，字段名不归我们管，没法按名挡；
///   而回调原文已整条存进 `t_payment_events.payload`，排障按 delivery_id 查库即可，日志里不缺它；
/// - 不记请求头：会话在 HttpOnly cookie 里，记了就是把令牌写给每个能看日志的人（meme 是逐个头脱敏）；
/// - query 解析后按同一套规则脱敏再记（meme 只记不带 query 的 path）。
///
/// 为什么不用 `TraceLayer` 自带的：它的请求 / 响应事件是 DEBUG 级，线上 `RUST_LOG=info` 下全被滤掉，
/// Railway 上看不到任何请求（2026-12-08 用户）；调成 debug 又会把 tower_http 的格式和别的 debug 噪音一起放出来。
/// `TraceLayer` 仍保留：它给请求开的 span 会被 handler 里的错误日志带上（`data.span`）。
pub struct HttpLogger;

impl HttpLogger {
    /// 只打结束那一条的方法：没有请求体、不改东西（同 meme 的 `singleLineMethods`）。
    const SINGLE_LINE_METHODS: [Method; 3] = [Method::GET, Method::HEAD, Method::OPTIONS];
    /// 请求体、响应体都不记的路径前缀（含 `/api`），理由见类型注释。
    const OMIT_BODY_PATH_PREFIXES: [&'static str; 1] = ["/api/billing/webhooks/"];
    /// 为了记日志而读进内存的请求体上限，同 axum `Json` 提取器的默认上限（2 MiB）：
    /// 更大的请求 handler 本来就会拒，这里不读，原样交给它去回 413。
    const MAX_REQUEST_BODY_BYTES: usize = 2 * 1024 * 1024;

    /// 挂在 `axum::middleware::from_fn` 上，包住整个路由（含未匹配的兜底 404）。
    pub async fn log(request: Request, next: Next) -> Response {
        let method = request.method().clone();
        let path = request.uri().path().to_owned();
        let omit_body = Self::OMIT_BODY_PATH_PREFIXES
            .iter()
            .any(|prefix| path.starts_with(prefix));
        let query = request.uri().query().and_then(LogPayload::query);
        let single_line = Self::SINGLE_LINE_METHODS.contains(&method);
        let base = [format!("method={method}"), format!("path={path}")];

        let request = if single_line {
            request
        } else {
            let (request, body) = match Self::read_request_body(request, omit_body).await {
                Ok(read) => read,
                Err(rejected) => return *rejected,
            };
            info!(
                query = query.as_deref(),
                body = body.as_deref(),
                "[Request Start] {}",
                base.join(" | ")
            );
            request
        };

        let start = Instant::now();
        let response = next.run(request).await;
        let latency_ms = start.elapsed().as_secs_f64() * 1000.0;
        // 信封码挂在 extensions 上，要在拆响应体之前取
        let outcome = Self::outcome(&response);
        let status = response.status().as_u16();
        let (response, body) = Self::read_response_body(response, omit_body).await;

        // 标签与第一段之间是空格不是 ` | `：meme 把标签也拼进 join，实际打出来是 `[Request End] | method=…`，
        // 跟它自己注释里写的格式对不上；这里按注释里的格式来
        let mut parts = base.to_vec();
        parts.push(format!("status={status}"));
        parts.push(format!("latency={latency_ms:.2}ms"));
        parts.push(outcome);
        // 写请求的 query 已记在开始那条上，结束这条只给读请求记
        let query = query.filter(|_| single_line);
        info!(
            query = query.as_deref(),
            response = body.as_deref(),
            "[Request End] {}",
            parts.join(" | ")
        );
        response
    }

    /// 读出请求体给日志用，再原样装回去交给 handler（字节不变，签名校验之类不受影响）。
    ///
    /// 只读 JSON：本仓接口只收 JSON，别的类型读了也只能记个长度。读失败（客户端中途断开、无长度的超大体）时
    /// 请求体已经被消费、没法再交给 handler，只能直接回参数错误。
    async fn read_request_body(
        request: Request,
        omit: bool,
    ) -> Result<(Request, Option<String>), Box<Response>> {
        if omit {
            return Ok((request, Some(LogPayload::OMITTED.to_owned())));
        }
        if !Self::is_json(request.headers()) || Self::too_large(request.headers()) {
            return Ok((request, None));
        }
        let (parts, body) = request.into_parts();
        let Ok(bytes) = to_bytes(body, Self::MAX_REQUEST_BODY_BYTES).await else {
            let rejected = ApiError::Invalid("Request body could not be read.".to_owned());
            return Err(Box::new(rejected.into_response()));
        };
        let preview = LogPayload::body(&bytes);
        Ok((Request::from_parts(parts, Body::from(bytes)), preview))
    }

    /// 读出响应体给日志用，再原样装回去。只读 JSON（信封）：别的类型（下载文件之类）不记。
    ///
    /// 本仓的 JSON 响应都是 `Json` 一次性序列化好的整块，读它不会卡住流式下发；读失败只可能是
    /// 将来出现了流式 JSON 响应，那时这里要改，先回内部错误而不是悄悄回一个空体。
    async fn read_response_body(response: Response, omit: bool) -> (Response, Option<String>) {
        if omit {
            return (response, Some(LogPayload::OMITTED.to_owned()));
        }
        if !Self::is_json(response.headers()) {
            return (response, None);
        }
        let (parts, body) = response.into_parts();
        let bytes: Bytes = match to_bytes(body, usize::MAX).await {
            Ok(bytes) => bytes,
            Err(err) => {
                let failed =
                    ApiError::Internal(anyhow::anyhow!("read response body for log: {err}"));
                return (failed.into_response(), None);
            }
        };
        let preview = LogPayload::body(&bytes);
        (Response::from_parts(parts, Body::from(bytes)), preview)
    }

    fn is_json(headers: &HeaderMap) -> bool {
        headers
            .get(header::CONTENT_TYPE)
            .and_then(|value| value.to_str().ok())
            .is_some_and(|value| value.contains("application/json"))
    }

    /// 声明的长度已超上限：不读，交给 handler 去拒。
    fn too_large(headers: &HeaderMap) -> bool {
        headers
            .get(header::CONTENT_LENGTH)
            .and_then(|value| value.to_str().ok())
            .and_then(|value| value.parse::<usize>().ok())
            .is_some_and(|length| length > Self::MAX_REQUEST_BODY_BYTES)
    }

    /// 结尾那一格：接口失败时是信封码（`code=404 | ERR_COMMON_NOT_FOUND`），否则是 HTTP 状态的短描述。
    /// 接口的 HTTP 状态恒 200，只写 `OK` 会把失败也记成成功（见 `ApiFailureCode`）。
    fn outcome(response: &Response) -> String {
        if let Some(failure) = response.extensions().get::<ApiFailureCode>() {
            return format!("code={} | {}", failure.code, failure.errcode);
        }
        let status = response.status();
        status
            .canonical_reason()
            .map(str::to_owned)
            .unwrap_or_else(|| format!("Status {}", status.as_u16()))
    }
}

/// 进日志的请求参数 / 响应体：解析成 JSON、按字段名脱敏、压成一行、超长截断。
struct LogPayload;

impl LogPayload {
    /// 单段上限（字符），同 meme 的 1 KB：报表响应动辄几十 KB，全打会把一条日志撑到没法读，也容易撞平台的单行上限。
    const MAX_CHARS: usize = 1024;
    const MASK: &'static str = "***";
    const OMITTED: &'static str = "[omitted]";
    /// 字段名（小写）含这些片段就脱敏：密码、各种令牌（会话、确认 / 重设链接、Turnstile）、密钥、签名。
    const SECRET_KEY_PARTS: [&'static str; 7] = [
        "password",
        "token",
        "secret",
        "signature",
        "authorization",
        "cookie",
        "api_key",
    ];
    /// 整个字段名命中才脱敏：结账 / 管理订阅的地址里带着 Waffo 的客户会话令牌，拿到地址就能进收银台。
    const SECRET_KEYS: [&'static str; 2] = ["checkout_url", "portal_url"];

    /// JSON 体 → 脱敏后的一行；空体不记，不是 JSON 的只记长度（原文可能带凭证，又没有字段名可按着挡）。
    fn body(bytes: &[u8]) -> Option<String> {
        if bytes.is_empty() {
            return None;
        }
        let Ok(mut value) = serde_json::from_slice::<Value>(bytes) else {
            return Some(format!("[unparsable, {} bytes]", bytes.len()));
        };
        Self::redact(&mut value);
        Some(Self::truncate(value.to_string()))
    }

    /// query → 脱敏后的 JSON 对象（键值都按字符串）；没有参数不记。
    fn query(raw: &str) -> Option<String> {
        let params: Map<String, Value> = url::form_urlencoded::parse(raw.as_bytes())
            .map(|(key, value)| {
                let value = Value::String(value.into_owned());
                let shown = if Self::is_secret(&key, &value) {
                    Value::String(Self::MASK.to_owned())
                } else {
                    value
                };
                (key.into_owned(), shown)
            })
            .collect();
        if params.is_empty() {
            return None;
        }
        Some(Self::truncate(Value::Object(params).to_string()))
    }

    fn redact(value: &mut Value) {
        match value {
            Value::Object(map) => {
                for (key, child) in map.iter_mut() {
                    if Self::is_secret(key, child) {
                        *child = Value::String(Self::MASK.to_owned());
                        continue;
                    }
                    Self::redact(child);
                }
            }
            Value::Array(items) => items.iter_mut().for_each(Self::redact),
            _ => {}
        }
    }

    /// 宁可多挡：误伤只是日志里少看到一个值，漏挡就是凭证落进日志。
    fn is_secret(key: &str, value: &Value) -> bool {
        let key = key.to_ascii_lowercase();
        if Self::SECRET_KEYS.contains(&key.as_str())
            || Self::SECRET_KEY_PARTS.iter().any(|part| key.contains(part))
        {
            return true;
        }
        // Google 登录的一次性授权码叫 `code`（字符串）；信封的 `code` 是数字业务码，不能误伤
        key == "code" && value.is_string()
    }

    fn truncate(text: String) -> String {
        if text.chars().count() <= Self::MAX_CHARS {
            return text;
        }
        let head: String = text.chars().take(Self::MAX_CHARS).collect();
        format!("{head}...(truncated)")
    }
}
