use axum::extract::State;

use crate::http::envelope::ApiOk;
use crate::http::error::ApiError;
use crate::http::extract::ApiQuery;
use crate::http::state::AppState;
use crate::modules::tool::domain::{ChannelCheck, ChannelCheckQuery};

/// 工具接口（挂在 `/api` 下，公开：不取 `CurrentUser`，所以不要登录）。
pub struct ToolController;

impl ToolController {
    /// `GET /api/tools/channel?url=`（`/utm-builder` 的「会归到哪个渠道」）
    pub async fn channel(
        State(state): State<AppState>,
        ApiQuery(query): ApiQuery<ChannelCheckQuery>,
    ) -> Result<ApiOk<ChannelCheck>, ApiError> {
        Ok(ApiOk(state.tools.check_channel(&query.url)?))
    }
}
