use crate::http::error::ApiError;

/// 目标域的业务错误（码段 `x41`；40301 已作废不复用）。
#[derive(Debug, Clone)]
pub enum GoalError {
    /// 目标不存在、已删除，或不在这个站点下。
    NotFound,
    /// 站内已有同名目标（不分大小写）。文案照设计稿 M4c，前端原样显示在名字输入框下面。
    NameTaken(String),
}

impl From<GoalError> for ApiError {
    fn from(err: GoalError) -> Self {
        match err {
            GoalError::NotFound => ApiError::business(40441, "ERR_GOAL_NOT_FOUND", "Goal not found."),
            GoalError::NameTaken(name) => ApiError::business(
                40041,
                "ERR_GOAL_NAME_TAKEN",
                format!("You already have a goal called “{name}”. Pick another name."),
            ),
        }
    }
}
