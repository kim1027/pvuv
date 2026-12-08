use axum::extract::Request;
use axum::http::HeaderValue;
use axum::middleware::Next;
use axum::response::Response;
use uvmeter_infra::request_id::RequestId;

/// 给每个请求定一个 id（[`RequestId`]），在它的作用域里跑完整个请求，再把 id 回给前端。
///
/// 照 meme 的 `RequestIdMiddleware`，回给前端的方式有两处：
/// - 信封里的 `request_id`（`Envelope` 造的时候自己读，见 `http/envelope.rs`）——meme 是请求结束后
///   把 JSON 响应体解析一遍再塞进去，这里不照抄：造信封时直接带上，不用再缓冲、改写一遍响应体；
/// - 响应头 `x-request-id`：信封之外的响应（非 JSON、转发层自己回的错）也能对上号，浏览器 Network 面板里直接看得到。
///
/// 必须挂在最外层：请求日志（`HttpLogger`）和 handler 里的日志都要在这个作用域里打，才带得上 id。
pub struct RequestIdMiddleware;

impl RequestIdMiddleware {
    /// 挂在 `axum::middleware::from_fn` 上。
    pub async fn handle(request: Request, next: Next) -> Response {
        let headers = request.headers();
        let id = RequestId::resolve(
            RequestId::HEADERS.map(|name| headers.get(name).and_then(|value| value.to_str().ok())),
        );
        let mut response = RequestId::scope(id.clone(), next.run(request)).await;
        // `resolve` 只放行 ASCII 字母数字与 `-_.`，一定是合法的头值；万一转换失败也只是少一个头，不影响响应
        if let Ok(value) = HeaderValue::from_str(&id) {
            response
                .headers_mut()
                .insert(RequestId::RESPONSE_HEADER, value);
        }
        response
    }
}
