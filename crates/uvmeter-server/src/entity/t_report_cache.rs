use sea_orm::entity::prelude::*;

use crate::entity::audit::AuditedEntity;

/// 慢报表（16 漏斗，之后 17 留存）的结果缓存（`t_report_cache`，系统设计 §3.6）。一个参数组合一行（`params_hash` 唯一），
/// 读写都经 `ReportCache`。
#[sea_orm::model]
#[derive(Clone, Debug, PartialEq, DeriveEntityModel)]
#[sea_orm(table_name = "t_report_cache")]
pub struct Model {
    #[sea_orm(primary_key, auto_increment = false)]
    pub id: i64,
    pub site_id: String,
    /// `funnel` | `retention`。
    pub report: String,
    /// 结果属于哪一条定义（漏斗 id）；留存为 `None`。
    pub subject_id: Option<i64>,
    /// sha256(站点 + 报表 + 规范化参数)，十六进制。
    pub params_hash: String,
    /// `computing` | `ready` | `failed`（`CacheStatus`）。
    pub status: String,
    /// 与接口里那一块同形；重算期间仍是上一份。
    #[sea_orm(column_type = "JsonBinary", nullable)]
    pub payload: Option<Json>,
    /// `payload` 覆盖到的最后一天（UTC）。
    pub data_through: Option<Date>,
    /// `payload` 算完的时刻（毫秒，0 = 还没有过）。
    pub computed_at: i64,
    pub error: Option<String>,
    pub created_at: i64,
    pub updated_at: i64,
    pub deleted_at: i64,
}

impl ActiveModelBehavior for ActiveModel {}

impl AuditedEntity for Entity {
    fn updated_at() -> Column {
        Column::UpdatedAt
    }

    fn deleted_at() -> Column {
        Column::DeletedAt
    }
}
