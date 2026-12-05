use std::future::Future;
use std::time::Duration;

use anyhow::Context;
use chrono::{NaiveDate, Utc};
use sea_orm::sea_query::{Expr, ExprTrait, OnConflict};
use sea_orm::{ActiveValue, ColumnTrait, DatabaseConnection, EntityTrait, QueryFilter, TryInsertResult};
use serde::Serialize;
use serde::de::DeserializeOwned;
use sha2::{Digest, Sha256};
use tracing::error;
use uvmeter_infra::snowflake::SnowflakeGenerator;

use crate::entity::audit::{AuditedEntity, DbClock};
use crate::entity::t_report_cache::{self, Column as Rc, Entity as Cache};

/// 缓存里存的是哪种报表（`t_report_cache.report` 的取值）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CacheReport {
    Funnel,
    Retention,
}

impl CacheReport {
    fn as_str(self) -> &'static str {
        match self {
            Self::Funnel => "funnel",
            Self::Retention => "retention",
        }
    }
}

/// 一块缓存结果的身份：站点 + 报表 + 规范化的参数（哈希成 `params_hash`），以及这块结果覆盖到哪一天。
#[derive(Debug, Clone)]
pub struct CacheKey {
    site_id: String,
    report: CacheReport,
    subject_id: Option<i64>,
    /// 参数的 JSON 文本。由调用方的一个 `Serialize` 结构体生成：字段顺序固定，同样的参数一定得到同样的文本。
    params: String,
    /// 区间的最后一天：缓存里的 `data_through` 不等于它，说明区间已经往后挪了，那份结果不属于这个区间。
    data_through: NaiveDate,
}

impl CacheKey {
    /// @param params 必须带上定义的版本（如漏斗的 `updated_at`）：改了定义就对不上旧结果，不用逐个去失效。
    pub fn new(
        site_id: &str,
        report: CacheReport,
        subject_id: Option<i64>,
        params: &impl Serialize,
        data_through: NaiveDate,
    ) -> anyhow::Result<Self> {
        Ok(Self {
            site_id: site_id.to_owned(),
            report,
            subject_id,
            params: serde_json::to_string(params).context("serialize cache params")?,
            data_through,
        })
    }

    fn hash(&self) -> String {
        let mut digest = Sha256::new();
        for part in [self.site_id.as_str(), self.report.as_str(), self.params.as_str()] {
            digest.update(part.as_bytes());
            // 分隔符：避免「ab」+「c」与「a」+「bc」拼出同一串
            digest.update([0u8]);
        }
        hex::encode(digest.finalize())
    }
}

/// 取缓存的结果：有数，或者正在算（设计稿 16c「Working out … You can leave this page」）。
#[derive(Debug, Clone)]
pub enum Cached<T> {
    Ready(T),
    Computing,
}

/// 一行缓存的状态（`t_report_cache.status`）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum CacheStatus {
    Computing,
    Ready,
    Failed,
}

impl CacheStatus {
    fn as_str(self) -> &'static str {
        match self {
            Self::Computing => "computing",
            Self::Ready => "ready",
            Self::Failed => "failed",
        }
    }
}

/// 慢报表的结果缓存（系统设计 §3.6、§6.4）：16 漏斗与 17 留存共用这一份。
///
/// - 先看缓存：同一区间、够新（区间已经结束的永远够新；含今天的 5 分钟内）就直接给；
/// - 不够新：认领这一行（`ON CONFLICT … DO UPDATE … WHERE` 一条语句，多副本也只有一个认领成功），在后台任务里算，
///   请求最多等 3 秒：算完了直接给新数；没算完就先给同一区间的旧数，连旧数都没有才回「计算中」，前端 3 秒后再问；
/// - 后台任务不随请求取消（`JoinHandle` 丢掉不会停任务），算完写回这一行，下次直接读。
///
/// **与系统设计 §3.6 的出入**（记在 §15）：原设想「只缓存已结束的日子、今天现算再合并」，但漏斗的数（去重的访客、跨天的
/// 先后顺序、7 天窗口）不能按天相加，所以缓存整个区间的结果，含今天的区间 5 分钟后重算一次。
#[derive(Debug, Clone)]
pub struct ReportCache {
    db: DatabaseConnection,
    ids: SnowflakeGenerator,
}

impl ReportCache {
    /// 请求里最多等几秒（系统设计 §6.4：算不完 3 秒就转成「计算中」）。
    const WAIT: Duration = Duration::from_secs(3);
    /// 含今天的区间，结果多久算旧：今天的数一直在长，5 分钟与边缘缓存公开页的时长一致。
    const FRESH_MS: i64 = 5 * 60 * 1000;
    /// 「正在算」超过这么久还没写回，当作那个任务已经没了（进程重启、发版），允许重新认领。
    /// 留得比最慢的漏斗（90 天、Business 体量，十几秒）宽得多。
    const ABANDONED_MS: i64 = 2 * 60 * 1000;
    /// 失败后多久内不重算，直接报错：同样的参数大概率同样失败，不让轮询把库打满。
    const RETRY_AFTER_FAILURE_MS: i64 = 60 * 1000;
    /// 失败原因只留这么长（排查用，不是给前端的）。
    const MAX_ERROR_LEN: usize = 500;

    pub fn new(db: DatabaseConnection, ids: SnowflakeGenerator) -> Self {
        Self { db, ids }
    }

    /// 取 `key` 的结果；没有可用的就认领、在后台跑 `compute`，最多等 [`Self::WAIT`]。
    /// `compute` 失败时：等到了就返回那个错误，没等到就记进这一行（下次请求看到「刚失败」直接报错）。
    pub async fn get_or_compute<T, F>(&self, key: CacheKey, compute: F) -> anyhow::Result<Cached<T>>
    where
        T: Serialize + DeserializeOwned + Send + 'static,
        F: Future<Output = anyhow::Result<T>> + Send + 'static,
    {
        let hash = key.hash();
        let row = self.find(&hash).await?;
        // 比较用的是应用机器的时钟，库里的毫秒是库的时钟：差几秒只影响「5 分钟」的边界，不影响对错
        let now = Utc::now().timestamp_millis();
        let today = Utc::now().date_naive();
        if let Some(value) = row.as_ref().and_then(|row| Self::fresh(row, &key, now, today)) {
            return Ok(Cached::Ready(Self::decode(value)?));
        }
        let same_range = row.as_ref().and_then(|row| Self::same_range(row, &key));
        let fallback = || -> anyhow::Result<Cached<T>> {
            match same_range.clone() {
                Some(value) => Ok(Cached::Ready(Self::decode(value)?)),
                None => Ok(Cached::Computing),
            }
        };
        if let Some(row) = &row {
            if Self::being_computed(row, now) {
                return fallback();
            }
            if Self::failed_recently(row, now) && same_range.is_none() {
                anyhow::bail!("report {} failed recently: {}", row.id, row.error.clone().unwrap_or_default());
            }
        }
        let Some(id) = self.claim(&key, &hash).await? else {
            // 别的请求（或别的副本）刚认领了
            return fallback();
        };
        let task = tokio::spawn(self.clone().run(id, key.data_through, compute));
        match tokio::time::timeout(Self::WAIT, task).await {
            Ok(Ok(result)) => result.map(Cached::Ready),
            Ok(Err(join)) => Err(anyhow::Error::new(join).context("report task panicked")),
            Err(_) => fallback(),
        }
    }

    /// 定义改了或删了：它名下的旧结果一起软删（哈希里带版本，旧行本来就读不到了，这里是收拾，免得越积越多）。
    pub async fn forget(&self, subject_id: i64) -> anyhow::Result<()> {
        Cache::soft_delete()
            .filter(Rc::SubjectId.eq(subject_id))
            .exec(&self.db)
            .await
            .with_context(|| format!("forget cached reports of {subject_id}"))?;
        Ok(())
    }

    /// 保留期到了（`expiry::DataExpiry`）：区间整个在 `cutoff` 之前的结果硬删（底下的访问已经删了，汇总的数也不再留）。
    /// 硬删是「只软删」的例外，理由同 `MonthlyPartitionMaintainer::prune`。还没算出过结果的行（`data_through` 为空）不动。
    /// @returns 删掉的行数
    pub async fn expire(&self, cutoff: NaiveDate) -> anyhow::Result<u64> {
        let result = Cache::delete_many()
            .filter(Rc::DataThrough.lt(cutoff))
            .exec(&self.db)
            .await
            .context("delete expired cached reports")?;
        Ok(result.rows_affected)
    }

    /// 后台任务：算、写回、把结果交给还在等的请求。写回只按主键更新活着的行：算到一半定义被删了，就什么也不写。
    async fn run<T, F>(self, id: i64, data_through: NaiveDate, compute: F) -> anyhow::Result<T>
    where
        T: Serialize,
        F: Future<Output = anyhow::Result<T>>,
    {
        let value = match compute.await {
            Ok(value) => value,
            Err(err) => {
                error!(error = ?err, cache_id = id, "compute cached report failed");
                if let Err(write) = self.write_failed(id, &err).await {
                    error!(error = ?write, cache_id = id, "record cached report failure failed");
                }
                return Err(err);
            }
        };
        let payload = serde_json::to_value(&value).context("serialize cached report")?;
        self.write_ready(id, payload, data_through).await?;
        Ok(value)
    }

    async fn find(&self, hash: &str) -> anyhow::Result<Option<t_report_cache::Model>> {
        Cache::find()
            .filter(Rc::ParamsHash.eq(hash))
            .filter(Cache::alive())
            .one(&self.db)
            .await
            .with_context(|| format!("find cached report {hash}"))
    }

    /// 认领：没有这一行就插一行「computing」；有但没人在算（不是 computing，或 computing 已经太久）就改成 computing。
    /// 返回认领到的行 id；别人正在算时返回 `None`。一条语句完成，两个请求同时来也只有一个拿到。
    async fn claim(&self, key: &CacheKey, hash: &str) -> anyhow::Result<Option<i64>> {
        let row = t_report_cache::ActiveModel {
            id: ActiveValue::Set(self.ids.next_id()),
            site_id: ActiveValue::Set(key.site_id.clone()),
            report: ActiveValue::Set(key.report.as_str().to_owned()),
            subject_id: ActiveValue::Set(key.subject_id),
            params_hash: ActiveValue::Set(hash.to_owned()),
            status: ActiveValue::Set(CacheStatus::Computing.as_str().to_owned()),
            ..Default::default()
        };
        // DO UPDATE 的 WHERE 里要用带表名的列：不带表名会与 EXCLUDED 伪表的同名列混淆
        let existing = |column: Rc| Expr::col((Cache, column));
        let idle = existing(Rc::Status)
            .ne(CacheStatus::Computing.as_str())
            .or(existing(Rc::UpdatedAt).lt(DbClock::now_ms().sub(Self::ABANDONED_MS)));
        // 冲突目标带上部分唯一索引的谓词（`t_report_cache_params_hash_key` 只管未删除的行），PG 才认得出用哪个索引。
        // 0 必须内联成常量（`Expr::Constant`）：写成绑定参数 `deleted_at = $1`，PG 推不出它蕴含索引的谓词，直接报「没有匹配的唯一约束」
        let on_conflict = OnConflict::column(Rc::ParamsHash)
            .target_and_where(Expr::col(Rc::DeletedAt).eq(Expr::Constant(Cache::ALIVE.into())))
            .value(Rc::Status, CacheStatus::Computing.as_str())
            .value(Rc::UpdatedAt, DbClock::now_ms())
            .action_and_where(idle)
            .to_owned();
        let inserted = Cache::insert(row)
            .on_conflict(on_conflict)
            // TryInsert：DO UPDATE 的 WHERE 不成立时没有返回行，得到 Conflicted 而不是错误
            .try_insert()
            .exec_with_returning(&self.db)
            .await
            .with_context(|| format!("claim cached report {hash}"))?;
        Ok(match inserted {
            TryInsertResult::Inserted(model) => Some(model.id),
            TryInsertResult::Empty | TryInsertResult::Conflicted => None,
        })
    }

    async fn write_ready(&self, id: i64, payload: serde_json::Value, data_through: NaiveDate) -> anyhow::Result<()> {
        let changes = t_report_cache::ActiveModel {
            status: ActiveValue::Set(CacheStatus::Ready.as_str().to_owned()),
            payload: ActiveValue::Set(Some(payload)),
            data_through: ActiveValue::Set(Some(data_through)),
            error: ActiveValue::Set(None),
            ..Default::default()
        };
        Cache::touched(Cache::update_many())
            .set(changes)
            .col_expr(Rc::ComputedAt, DbClock::now_ms())
            .filter(Rc::Id.eq(id))
            .filter(Cache::alive())
            .exec(&self.db)
            .await
            .with_context(|| format!("write cached report {id}"))?;
        Ok(())
    }

    /// 记失败，保留上一份结果（下次同一区间还能先给旧数）。
    async fn write_failed(&self, id: i64, err: &anyhow::Error) -> anyhow::Result<()> {
        let message: String = format!("{err:#}").chars().take(Self::MAX_ERROR_LEN).collect();
        let changes = t_report_cache::ActiveModel {
            status: ActiveValue::Set(CacheStatus::Failed.as_str().to_owned()),
            error: ActiveValue::Set(Some(message)),
            ..Default::default()
        };
        Cache::touched(Cache::update_many())
            .set(changes)
            .filter(Rc::Id.eq(id))
            .filter(Cache::alive())
            .exec(&self.db)
            .await
            .with_context(|| format!("record failure of cached report {id}"))?;
        Ok(())
    }

    /// 同一区间、且够新的结果：区间已经结束（最后一天早于今天）的数不会再变，一直够新；含今天的 5 分钟内算够新。
    fn fresh(row: &t_report_cache::Model, key: &CacheKey, now: i64, today: NaiveDate) -> Option<serde_json::Value> {
        let value = Self::same_range(row, key)?;
        let settled = key.data_through < today;
        (settled || now - row.computed_at < Self::FRESH_MS).then_some(value)
    }

    /// 同一区间的结果（不管新旧）。区间往后挪过的不算：那是另一段日子的数。
    fn same_range(row: &t_report_cache::Model, key: &CacheKey) -> Option<serde_json::Value> {
        if row.data_through != Some(key.data_through) {
            return None;
        }
        row.payload.clone()
    }

    fn being_computed(row: &t_report_cache::Model, now: i64) -> bool {
        row.status == CacheStatus::Computing.as_str() && now - row.updated_at < Self::ABANDONED_MS
    }

    fn failed_recently(row: &t_report_cache::Model, now: i64) -> bool {
        row.status == CacheStatus::Failed.as_str() && now - row.updated_at < Self::RETRY_AFTER_FAILURE_MS
    }

    fn decode<T: DeserializeOwned>(value: serde_json::Value) -> anyhow::Result<T> {
        serde_json::from_value(value).context("decode cached report")
    }
}
