use crate::http::error::ApiError;

/// 工具域的业务错误（码段 `x51`）。
#[derive(Debug, Clone, Copy)]
pub enum ToolError {
    /// 不是能解析出主机的链接，或超过长度上限。前端据此显示「page address not valid」，不区分两种原因。
    UrlInvalid,
}

impl From<ToolError> for ApiError {
    fn from(err: ToolError) -> Self {
        match err {
            ToolError::UrlInvalid => ApiError::business(40051, "ERR_TOOL_URL_INVALID", "That page address isn't valid."),
        }
    }
}
