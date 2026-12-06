//! 源站自己的基础设施。与业务无关的外部系统客户端（Cloudflare、Google、Waffo、雪花 ID、退出信号）在
//! `uvmeter-infra` 包里；这里只剩 PostgreSQL：它跑的是本仓的迁移（`crate::migration`，即业务表结构），离不开业务。
//! 月分区维护也在这里：它要知道哪几张表按月分区。`SqlQuery` 是各 repository 共用的查询小工具。
//! `Mailer` 是发信出口（没配发信时写日志，是本项目的开发约定）。

pub mod mailer;
pub mod partition;
pub mod postgres;
pub mod sql;
