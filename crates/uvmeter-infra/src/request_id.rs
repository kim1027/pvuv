use std::future::Future;

use rand::RngExt;

tokio::task_local! {
    /// 当前请求的 id。用 task-local 而不是 tracing span 字段：日志排版（`LogLayout`）要把它提到
    /// 顶层 `requestId`，span 字段到排版时已是格式化好的字符串，拆不出来；task-local 直接读得到。
    static CURRENT: String;
}

/// 请求 id：一次 HTTP 请求从进到出的同一个标识，串起这次请求打的全部日志，并回给前端报障用。
///
/// 照 meme 的 `RequestIdMiddleware` + `contextStore`：请求头带了就沿用，没带就生成；
/// 存在请求作用域里，调用链上任何一层打日志都不用把它一路传下去。
///
/// 只在 [`Self::scope`] 包住的 future 里有值：`tokio::spawn` 出去的任务不继承 task-local，
/// 那里的日志不带 id（目前请求里没有派生任务）。
pub struct RequestId;

impl RequestId {
    /// 客户端可携带的请求 id 头，按优先级取（同 meme）。
    pub const HEADERS: [&'static str; 2] = ["x-request-id", "x-trace-id"];
    /// 回给前端时用的响应头。
    pub const RESPONSE_HEADER: &'static str = "x-request-id";
    /// 生成的 id：16 字节随机数的十六进制（32 位），碰撞概率可忽略，又比 UUID 少一种格式。
    const BYTES: usize = 16;
    /// 沿用客户端给的 id 的长度上限：它会原样进日志，过长或带怪字符的不收，免得被拿来往日志里塞东西。
    const MAX_LEN: usize = 64;

    /// 取客户端带来的 id（按 [`Self::HEADERS`] 的顺序传进来的头值），不合格就生成一个新的。
    pub fn resolve<'a>(candidates: impl IntoIterator<Item = Option<&'a str>>) -> String {
        candidates
            .into_iter()
            .flatten()
            .map(str::trim)
            .find(|value| Self::acceptable(value))
            .map(str::to_owned)
            .unwrap_or_else(Self::generate)
    }

    /// 在请求作用域里跑 `future`：其间 [`Self::current`] 返回 `id`。
    pub async fn scope<F: Future>(id: String, future: F) -> F::Output {
        CURRENT.scope(id, future).await
    }

    /// 当前请求的 id；不在请求里（启动、队列消费、后台任务）时为 `None`。
    pub fn current() -> Option<String> {
        CURRENT.try_with(Clone::clone).ok()
    }

    fn generate() -> String {
        let mut bytes = [0u8; Self::BYTES];
        rand::rng().fill(&mut bytes);
        hex::encode(bytes)
    }

    /// 只收字母、数字、`-`、`_`、`.`：UUID、cf-ray、各家 trace id 都在这个范围里。
    fn acceptable(value: &str) -> bool {
        !value.is_empty()
            && value.len() <= Self::MAX_LEN
            && value
                .bytes()
                .all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_' | b'.'))
    }
}
