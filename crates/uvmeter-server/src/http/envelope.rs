use axum::Json;
use axum::response::{IntoResponse, Response};
use serde::Serialize;
use uvmeter_infra::request_id::RequestId;

/// 统一响应信封 `{code, errcode?, data, message, request_id?}`，字段与前端 `@uvmeter/http-client` 的 `HttpResponse` 一一对应。
#[derive(Debug, Serialize)]
pub struct Envelope<T> {
    pub code: i32,
    /// 只在失败时出现。
    #[serde(skip_serializing_if = "Option::is_none")]
    pub errcode: Option<&'static str>,
    pub data: Option<T>,
    pub message: String,
    /// 这次请求的 id（同 meme 往 JSON 响应里注入的 `request_id`），用户报障时拿它去日志里搜这次请求。
    /// 信封都在请求作用域里造（handler / 兜底 404 都在 `RequestIdMiddleware` 之内），实际总有值；
    /// 万一在作用域外造了就不输出这个键，而不是回一个假 id。
    #[serde(skip_serializing_if = "Option::is_none")]
    pub request_id: Option<String>,
}

impl<T> Envelope<T> {
    pub fn success(data: T) -> Self {
        Self {
            code: 0,
            errcode: None,
            data: Some(data),
            message: "ok".to_owned(),
            request_id: RequestId::current(),
        }
    }

    pub fn failure(code: i32, errcode: &'static str, message: String) -> Self {
        Self {
            code,
            errcode: Some(errcode),
            data: None,
            message,
            request_id: RequestId::current(),
        }
    }
}

/// 成功响应。handler 返回 `Result<ApiOk<T>, ApiError>`，两条路都是 HTTP 200 + 信封。
#[derive(Debug)]
pub struct ApiOk<T>(pub T);

impl<T: Serialize> IntoResponse for ApiOk<T> {
    fn into_response(self) -> Response {
        Json(Envelope::success(self.0)).into_response()
    }
}
