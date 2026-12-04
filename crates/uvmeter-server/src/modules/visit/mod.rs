//! 访问域：从事件派生的 `t_visits`（一次访问一行）与 `t_visitor_firsts`（一个访客一行），站点报表 11–17 的底座
//! （系统设计 `docs/design/2026-12-04-site-reports.md`）。写入只有 `VisitProjector` 一处：消费端每批调用、
//! `uvmeter rebuild-derived`（`DerivedRebuilder`）回填时调用。

pub mod domain;
pub mod rebuilder;
pub mod visit_projector;
