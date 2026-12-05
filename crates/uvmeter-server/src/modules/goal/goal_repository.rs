use anyhow::Context;
use chrono::DateTime;
use sea_orm::{ActiveValue, ColumnTrait, DatabaseConnection, DbErr, EntityTrait, QueryFilter, QueryOrder, SqlErr};
use uvmeter_infra::snowflake::SnowflakeGenerator;

use crate::entity::audit::AuditedEntity;
use crate::entity::t_goals;
use crate::modules::goal::domain::{Goal, GoalDraft};
use crate::modules::goal::rule::GoalKind;

/// 写一个目标的结果。重名不是异常：唯一索引 `t_goals_site_name_key` 挡下来，由服务层转成 M4c 的业务码。
#[derive(Debug)]
pub enum GoalSaved {
    Saved(Goal),
    NameTaken,
    NotFound,
}

/// 目标表（`t_goals`）访问。所有查询都带站点与「未删除」；站点归属由服务层先查（`SiteService::require_owned`）。
#[derive(Debug, Clone)]
pub struct GoalRepository {
    db: DatabaseConnection,
    ids: SnowflakeGenerator,
}

impl GoalRepository {
    pub fn new(db: DatabaseConnection, ids: SnowflakeGenerator) -> Self {
        Self { db, ids }
    }

    /// 站点的全部目标，按创建先后（磁贴顺序）。
    pub async fn list(&self, site_id: &str) -> anyhow::Result<Vec<Goal>> {
        let rows = t_goals::Entity::find()
            .filter(t_goals::Column::SiteId.eq(site_id))
            .filter(t_goals::Entity::alive())
            .order_by_asc(t_goals::Column::CreatedAt)
            .order_by_asc(t_goals::Column::Id)
            .all(&self.db)
            .await
            .with_context(|| format!("list goals of {site_id}"))?;
        Ok(rows.into_iter().map(Goal::from).collect())
    }

    pub async fn find(&self, site_id: &str, goal_id: i64) -> anyhow::Result<Option<Goal>> {
        let row = t_goals::Entity::find()
            .filter(t_goals::Column::Id.eq(goal_id))
            .filter(t_goals::Column::SiteId.eq(site_id))
            .filter(t_goals::Entity::alive())
            .one(&self.db)
            .await
            .with_context(|| format!("find goal {goal_id}"))?;
        Ok(row.map(Goal::from))
    }

    pub async fn insert(&self, site_id: &str, draft: &GoalDraft) -> anyhow::Result<GoalSaved> {
        let goal = t_goals::ActiveModel {
            id: ActiveValue::Set(self.ids.next_id()),
            site_id: ActiveValue::Set(site_id.to_owned()),
            name: ActiveValue::Set(draft.name.clone()),
            kind: ActiveValue::Set(draft.rule.kind.as_str().to_owned()),
            pattern: ActiveValue::Set(draft.rule.pattern.clone()),
            revenue: ActiveValue::Set(draft.revenue),
            currency: ActiveValue::Set(draft.currency.clone()),
            ..Default::default()
        };
        let inserted = t_goals::Entity::insert(goal).exec_with_returning(&self.db).await;
        Self::outcome(inserted.map(Some)).with_context(|| format!("insert goal into {site_id}"))
    }

    /// 改名字、规则、收入设置；类型不动（`draft.rule.kind` 由服务层取自原目标）。
    pub async fn update(&self, site_id: &str, goal_id: i64, draft: &GoalDraft) -> anyhow::Result<GoalSaved> {
        let changes = t_goals::ActiveModel {
            name: ActiveValue::Set(draft.name.clone()),
            pattern: ActiveValue::Set(draft.rule.pattern.clone()),
            revenue: ActiveValue::Set(draft.revenue),
            currency: ActiveValue::Set(draft.currency.clone()),
            ..Default::default()
        };
        let updated = t_goals::Entity::touched(t_goals::Entity::update_many())
            .set(changes)
            .filter(t_goals::Column::Id.eq(goal_id))
            .filter(t_goals::Column::SiteId.eq(site_id))
            .filter(t_goals::Entity::alive())
            .exec_with_returning(&self.db)
            .await;
        Self::outcome(updated.map(|rows| rows.into_iter().next())).with_context(|| format!("update goal {goal_id}"))
    }

    /// 软删除（事件不动，加回同样的目标数字都回来）。返回是否真有一行被删。
    pub async fn delete(&self, site_id: &str, goal_id: i64) -> anyhow::Result<bool> {
        let result = t_goals::Entity::soft_delete()
            .filter(t_goals::Column::Id.eq(goal_id))
            .filter(t_goals::Column::SiteId.eq(site_id))
            .exec(&self.db)
            .await
            .with_context(|| format!("delete goal {goal_id}"))?;
        Ok(result.rows_affected > 0)
    }

    /// 写库结果 → [`GoalSaved`]：唯一约束冲突（只有名字这一个唯一索引）是重名，没有行是目标不在。
    /// 用 SeaORM 的 `DbErr::sql_err` 认冲突，不去比对错误文本。
    fn outcome(result: Result<Option<t_goals::Model>, DbErr>) -> Result<GoalSaved, DbErr> {
        match result {
            Ok(Some(model)) => Ok(GoalSaved::Saved(Goal::from(model))),
            Ok(None) => Ok(GoalSaved::NotFound),
            Err(err) if matches!(err.sql_err(), Some(SqlErr::UniqueConstraintViolation(_))) => Ok(GoalSaved::NameTaken),
            Err(err) => Err(err),
        }
    }
}

impl From<t_goals::Model> for Goal {
    fn from(model: t_goals::Model) -> Self {
        Self {
            goal_id: model.id.to_string(),
            name: model.name,
            kind: GoalKind::from_db(&model.kind),
            pattern: model.pattern,
            revenue: model.revenue,
            currency: model.currency,
            created_at: DateTime::from_timestamp_millis(model.created_at).unwrap_or_default(),
        }
    }
}
