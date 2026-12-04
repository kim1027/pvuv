use std::collections::BTreeSet;

use anyhow::Context;
use chrono::{Duration, NaiveDate};
use sea_orm::sea_query::{Expr, ExprTrait, Query};
use sea_orm::{DatabaseConnection, EntityTrait, FromQueryResult, QueryFilter};
use tracing::info;
use uvmeter_core::classify::device::DeviceClassifier;
use uvmeter_core::page::referrer_host::ReferrerHost;

use crate::entity::audit::AuditedEntity;
use crate::entity::t_events::{Column as Ev, Entity as Events};
use crate::infra::sql::SqlQuery;
use crate::modules::event::user_agent::UserAgentReader;
use crate::modules::visit::domain::VisitKey;
use crate::modules::visit::visit_projector::VisitProjector;

/// 一种 UA + 屏宽组合（浏览器 / 系统 / 设备只由这两样决定）。
#[derive(Debug, FromQueryResult)]
struct UaWidth {
    user_agent: Option<String>,
    screen_width: Option<i32>,
}

/// 一种来源 + 本页主机组合（来源主机只由这两样决定）。
#[derive(Debug, FromQueryResult)]
struct ReferrerPage {
    referrer: Option<String>,
    hostname: String,
}

#[derive(Debug, FromQueryResult)]
struct SessionOfDay {
    site_id: String,
    session_id: String,
}

/// `uvmeter rebuild-derived`：给存量事件补报表维度列，再按天重算派生表（系统设计 §8）。
///
/// 维度列用的是消费端同一套规则（`ReferrerHost`、`UserAgentReader`、`DeviceClassifier`），派生表用同一个 `VisitProjector`，
/// 所以回填与线上写入的结果一致、可以反复跑。维度列按「不同取值」批量 UPDATE（一天里不同的 UA 与来源只有几百种），
/// 不逐行改。上线顺序：迁移 → 发新消费端 → 对上线前的日子跑本命令；与消费并行不冲突（重算本就幂等）。
pub struct DerivedRebuilder {
    db: DatabaseConnection,
    user_agents: UserAgentReader,
    projector: VisitProjector,
}

impl DerivedRebuilder {
    /// 一次重算多少个访问：`IN ((site, session), …)` 的元组数，绑定参数 = 2 × 它。
    const SESSIONS_PER_CHUNK: usize = 500;

    pub fn new(db: DatabaseConnection, user_agents: UserAgentReader, projector: VisitProjector) -> Self {
        Self {
            db,
            user_agents,
            projector,
        }
    }

    /// 逐天处理 `[from, to]`（UTC）。`site_id` 为空时处理这些天里有事件的所有站点。
    pub async fn run(&self, site_id: Option<&str>, from: NaiveDate, to: NaiveDate) -> anyhow::Result<()> {
        anyhow::ensure!(from <= to, "--from must not be after --to");
        let mut day = from;
        while day <= to {
            let dims = self.backfill_dimensions(site_id, day).await?;
            let visits = self.rebuild_visits(site_id, day).await?;
            info!(%day, dims, visits, "derived data rebuilt");
            day += Duration::days(1);
        }
        Ok(())
    }

    /// 补 `referrer_host`、`browser*`、`os*`、`device`。返回执行的 UPDATE 条数（不同取值的组合数）。
    async fn backfill_dimensions(&self, site_id: Option<&str>, day: NaiveDate) -> anyhow::Result<usize> {
        let ua_widths: Vec<UaWidth> = self
            .distinct(Query::select().columns([Ev::UserAgent, Ev::ScreenWidth]).distinct().from(Events), site_id, day)
            .await
            .context("distinct user agents")?;
        for UaWidth { user_agent, screen_width } in &ua_widths {
            let read = self.user_agents.read(user_agent.as_deref());
            let device = DeviceClassifier::classify(*screen_width, user_agent.as_deref()).map(|d| d.as_str());
            let update = Events::update_many()
                .col_expr(Ev::Browser, Expr::val(read.browser))
                .col_expr(Ev::BrowserVersion, Expr::val(read.browser_version))
                .col_expr(Ev::Os, Expr::val(read.os))
                .col_expr(Ev::OsVersion, Expr::val(read.os_version))
                .col_expr(Ev::Device, Expr::val(device))
                .filter(Self::same(Ev::UserAgent, user_agent.as_deref()))
                .filter(Self::same_width(*screen_width));
            Self::scoped(update, site_id, day).exec(&self.db).await.context("update browser / os / device")?;
        }

        let referrers: Vec<ReferrerPage> = self
            .distinct(Query::select().columns([Ev::Referrer, Ev::Hostname]).distinct().from(Events), site_id, day)
            .await
            .context("distinct referrers")?;
        for ReferrerPage { referrer, hostname } in &referrers {
            let host = ReferrerHost::of(referrer.as_deref(), hostname);
            let update = Events::update_many()
                .col_expr(Ev::ReferrerHost, Expr::val(host))
                .filter(Self::same(Ev::Referrer, referrer.as_deref()))
                .filter(Expr::col(Ev::Hostname).eq(hostname.as_str()));
            Self::scoped(update, site_id, day).exec(&self.db).await.context("update referrer host")?;
        }
        Ok(ua_widths.len() + referrers.len())
    }

    /// 这一天的全部访问分批交给 `VisitProjector` 重算。返回访问数。
    async fn rebuild_visits(&self, site_id: Option<&str>, day: NaiveDate) -> anyhow::Result<usize> {
        let sessions: Vec<SessionOfDay> = self
            .distinct(Query::select().columns([Ev::SiteId, Ev::SessionId]).distinct().from(Events), site_id, day)
            .await
            .context("distinct sessions")?;
        for chunk in sessions.chunks(Self::SESSIONS_PER_CHUNK) {
            let keys: BTreeSet<VisitKey> = chunk
                .iter()
                .map(|s| VisitKey {
                    site_id: s.site_id.clone(),
                    session_id: s.session_id.clone(),
                    day,
                })
                .collect();
            self.projector.refresh(&keys).await?;
        }
        Ok(sessions.len())
    }

    /// 在这一天（与站点）范围内取不同取值。
    async fn distinct<T: FromQueryResult>(
        &self,
        query: &mut sea_orm::sea_query::SelectStatement,
        site_id: Option<&str>,
        day: NaiveDate,
    ) -> anyhow::Result<Vec<T>> {
        let (start, end) = Self::day_range(day);
        query
            .and_where(Expr::col(Ev::Ts).gte(start))
            .and_where(Expr::col(Ev::Ts).lt(end))
            .and_where(Events::alive());
        if let Some(site) = site_id {
            query.and_where(Expr::col(Ev::SiteId).eq(site));
        }
        Ok(SqlQuery::fetch_all(&self.db, &*query).await?)
    }

    /// 给批量 UPDATE 加上这一天（与站点）的范围：带上 `ts` 范围才能裁剪到一个月分区。
    fn scoped(update: sea_orm::UpdateMany<Events>, site_id: Option<&str>, day: NaiveDate) -> sea_orm::UpdateMany<Events> {
        let (start, end) = Self::day_range(day);
        let update = update.filter(Expr::col(Ev::Ts).gte(start)).filter(Expr::col(Ev::Ts).lt(end));
        match site_id {
            Some(site) => update.filter(Expr::col(Ev::SiteId).eq(site)),
            None => update,
        }
    }

    /// `col = v`，`v` 为空时 `col IS NULL`（`= NULL` 永远不成立）。
    fn same(column: Ev, value: Option<&str>) -> Expr {
        match value {
            Some(v) => Expr::col(column).eq(v),
            None => Expr::col(column).is_null(),
        }
    }

    fn same_width(width: Option<i32>) -> Expr {
        match width {
            Some(w) => Expr::col(Ev::ScreenWidth).eq(w),
            None => Expr::col(Ev::ScreenWidth).is_null(),
        }
    }

    fn day_range(day: NaiveDate) -> (chrono::DateTime<chrono::Utc>, chrono::DateTime<chrono::Utc>) {
        let start = day.and_hms_opt(0, 0, 0).unwrap_or_default().and_utc();
        (start, start + Duration::days(1))
    }
}
