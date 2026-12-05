use anyhow::Context;
use chrono::DateTime;
use sea_orm::{ActiveValue, ColumnTrait, DatabaseConnection, DbErr, EntityTrait, QueryFilter, QueryOrder, SqlErr};
use tracing::warn;
use uvmeter_infra::snowflake::SnowflakeGenerator;

use crate::entity::audit::AuditedEntity;
use crate::entity::t_funnels;
use crate::modules::funnel::domain::{Funnel, FunnelDraft, FunnelStep, FunnelWithin};

/// 写一个漏斗的结果。重名不是异常：唯一索引 `t_funnels_site_name_key` 挡下来，由服务层转成业务码（同 `GoalSaved`）。
#[derive(Debug)]
pub enum FunnelSaved {
    Saved(Funnel),
    NameTaken,
    NotFound,
}

/// 漏斗表（`t_funnels`）访问。所有查询都带站点与「未删除」；站点归属由服务层先查（`SiteService::require_owned`）。
#[derive(Debug, Clone)]
pub struct FunnelRepository {
    db: DatabaseConnection,
    ids: SnowflakeGenerator,
}

impl FunnelRepository {
    pub fn new(db: DatabaseConnection, ids: SnowflakeGenerator) -> Self {
        Self { db, ids }
    }

    /// 站点的全部漏斗，按创建先后（磁贴顺序）。
    pub async fn list(&self, site_id: &str) -> anyhow::Result<Vec<Funnel>> {
        let rows = t_funnels::Entity::find()
            .filter(t_funnels::Column::SiteId.eq(site_id))
            .filter(t_funnels::Entity::alive())
            .order_by_asc(t_funnels::Column::CreatedAt)
            .order_by_asc(t_funnels::Column::Id)
            .all(&self.db)
            .await
            .with_context(|| format!("list funnels of {site_id}"))?;
        Ok(rows.into_iter().map(Funnel::from).collect())
    }

    pub async fn insert(&self, site_id: &str, draft: &FunnelDraft) -> anyhow::Result<FunnelSaved> {
        let funnel = t_funnels::ActiveModel {
            id: ActiveValue::Set(self.ids.next_id()),
            site_id: ActiveValue::Set(site_id.to_owned()),
            name: ActiveValue::Set(draft.name.clone()),
            within: ActiveValue::Set(draft.within.as_str().to_owned()),
            steps: ActiveValue::Set(Self::steps_json(&draft.steps)?),
            ..Default::default()
        };
        let inserted = t_funnels::Entity::insert(funnel).exec_with_returning(&self.db).await;
        Self::outcome(inserted.map(Some)).with_context(|| format!("insert funnel into {site_id}"))
    }

    /// 改名字、范围、步骤；`updated_at` 一起刷新，它就是缓存键里的版本。
    pub async fn update(&self, site_id: &str, funnel_id: i64, draft: &FunnelDraft) -> anyhow::Result<FunnelSaved> {
        let changes = t_funnels::ActiveModel {
            name: ActiveValue::Set(draft.name.clone()),
            within: ActiveValue::Set(draft.within.as_str().to_owned()),
            steps: ActiveValue::Set(Self::steps_json(&draft.steps)?),
            ..Default::default()
        };
        let updated = t_funnels::Entity::touched(t_funnels::Entity::update_many())
            .set(changes)
            .filter(t_funnels::Column::Id.eq(funnel_id))
            .filter(t_funnels::Column::SiteId.eq(site_id))
            .filter(t_funnels::Entity::alive())
            .exec_with_returning(&self.db)
            .await;
        Self::outcome(updated.map(|rows| rows.into_iter().next())).with_context(|| format!("update funnel {funnel_id}"))
    }

    /// 软删除（事件不动，设计稿 M5b「build it again and every number comes back」）。返回是否真有一行被删。
    pub async fn delete(&self, site_id: &str, funnel_id: i64) -> anyhow::Result<bool> {
        let result = t_funnels::Entity::soft_delete()
            .filter(t_funnels::Column::Id.eq(funnel_id))
            .filter(t_funnels::Column::SiteId.eq(site_id))
            .exec(&self.db)
            .await
            .with_context(|| format!("delete funnel {funnel_id}"))?;
        Ok(result.rows_affected > 0)
    }

    fn steps_json(steps: &[FunnelStep]) -> anyhow::Result<serde_json::Value> {
        serde_json::to_value(steps).context("serialize funnel steps")
    }

    /// 写库结果 → [`FunnelSaved`]（同 `GoalRepository::outcome`：唯一约束冲突只可能是重名）。
    fn outcome(result: Result<Option<t_funnels::Model>, DbErr>) -> Result<FunnelSaved, DbErr> {
        match result {
            Ok(Some(model)) => Ok(FunnelSaved::Saved(Funnel::from(model))),
            Ok(None) => Ok(FunnelSaved::NotFound),
            Err(err) if matches!(err.sql_err(), Some(SqlErr::UniqueConstraintViolation(_))) => Ok(FunnelSaved::NameTaken),
            Err(err) => Err(err),
        }
    }
}

impl From<t_funnels::Model> for Funnel {
    fn from(model: t_funnels::Model) -> Self {
        // 步骤只由本仓储写入，读不回来只可能是手工改坏的行：记一条日志，当作没有步骤（报表里这个漏斗全是 0），不拖垮整页
        let steps = serde_json::from_value(model.steps).unwrap_or_else(|err| {
            warn!(error = ?err, funnel_id = model.id, "unreadable funnel steps");
            Vec::new()
        });
        Self {
            funnel_id: model.id.to_string(),
            name: model.name,
            within: FunnelWithin::from_db(&model.within),
            steps,
            created_at: DateTime::from_timestamp_millis(model.created_at).unwrap_or_default(),
            id: model.id,
            version: model.updated_at,
        }
    }
}
