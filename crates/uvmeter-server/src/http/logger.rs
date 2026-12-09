use std::sync::Arc;
use std::time::Instant;

use anyhow::Context;
use axum::body::{Body, Bytes, to_bytes};
use axum::extract::{Request, State};
use axum::http::{HeaderMap, Method, header};
use axum::middleware::Next;
use axum::response::{IntoResponse, Response};
use serde_json::{Map, Value};
use tracing::info;

use crate::config::LogConfig;
use crate::http::error::{ApiError, ApiFailureCode};

/// HTTP 请求日志，照 meme 的 `LoggerMiddleware` 在 Railway 上的实际输出，INFO 级：
/// ```text
/// [Request Start] | method=POST | path=/api/sites | body={"domain":"example.com"}
/// [Request End] | method=POST | path=/api/sites | status=200 | latency=3.21ms | OK | response={"code":0,…}
/// [Request Start] | method=GET | path=/api/sites/1/reports/pages | query={"range":"7d"}
/// [Request End] | method=GET | path=/api/sites/1/reports/pages | status=200 | latency=8.10ms | OK | response={…}
/// [Request End] | method=OPTIONS | path=/api/sites | status=200 | latency=0.05ms | OK
/// ```
/// 接口失败时 `OK` 那一格换成信封码：`code=404 | ERR_COMMON_NOT_FOUND`。
///
/// 参数与响应体写在正文里而不是结构化字段（2026-12-08 用户对比 meme 的 Railway 日志后定）：线上日志是 pretty 格式
/// （见 `uvmeter_infra::logging::LogFormat`），结构化字段会以转义过的 JSON 跟在行尾，不如照 meme 写进正文好读。
/// 中间有一版放进过字段，那是线上还在输出 JSON、为了不让 Railway 的字段列被挤出屏幕，换成 pretty 后不再需要。
///
/// 哪些方法只打结束那条可配（`UVMETER_LOG__SINGLE_LINE_METHODS`，见 `LogConfig::single_line_methods`），
/// 下面说的是不配时的缺省 [`Self::DEFAULT_SINGLE_LINE_METHODS`]。
/// 开始那条除 HEAD / OPTIONS 外都打，GET 也打（2026-12-09 用户：「把 GET 移除」，指移出只打结束那条的名单）。
/// 与 meme 不同（有意不照抄）：meme 生产配置是 `singleLineMethods: ['GET', 'HEAD', 'OPTIONS']`，读请求只打结束那条，
/// 为的是读请求占大多数、各打两条日志量翻倍（meme 因此撞过平台的日志限流）。本仓要的是 Railway 上每个 GET 也看得到
/// 「进来过」——报表查询慢或卡住时，只有开始那条能证明请求到了后端；代价是日志量约翻倍，量上来撞限流时再收回来。
/// HEAD / OPTIONS（健康检查、CORS 预检）仍只打结束那条，它们没有参数、也不会卡，开始那条只是噪音；
/// 它们的 `query` 记在结束那条上。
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
///
/// 作为 `from_fn_with_state` 的状态挂在每个请求上，clone 只是引用计数加一。
#[derive(Debug, Clone)]
pub struct HttpLogger {
    /// 只打结束那一条的方法，启动时由配置定下，见 [`Self::new`]。
    single_line_methods: Arc<[Method]>,
}

impl HttpLogger {
    /// 日志的 target，即排版里 `[Context]` 那一格：同 meme 请求日志的 `setContext('HTTP')`。
    /// 不写的话按模块路径推成 `[HttpLogger]`（见 `uvmeter_infra::logging` 的 `LogContext`）。
    /// 宏里要的是常量表达式、且展开在嵌套的 static 里，只能写 `HttpLogger::TARGET`，不能写 `Self::TARGET`。
    const TARGET: &'static str = "HTTP";
    /// 不配 `UVMETER_LOG__SINGLE_LINE_METHODS` 时只打结束那一条的方法：健康检查与 CORS 预检，没参数、不会卡。
    /// meme 的 `singleLineMethods` 还有 GET，本仓去掉了，见类型注释。
    const DEFAULT_SINGLE_LINE_METHODS: [Method; 2] = [Method::HEAD, Method::OPTIONS];
    /// 请求体、响应体都不记的路径前缀（含 `/api`），理由见类型注释。
    const OMIT_BODY_PATH_PREFIXES: [&'static str; 1] = ["/api/billing/webhooks/"];
    /// 为了记日志而读进内存的请求体上限，同 axum `Json` 提取器的默认上限（2 MiB）：
    /// 更大的请求 handler 本来就会拒，这里不读，原样交给它去回 413。
    const MAX_REQUEST_BODY_BYTES: usize = 2 * 1024 * 1024;

    /// 按配置定下只打结束那一条的方法：配了就用配置（逗号分隔、大小写不敏感，空串 = 一个都没有），没配用缺省。
    ///
    /// 方法名不合法时报错让进程起不来：配了却悄悄不生效，要等到线上翻日志才发现。
    /// 注意 HTTP 允许自定义方法，`GTE` 这种拼错的也是合法方法名，只会让名单里多一个永远碰不上的方法。
    pub fn new(config: &LogConfig) -> anyhow::Result<Self> {
        let Some(raw) = config.single_line_methods.as_deref() else {
            return Ok(Self {
                single_line_methods: Self::DEFAULT_SINGLE_LINE_METHODS.into(),
            });
        };
        let methods = raw
            .split(',')
            .map(str::trim)
            .filter(|name| !name.is_empty())
            .map(|name| {
                Method::from_bytes(name.to_ascii_uppercase().as_bytes()).with_context(|| {
                    format!("UVMETER_LOG__SINGLE_LINE_METHODS: invalid method {name:?}")
                })
            })
            .collect::<anyhow::Result<Vec<_>>>()?;
        Ok(Self {
            single_line_methods: methods.into(),
        })
    }

    /// 挂在 `axum::middleware::from_fn_with_state` 上，包住整个路由（含未匹配的兜底 404）。
    pub async fn log(State(logger): State<Self>, request: Request, next: Next) -> Response {
        let method = request.method().clone();
        let path = request.uri().path().to_owned();
        let omit_body = Self::OMIT_BODY_PATH_PREFIXES
            .iter()
            .any(|prefix| path.starts_with(prefix));
        let query = request.uri().query().and_then(LogPayload::query);
        let single_line = logger.single_line_methods.contains(&method);
        let base = [format!("method={method}"), format!("path={path}")];

        let request = if single_line {
            request
        } else {
            let (request, body) = match Self::read_request_body(request, omit_body).await {
                Ok(read) => read,
                Err(rejected) => return *rejected,
            };
            let mut parts = vec!["[Request Start]".to_owned()];
            parts.extend(base.iter().cloned());
            parts.extend(query.as_ref().map(|query| format!("query={query}")));
            parts.extend(body.map(|body| format!("body={body}")));
            info!(target: HttpLogger::TARGET, "{}", parts.join(" | "));
            request
        };

        let start = Instant::now();
        let response = next.run(request).await;
        let latency_ms = start.elapsed().as_secs_f64() * 1000.0;
        // 信封码挂在 extensions 上，要在拆响应体之前取
        let outcome = Self::outcome(&response);
        let status = response.status().as_u16();
        let (response, body) = Self::read_response_body(response, omit_body).await;

        // 标签也拼进 join（`[Request End] | method=…`），同 meme 在 Railway 上的实际输出
        let mut parts = vec!["[Request End]".to_owned()];
        parts.extend(base);
        // 有开始那条的请求 query 已记在那里，结束这条只给 HEAD / OPTIONS 记
        if single_line {
            parts.extend(query.map(|query| format!("query={query}")));
        }
        parts.push(format!("status={status}"));
        parts.push(format!("latency={latency_ms:.2}ms"));
        parts.push(outcome);
        parts.extend(body.map(|body| format!("response={body}")));
        info!(target: HttpLogger::TARGET, "{}", parts.join(" | "));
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
    const TRUNCATED: &'static str = "...(truncated)";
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

    /// 字符串值的 `code` 字段（Google 登录的一次性授权码）在原始字节里的样子：`"code"` 后跟冒号再跟引号。
    const CODE_KEY: &'static [u8] = b"\"code\"";

    /// JSON 体 → 脱敏后的一行；空体不记，不是 JSON 的只记长度（原文可能带凭证，又没有字段名可按着挡）。
    ///
    /// 先走 [`Self::raw_preview`] 的快路径，不行才完整解析（2026-12-08 用户：「我只关心性能」）。
    fn body(bytes: &[u8]) -> Option<String> {
        if bytes.is_empty() {
            return None;
        }
        Self::raw_preview(bytes).or_else(|| Some(Self::parsed_preview(bytes)))
    }

    /// 快路径：原文里压根没有可能要脱敏的字段名时，直接截前 [`Self::MAX_CHARS`] 个字符，不解析、不重新序列化。
    ///
    /// 慢路径是把整个响应体解析成 `Value`、脱敏、再整个序列化，最后只留前 1 KB——报表响应几十 KB，等于每个请求白做一遍
    /// 完整的解析加序列化。绝大多数响应（报表、列表、信封）里没有敏感字段名，都走这里，开销只剩一次小写拷贝与几次 SIMD 子串查找。
    ///
    /// 退回慢路径的情况：字节里出现任何敏感字段名片段（也会命中值里恰好含 `token` 之类的，只是多走一趟慢路径，结果仍对）；
    /// 有换行（客户端发来的格式化 JSON，慢路径会压成一行）；开头不像 JSON（慢路径会记成 `[unparsable]`，不把原文写进日志）。
    fn raw_preview(bytes: &[u8]) -> Option<String> {
        let starts_like_json = bytes
            .iter()
            .find(|byte| !byte.is_ascii_whitespace())
            .is_some_and(|byte| matches!(byte, b'{' | b'['));
        if !starts_like_json
            || memchr::memchr2(b'\n', b'\r', bytes).is_some()
            || Self::may_hold_secret(bytes)
        {
            return None;
        }
        // 1024 个字符最多 4096 字节（UTF-8 一个字符至多 4 字节）：只解码这一段，从这里截不会截到前 1024 个字符里面
        let head = &bytes[..bytes.len().min(Self::MAX_CHARS * 4)];
        let text = String::from_utf8_lossy(head);
        let mut chars = text.chars();
        let mut preview: String = chars.by_ref().take(Self::MAX_CHARS).collect();
        if chars.next().is_some() || head.len() < bytes.len() {
            preview.push_str(Self::TRUNCATED);
        }
        Some(preview)
    }

    /// 原文里有没有可能要脱敏的东西：与 [`Self::is_secret`] 同一张表，按字节查（大小写不敏感，同 `is_secret` 先转小写）。
    fn may_hold_secret(bytes: &[u8]) -> bool {
        let lower = bytes.to_ascii_lowercase();
        let named = Self::SECRET_KEY_PARTS
            .iter()
            .chain(Self::SECRET_KEYS.iter())
            .any(|needle| memchr::memmem::find(&lower, needle.as_bytes()).is_some());
        named || Self::has_string_code(&lower)
    }

    /// 有没有值是字符串的 `code` 字段（`"code": "…"`）。信封的 `code` 是数字，每个响应都有，不能一见 `"code"` 就退回慢路径。
    fn has_string_code(lower: &[u8]) -> bool {
        memchr::memmem::find_iter(lower, Self::CODE_KEY).any(|at| {
            let mut rest = lower[at + Self::CODE_KEY.len()..]
                .iter()
                .skip_while(|byte| byte.is_ascii_whitespace());
            if rest.next() != Some(&b':') {
                return false;
            }
            rest.find(|byte| !byte.is_ascii_whitespace()) == Some(&b'"')
        })
    }

    /// 慢路径：完整解析、按字段名脱敏、压成一行再截断。
    fn parsed_preview(bytes: &[u8]) -> String {
        let Ok(mut value) = serde_json::from_slice::<Value>(bytes) else {
            return format!("[unparsable, {} bytes]", bytes.len());
        };
        Self::redact(&mut value);
        Self::truncate(value.to_string())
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
        let mut chars = text.chars();
        let head: String = chars.by_ref().take(Self::MAX_CHARS).collect();
        if chars.next().is_none() {
            return text;
        }
        format!("{head}{}", Self::TRUNCATED)
    }
}
