use std::time::Duration;

use anyhow::Context;
use chrono::{Datelike, Months, NaiveDate, Utc};
use tracing::{error, info};

use crate::infra::partition::MonthlyPartitionMaintainer;
use crate::modules::auth::auth_housekeeping::AuthHousekeeping;
use crate::modules::report::report_cache::ReportCache;
use crate::modules::visit::visit_projector::VisitProjector;

/// 按保留期删过期数据：事件与访问的整月分区 → 首访表 → 报表缓存。顺序有依赖：首访要按**留下的**访问重算，所以分区先删。
///
/// 起点 = 本月 1 日往前 [`Self::KEEP_MONTHS`] 个月：一个月的数据在它整月都满 24 个月之后的那个 1 日删，
/// 所以每条数据至少留 24 个月、最多约 25 个月。公开页承诺的是「kept for 24 months」，宁可多留几天也不提前删。
///
/// 每天在消费进程里跑一次（`uvmeter all` / `uvmeter consume`），也可以 `uvmeter expire-data` 手动跑一次。
/// 每一步都能重跑：中途失败，下一次接着删。多副本同时跑只是把同样的删除做两遍（`DROP … IF EXISTS`、DELETE 本身幂等），不另加锁。
///
/// 不在这里的：注销账号后 30 天内删除账号与站点（条款「Closing your account」），那是账号域的事，不按日期删。
///
/// 顺带跑登录域的清理（`AuthHousekeeping`：过期的邮件链接、旧的限频记录）：同是每天一次的硬删，共用这一个定时任务，
/// 删什么的规则留在登录域。
#[derive(Debug, Clone)]
pub struct DataExpiry {
    partitions: MonthlyPartitionMaintainer,
    visits: VisitProjector,
    cache: ReportCache,
    auth: AuthHousekeeping,
}

impl DataExpiry {
    /// 保留几个月：所有套餐统一（2026-12-03 用户定「2 可以」，见价格页与隐私政策）。改它要同版改那两页。
    const KEEP_MONTHS: u32 = 24;
    /// 多久检查一次。起点每月才挪一次，一天一次足够；进程重启时立刻先跑一次。
    const CHECK_INTERVAL: Duration = Duration::from_secs(24 * 60 * 60);

    pub fn new(
        partitions: MonthlyPartitionMaintainer,
        visits: VisitProjector,
        cache: ReportCache,
        auth: AuthHousekeeping,
    ) -> Self {
        Self {
            partitions,
            visits,
            cache,
            auth,
        }
    }

    /// 删一遍早于今天对应起点的数据。
    pub async fn run(&self) -> anyhow::Result<()> {
        let cutoff = Self::cutoff(Utc::now().date_naive())?;
        let pruned = self.partitions.prune(cutoff).await?;
        let firsts = self.visits.expire_firsts(cutoff).await?;
        let cached = self.cache.expire(cutoff).await?;
        let auth = self.auth.run().await?;
        info!(
            cutoff = %cutoff,
            partitions = ?pruned.dropped,
            default_rows = pruned.default_rows,
            firsts_deleted = firsts.deleted,
            firsts_recomputed = firsts.recomputed,
            cached_reports = cached,
            auth_tokens = auth.tokens,
            auth_throttle = auth.throttle,
            "expired data deleted"
        );
        Ok(())
    }

    /// 在后台每天跑一次。失败只记日志：不能因为清理失败拖垮消费，下一天会再试。
    pub fn spawn_daily(self) {
        tokio::spawn(async move {
            let mut ticker = tokio::time::interval(Self::CHECK_INTERVAL);
            loop {
                ticker.tick().await;
                if let Err(err) = self.run().await {
                    error!(error = ?err, "delete expired data failed");
                }
            }
        });
    }

    /// 早于这一天（某月 1 日）的数据过期。
    fn cutoff(today: NaiveDate) -> anyhow::Result<NaiveDate> {
        NaiveDate::from_ymd_opt(today.year(), today.month(), 1)
            .and_then(|month| month.checked_sub_months(Months::new(Self::KEEP_MONTHS)))
            .context("compute retention cutoff")
    }
}
