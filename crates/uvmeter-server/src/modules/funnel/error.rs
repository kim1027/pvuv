use crate::http::error::ApiError;

/// 漏斗域的业务错误（码段 `x42`，紧接目标的 `x41`）。
#[derive(Debug, Clone)]
pub enum FunnelError {
    /// 漏斗不存在、已删除，或不在这个站点下。
    NotFound,
    /// 站内已有同名漏斗（不分大小写）。文案照设计稿 M5（Name taken），前端原样显示在名字输入框下面。
    NameTaken(String),
}

impl From<FunnelError> for ApiError {
    fn from(err: FunnelError) -> Self {
        match err {
            FunnelError::NotFound => ApiError::business(40442, "ERR_FUNNEL_NOT_FOUND", "Funnel not found."),
            FunnelError::NameTaken(name) => ApiError::business(
                40042,
                "ERR_FUNNEL_NAME_TAKEN",
                format!("You already have a funnel called “{name}”. Pick another name."),
            ),
        }
    }
}
