use std::time::Duration;

use anyhow::Context;
use chrono::{Datelike, NaiveDate, Utc};
use sea_orm::sea_query::{Alias, Expr, ExprTrait, Func, JoinType, Query, Table};
use sea_orm::{ConnectionTrait, DatabaseConnection, FromQueryResult, TransactionTrait, Value};
use tracing::{error, info};

use crate::infra::sql::SqlQuery;

/// 一张按月 RANGE 分区的表：表名、分区键列与它的类型（边界值要同类型）。
#[derive(Debug, Clone, Copy)]
struct MonthlyTable {
    name: &'static str,
    column: &'static str,
    key: PartitionKey,
}

/// 分区表的一个子分区（从 `pg_inherits` 读出的名字）。
#[derive(Debug, FromQueryResult)]
struct PartitionName {
    name: String,
}

/// [`MonthlyPartitionMaintainer::prune`] 删了什么。
#[derive(Debug, Default)]
pub struct PrunedPartitions {
    /// DROP 掉的整月分区。
    pub dropped: Vec<String>,
    /// 各表默认分区里 DELETE 掉的行数合计。
    pub default_rows: u64,
}

#[derive(Debug, Clone, Copy)]
enum PartitionKey {
    /// TIMESTAMPTZ（`t_events.ts`）：边界是当月 1 日零点 UTC。
    Timestamp,
    /// DATE（`t_visits.day`）：边界是当月 1 日。
    Date,
}

impl PartitionKey {
    fn bound(self, month_start: NaiveDate) -> Value {
        match self {
            Self::Timestamp => month_start.and_hms_opt(0, 0, 0).unwrap_or_default().and_utc().into(),
            Self::Date => month_start.into(),
        }
    }
}

/// 维护按月分区的表（`<表名>_YYYY_MM`）：提前创建当月及之后若干个月的分区；保留期到了按整月删（[`Self::prune`]）。
///
/// 必须「提前」：一旦某月的数据先落进了默认分区，再建该月分区会失败（PG 会校验默认分区里的行），只能人工搬迁。
/// 2026-12-04 由只管 `t_events` 的 `EventPartitionMaintainer` 改成管一组表（加了 `t_visits`）：两张表的分区规则一样，
/// 只是分区键类型不同，分开写就是同一段逻辑的两份。
#[derive(Debug, Clone)]
pub struct MonthlyPartitionMaintainer {
    db: DatabaseConnection,
}

impl MonthlyPartitionMaintainer {
    /// 提前量：当月 + 后 2 个月。即使维护任务停摆两个月也不会写进默认分区。
    const MONTHS_AHEAD: u32 = 2;
    /// 后台巡检间隔。
    const CHECK_INTERVAL: Duration = Duration::from_secs(6 * 60 * 60);
    /// 按月分区的表（迁移里建了父表与 `_default` 兜底分区）。新增分区表时加在这里。
    const TABLES: &'static [MonthlyTable] = &[
        MonthlyTable { name: "t_events", column: "ts", key: PartitionKey::Timestamp },
        MonthlyTable { name: "t_visits", column: "day", key: PartitionKey::Date },
    ];
    /// DROP 分区时等父表锁最多多久（`lock_timeout`）。DROP 要拿父表的 ACCESS EXCLUSIVE 锁：排在消费的写入后面等太久，
    /// 后来的写入又全排在它后面，消费会被整个堵住。等不到就放弃，下一轮再来。
    const DROP_LOCK_TIMEOUT: &'static str = "5s";

    pub fn new(db: DatabaseConnection) -> Self {
        Self { db }
    }

    /// 确保分区存在（幂等）。
    pub async fn ensure(&self) -> anyhow::Result<()> {
        let today = Utc::now().date_naive();
        let first = NaiveDate::from_ymd_opt(today.year(), today.month(), 1).context("compute current month start")?;
        for table in Self::TABLES {
            let mut month_start = first;
            for _ in 0..=Self::MONTHS_AHEAD {
                let next_start = Self::next_month(month_start)?;
                self.create_partition(table, month_start, next_start).await?;
                month_start = next_start;
            }
        }
        Ok(())
    }

    /// 在后台按固定间隔巡检。失败只记日志：默认分区兜底，不应因此拖垮消费。
    pub fn spawn_periodic(self) {
        tokio::spawn(async move {
            let mut ticker = tokio::time::interval(Self::CHECK_INTERVAL);
            loop {
                ticker.tick().await;
                if let Err(err) = self.ensure().await {
                    error!(error = ?err, "ensure monthly partitions failed");
                }
            }
        });
    }

    async fn create_partition(&self, table: &MonthlyTable, from: NaiveDate, to: NaiveDate) -> anyhow::Result<()> {
        // 分区名 = 父表名 + 年月（父表已带 `t_` 前缀）。名字固定按月生成：IF NOT EXISTS 靠名字认出已有分区，
        // 名字一变就会去建范围重叠的新分区而失败。
        let name = format!("{}_{}", table.name, from.format("%Y_%m"));
        // DDL 不支持绑定参数，sea-query 把边界值内联成字面量；边界由日期算出，不含外部输入。
        let statement = Table::create()
            .table(Alias::new(name.as_str()))
            .if_not_exists()
            .partition_of(Alias::new(table.name))
            .values_from_to([Expr::val(table.key.bound(from))], [Expr::val(table.key.bound(to))])
            .to_owned();
        self.db
            .execute(&statement)
            .await
            .with_context(|| format!("create partition {name}"))?;
        info!(partition = %name, "monthly partition ensured");
        Ok(())
    }

    /// 删掉早于 `cutoff`（某月 1 日）的数据：整月都在它之前的分区 DROP，默认分区里早于它的行 DELETE。可反复调用。
    ///
    /// **硬删**，是库表规则「只软删」的例外：这是保留期到了的删除（调用方定保留期），软删的行还在库里，等于没删。
    /// 按整月 DROP 而不是逐行 DELETE：一条 DDL，没有几千万行的死元组与 WAL。
    /// 哪个分区早于 `cutoff` 按名字里的年月认（名字由 [`Self::create_partition`] 按固定格式生成），不去解析分区边界表达式。
    /// 不用 `DETACH PARTITION … CONCURRENTLY`（不锁父表）：有默认分区的表不能用。
    pub async fn prune(&self, cutoff: NaiveDate) -> anyhow::Result<PrunedPartitions> {
        let mut pruned = PrunedPartitions::default();
        for table in Self::TABLES {
            for partition in self.partitions(table).await? {
                let Some(month) = Self::month_of(table, &partition.name) else {
                    continue;
                };
                if Self::next_month(month)? > cutoff {
                    continue;
                }
                self.drop_partition(&partition.name).await?;
                pruned.dropped.push(partition.name);
            }
            pruned.default_rows += self.delete_default_before(table, cutoff).await?;
        }
        Ok(pruned)
    }

    async fn partitions(&self, table: &MonthlyTable) -> anyhow::Result<Vec<PartitionName>> {
        // relname 是 `name` 类型，转成 text 再读
        let query = Query::select()
            .expr_as(Expr::col(("c", "relname")).cast_as("text"), "name")
            .from_as("pg_inherits", "i")
            .join_as(JoinType::InnerJoin, "pg_class", "c", Expr::col(("c", "oid")).equals(("i", "inhrelid")))
            .join_as(JoinType::InnerJoin, "pg_class", "p", Expr::col(("p", "oid")).equals(("i", "inhparent")))
            .and_where(Expr::col(("p", "relname")).eq(table.name))
            .to_owned();
        SqlQuery::fetch_all(&self.db, &query)
            .await
            .with_context(|| format!("list partitions of {}", table.name))
    }

    /// `<表名>_YYYY_MM` → 那个月的 1 日；默认分区（`_default`）与其它名字返回 `None`。
    fn month_of(table: &MonthlyTable, partition: &str) -> Option<NaiveDate> {
        let month = partition.strip_prefix(table.name)?.strip_prefix('_')?;
        NaiveDate::parse_from_str(&format!("{month}_01"), "%Y_%m_%d").ok()
    }

    async fn drop_partition(&self, name: &str) -> anyhow::Result<()> {
        let tx = self.db.begin().await.context("begin drop partition")?;
        // 第三个参数 true = 只在本事务内生效（SET LOCAL），不影响连接池里这条连接之后的用途
        let lock_timeout = Query::select()
            .expr(Func::cust("set_config").args([
                Expr::val("lock_timeout"),
                Expr::val(Self::DROP_LOCK_TIMEOUT),
                Expr::val(true),
            ]))
            .to_owned();
        tx.execute(&lock_timeout).await.context("set lock_timeout")?;
        let drop = Table::drop().table(Alias::new(name)).if_exists().to_owned();
        tx.execute(&drop).await.with_context(|| format!("drop partition {name}"))?;
        tx.commit().await.with_context(|| format!("commit drop partition {name}"))?;
        info!(partition = %name, "expired monthly partition dropped");
        Ok(())
    }

    /// 默认分区只兜底「还没建分区的月份」，正常是空的；真有早于 `cutoff` 的行也按保留期删掉。
    async fn delete_default_before(&self, table: &MonthlyTable, cutoff: NaiveDate) -> anyhow::Result<u64> {
        let name = format!("{}_default", table.name);
        let delete = Query::delete()
            .from_table(Alias::new(name.as_str()))
            .and_where(Expr::col(table.column).lt(Expr::val(table.key.bound(cutoff))))
            .to_owned();
        let result = self
            .db
            .execute(&delete)
            .await
            .with_context(|| format!("delete expired rows from {name}"))?;
        Ok(result.rows_affected())
    }

    fn next_month(date: NaiveDate) -> anyhow::Result<NaiveDate> {
        let (year, month) = match date.month() {
            12 => (date.year() + 1, 1),
            m => (date.year(), m + 1),
        };
        NaiveDate::from_ymd_opt(year, month, 1).context("compute next month start")
    }
}
