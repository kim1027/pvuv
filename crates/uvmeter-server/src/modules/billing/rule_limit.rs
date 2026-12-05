use crate::http::error::ApiError;
use crate::modules::billing::free_beta::FreeBeta;

/// 站点上「规则」（15 目标、16 漏斗）数量的检查点（系统设计 §7）。新建目标、新建漏斗都先问它，只在这里写一次。
///
/// 内测期间不限（用户 2026-12-04「3 内测期间不限」）；内测后限不限、限多少还没定（「1 内测后再定」）。约定是新的付费 / 限额校验
/// 先看免费内测开关（`FreeBeta`）；定了之后在这里按套餐数一下，现在一律放行。
#[derive(Debug, Clone, Copy)]
pub struct RuleLimit {
    free_beta: FreeBeta,
}

impl RuleLimit {
    pub fn new(free_beta: FreeBeta) -> Self {
        Self { free_beta }
    }

    /// 还能不能再加一条。
    pub fn ensure_can_add(&self) -> Result<(), ApiError> {
        if self.free_beta.is_on() {
            return Ok(());
        }
        Ok(())
    }
}
