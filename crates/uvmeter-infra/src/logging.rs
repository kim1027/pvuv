use std::fmt;

use chrono::Utc;
use serde_json::{Map, Value, json};
use tracing::field::{Field, Visit};
use tracing::{Event, Level, Subscriber};
use tracing_subscriber::EnvFilter;
use tracing_subscriber::fmt::format::Writer;
use tracing_subscriber::fmt::{FmtContext, FormatEvent, FormatFields, FormattedFields};
use tracing_subscriber::registry::LookupSpan;

use crate::request_id::RequestId;

/// 进程日志的输出格式，照 meme 的 `@meme/logger`（2026-12-04 用户：「日志格式调整为 meme 项目的日志格式」）。
///
/// - **pretty**（开发与线上都用）：`2026-12-04 02:06:16 [WARN] [PaymentEventService] waffo webhook rejected {"reason":"…"}`，
///   级别与正文按级别着色，结构化字段以紧凑 JSON 跟在同一行（meme 的 `devWrite` 是另起几行缩进，见 `write_pretty`）；
///   请求里打的日志在级别后面多一格 `[请求 id]`。不是终端也照样输出 ANSI 颜色码：Railway 按颜色码渲染；
/// - **json**（备用，线上不再用）：一行一个 JSON `{"time","level","context","msg","requestId"?,"data"}`（照 meme logger 代码里的
///   生产分支）。`level` 写字符串（`"warn"`）而不是 pino 的数字（`40`），Railway 的日志面板只认字符串级别。
///
/// 线上为什么也用 pretty（2026-12-08 用户对比两边的 Railway 日志）：meme 的 logger 代码里生产走 pino JSON，可它在 Railway 上
/// **实际**打出来的是 pretty（带颜色、`[INFO] [request id] [HTTP]` 都在正文里）。本仓线上曾设成 json，Railway 拿到 JSON 会把级别吃掉、
/// request id 挪进字段、正文不着色，看起来跟 meme 两样。照抄的是看得到的行为，不是那段没生效的代码。
///
/// 选择由环境变量 `UVMETER_LOG__FORMAT`（`pretty` / `json`，缺省 pretty）决定，在读配置文件**之前**就要定下来
/// （配置加载失败也得按这个格式报出来），所以不进 `AppConfig`；生产镜像不设它。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LogFormat {
    Pretty,
    Json,
}

impl LogFormat {
    const ENV: &'static str = "UVMETER_LOG__FORMAT";

    /// 认不出的取值按 pretty：日志格式写错不该让进程起不来。
    pub fn from_env() -> Self {
        match std::env::var(Self::ENV).map(|value| value.trim().to_ascii_lowercase()) {
            Ok(value) if value == "json" => Self::Json,
            _ => Self::Pretty,
        }
    }
}

/// 装上全局日志：`RUST_LOG` 过滤（没设时用 `default_filter`）+ [`LogLayout`] 排版 + 后台线程写 stdout。
///
/// 为什么不直接写 stdout（2026-12-08 用户：「我只关心性能」）：tracing 默认在打日志的线程上加锁同步写，
/// 占着 tokio 的工作线程等 IO；每个请求至少一条带响应体的日志，Railway 的日志管道一慢就直接拖慢请求。
/// 现在日志排好版进内存队列，由 `tracing-appender` 的后台线程去写，请求线程只付排版的钱。
pub struct Logging;

impl Logging {
    /// 返回的 guard 要一直拿到进程退出（`App::run` 里绑在局部变量上）：它被丢弃时会把队列里剩下的日志写完。
    /// 提前丢掉它，之后的日志就没了；正常退出与 `run` 报错返回都会先丢它，日志不丢。
    pub fn init(default_filter: &str) -> LogGuard {
        let filter =
            EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new(default_filter));
        // lossy(false)：队列满了（缺省 128k 条，只会是 stdout 卡死了）就退回阻塞等写，而不是悄悄丢日志——
        // 丢掉的偏偏是出事那几秒的日志，排障时最要命
        let (writer, guard) = tracing_appender::non_blocking::NonBlockingBuilder::default()
            .lossy(false)
            .finish(std::io::stdout());
        tracing_subscriber::fmt()
            .with_env_filter(filter)
            .with_writer(writer)
            .event_format(LogLayout::new(LogFormat::from_env()))
            .init();
        LogGuard { _worker: guard }
    }
}

/// 后台写日志线程的守卫，见 [`Logging::init`]。
#[must_use = "丢弃即停止写日志：绑到一直活到进程退出的变量上"]
pub struct LogGuard {
    /// 只为持有到退出，不会被读
    _worker: tracing_appender::non_blocking::WorkerGuard,
}

/// 一条事件的排版（`tracing_subscriber` 的 `FormatEvent`）。
#[derive(Debug, Clone, Copy)]
pub struct LogLayout {
    format: LogFormat,
}

impl LogLayout {
    pub fn new(format: LogFormat) -> Self {
        Self { format }
    }

    /// meme 的开发格式，但**一条一行**：字段以紧凑 JSON 跟在正文后面。
    /// 原实现（meme 的 `devWrite`）把字段缩进成多行 JSON；本仓改成一行（2026-12-04 用户），翻 `docker logs`、grep 时一条就是一行。
    /// 时间用 UTC（库里、接口上的时刻都是 UTC，日志对得上；容器本来也是 UTC）。
    fn write_pretty(
        writer: &mut Writer<'_>,
        level: Level,
        context: &str,
        record: &LogRecord,
    ) -> fmt::Result {
        let ansi = writer.has_ansi_escapes();
        let color = LogColor::of(level);
        let paint = |text: &str| {
            if ansi {
                format!("{color}{text}{}", LogColor::RESET)
            } else {
                text.to_owned()
            }
        };
        let time = Utc::now().format("%Y-%m-%d %H:%M:%S");
        // 请求 id 夹在级别与 context 之间，同 meme 的 `devWrite`（`[INFO] [rid] [Context]`）
        let rid = record
            .request_id
            .as_deref()
            .map(|id| format!("[{id}] "))
            .unwrap_or_default();
        write!(
            writer,
            "{time} [{}] {rid}[{context}] {}",
            paint(level.as_str()),
            paint(&record.message)
        )?;
        if !record.data.is_empty() {
            write!(writer, " {}", Value::Object(record.data.clone()))?;
        }
        writeln!(writer)
    }

    fn write_json(
        writer: &mut Writer<'_>,
        level: Level,
        context: &str,
        record: LogRecord,
    ) -> fmt::Result {
        let mut line = json!({
            "time": Utc::now().format("%Y-%m-%dT%H:%M:%S%.3fZ").to_string(),
            "level": level.as_str().to_ascii_lowercase(),
            "context": context,
            "msg": record.message,
        });
        // 键名照 meme 生产输出的 `requestId`（这是日志，不是前后端 wire 字段，不受 snake_case 约束）；
        // Railway 上按它检索一次请求的全部日志
        if let Some(id) = record.request_id {
            line["requestId"] = Value::String(id);
        }
        if !record.data.is_empty() {
            line["data"] = Value::Object(record.data);
        }
        writeln!(writer, "{line}")
    }
}

impl<S, N> FormatEvent<S, N> for LogLayout
where
    S: Subscriber + for<'a> LookupSpan<'a>,
    N: for<'a> FormatFields<'a> + 'static,
{
    fn format_event(
        &self,
        ctx: &FmtContext<'_, S, N>,
        mut writer: Writer<'_>,
        event: &Event<'_>,
    ) -> fmt::Result {
        let metadata = event.metadata();
        let mut record = LogRecord {
            request_id: RequestId::current(),
            ..LogRecord::default()
        };
        event.record(&mut record);
        // 所在 span 的字段（如 TraceLayer 的 `request{method=… uri=…}`）：出错时要知道是哪个请求
        if let Some(scope) = ctx.event_scope() {
            let spans: Vec<String> = scope
                .from_root()
                .map(|span| {
                    let extensions = span.extensions();
                    match extensions
                        .get::<FormattedFields<N>>()
                        .filter(|fields| !fields.is_empty())
                    {
                        Some(fields) => format!("{}{{{fields}}}", span.name()),
                        None => span.name().to_owned(),
                    }
                })
                .collect();
            record
                .data
                .insert("span".to_owned(), Value::String(spans.join(":")));
        }
        let context = LogContext::of(metadata.target());
        match self.format {
            LogFormat::Pretty => {
                Self::write_pretty(&mut writer, *metadata.level(), &context, &record)
            }
            LogFormat::Json => Self::write_json(&mut writer, *metadata.level(), &context, record),
        }
    }
}

/// 一条事件的正文与字段。
#[derive(Debug, Default)]
struct LogRecord {
    message: String,
    data: Map<String, Value>,
    /// 打这条日志时所在请求的 id（[`RequestId`]）；请求之外为空。
    request_id: Option<String>,
}

impl LogRecord {
    /// 经 `tracing-log` 转进来的 `log` 记录会带这几个字段，信息已在 target 里，不重复打。
    const LOG_BRIDGE_PREFIX: &'static str = "log.";

    fn put(&mut self, field: &Field, value: Value) {
        if field.name() == "message" {
            self.message = match value {
                Value::String(text) => text,
                other => other.to_string(),
            };
            return;
        }
        if field.name().starts_with(Self::LOG_BRIDGE_PREFIX) {
            return;
        }
        self.data.insert(field.name().to_owned(), value);
    }
}

impl Visit for LogRecord {
    fn record_str(&mut self, field: &Field, value: &str) {
        self.put(field, Value::String(value.to_owned()));
    }

    fn record_i64(&mut self, field: &Field, value: i64) {
        self.put(field, json!(value));
    }

    fn record_u64(&mut self, field: &Field, value: u64) {
        self.put(field, json!(value));
    }

    fn record_f64(&mut self, field: &Field, value: f64) {
        self.put(field, json!(value));
    }

    fn record_bool(&mut self, field: &Field, value: bool) {
        self.put(field, json!(value));
    }

    /// `%x` 与 `?x` 都走这里（`%` 包了一层 Display，打出来就是 Display 的结果）。
    fn record_debug(&mut self, field: &Field, value: &dyn fmt::Debug) {
        self.put(field, Value::String(format!("{value:?}")));
    }
}

/// `[Context]` 那一格：meme 写的是类名，这里由日志的 target（模块路径）推出来，不必每条日志手写。
///
/// - 本仓的 crate（`uvmeter`、`uvmeter_infra`、`uvmeter_core`）：取最后一段转大驼峰；最后一段是单个词
///   （`service`、`server`、`kv`）时连上一段，免得一屏都是 `[Service]` —— `modules::site::service` → `SiteService`、
///   `http::server` → `HttpServer`、`billing::payment_event_service` → `PaymentEventService`、`uvmeter_infra::snowflake` → `Snowflake`；
/// - 第三方库：只取 crate 名（`sea_orm_migration`、`tower_http`），它们的内部模块名对读日志没用。
struct LogContext;

impl LogContext {
    const OWN_CRATES: [&'static str; 3] = ["uvmeter", "uvmeter_infra", "uvmeter_core"];

    fn of(target: &str) -> String {
        let segments: Vec<&str> = target.split("::").collect();
        let Some((&krate, rest)) = segments.split_first() else {
            return target.to_owned();
        };
        if !Self::OWN_CRATES.contains(&krate) {
            return krate.to_owned();
        }
        let Some((&last, parents)) = rest.split_last() else {
            return Self::pascal(krate);
        };
        match parents.last() {
            Some(parent) if !last.contains('_') => {
                format!("{}{}", Self::pascal(parent), Self::pascal(last))
            }
            _ => Self::pascal(last),
        }
    }

    fn pascal(snake: &str) -> String {
        snake
            .split('_')
            .filter(|word| !word.is_empty())
            .map(|word| {
                let mut chars = word.chars();
                chars
                    .next()
                    .map(|first| first.to_ascii_uppercase().to_string() + chars.as_str())
                    .unwrap_or_default()
            })
            .collect()
    }
}

/// 级别颜色，同 meme（ERROR 红、WARN 黄、INFO 绿、DEBUG 蓝、TRACE 灰）。
struct LogColor;

impl LogColor {
    const RESET: &'static str = "\x1b[39m";

    fn of(level: Level) -> &'static str {
        match level {
            Level::ERROR => "\x1b[31m",
            Level::WARN => "\x1b[33m",
            Level::INFO => "\x1b[32m",
            Level::DEBUG => "\x1b[34m",
            Level::TRACE => "\x1b[90m",
        }
    }
}
