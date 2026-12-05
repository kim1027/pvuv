use std::collections::BTreeSet;

use anyhow::Context;
use chrono::{DateTime, Duration, NaiveDate, Utc};
use sea_orm::sea_query::{CaseStatement, Expr, ExprTrait, Func, OnConflict, Order, OverStatement, Query, WindowStatement};
use sea_orm::{ActiveValue, ConnectionTrait, DatabaseConnection, DatabaseTransaction, EntityTrait, TransactionTrait};
use uvmeter_core::classify::channel::{ChannelClassifier, ChannelInput};
use uvmeter_core::score::outcome::Verdict;
use uvmeter_core::wire::ingest_event::IngestEvent;
use uvmeter_infra::snowflake::SnowflakeGenerator;

use crate::entity::audit::{AuditedEntity, DbClock};
use crate::entity::t_events::{Column as Ev, Entity as Events};
use crate::entity::t_visitor_firsts::Entity as VisitorFirsts;
use crate::entity::t_visits;
use crate::entity::t_visits::{Column as Vi, Entity as Visits};
use crate::infra::sql::SqlQuery;
use crate::modules::visit::domain::{ExpiredFirsts, FirstFacts, FirstKey, StaleFirst, VisitFacts, VisitKey, Who};

/// 派生表的唯一写入方：按受影响的访问，从 `t_events` **整行重算** `t_visits`，再按受影响的访客 / 登录用户从 `t_visits`
/// 整行重算 `t_visitor_firsts` / `t_user_firsts`（系统设计 §4、§3.3）。
///
/// 为什么整行重算而不是按新事件增量累加（与系统设计初稿的差异）：消费是「至少一次」、事件会乱序、批量改判会改旧事件的判定，
/// 增量累加要为每种情况各写一套补偿（只认新增行、LEAST / GREATEST、按时间比较才覆盖…），回填与改判还得另写一份聚合；
/// 整行重算是事件的纯函数，重投、乱序、改判、回填都是「再算一遍」，逻辑只有这一份。代价是每批要回读受影响访问的全部事件——
/// 访问很短（30 分钟无操作即断），按 `(site_id, session_id, ts)` 索引取，量很小。
///
/// 并发：两个消费者同时重算同一访问，先读后写的那个可能用旧快照覆盖新结果。重算放在一个带全局咨询锁的事务里串行执行：
/// 每批先提交事件、再拿锁重算，最后一个拿到锁的一定看得到所有已提交的事件。现在只有一个消费进程，锁几乎没有竞争。
#[derive(Debug, Clone)]
pub struct VisitProjector {
    db: DatabaseConnection,
    ids: SnowflakeGenerator,
    channels: ChannelClassifier,
}

impl VisitProjector {
    /// `pg_advisory_xact_lock` 的键：任意固定值，只要别的地方不用（ASCII "uvvisits"）。
    const LOCK_KEY: i64 = 0x7576_7669_7369_7473;
    /// 判定的「差」的程度，访问取最差的（14 Traffic quality）。SQL 里的 CASE 与读回来的映射都从这一张表来。
    const VERDICT_RANKS: &'static [(&'static str, i32)] = &[
        (Verdict::Clean.as_str(), 0),
        (Verdict::Crawler.as_str(), 1),
        (Verdict::Suspect.as_str(), 2),
        (Verdict::Bot.as_str(), 3),
    ];
    const PAGEVIEW: &'static str = IngestEvent::PAGEVIEW;
    const PAGE_LEAVE: &'static str = IngestEvent::PAGE_LEAVE;
    const CLEAN: &'static str = Verdict::Clean.as_str();
    /// 访问取**第一条事件**上的这些列（入口决定来源）；名字与 `t_events`、`t_visits`、`VisitFacts` 的字段同名。
    const FIRST_EVENT_COLUMNS: &'static [&'static str] = &[
        "referrer_host",
        "utm_source",
        "utm_medium",
        "utm_campaign",
        "utm_term",
        "utm_content",
        "click_id_type",
        "country",
        "region",
        "city",
        "device",
        "browser",
        "os",
        "lang",
        "screen_width",
    ];
    /// 首访取访客第一次真人访问的这些列：(`t_visits` 的列, `t_visitor_firsts` 的列)。
    const FIRST_VISIT_COLUMNS: &'static [(&'static str, &'static str)] = &[
        ("channel", "first_channel"),
        ("referrer_host", "first_referrer_host"),
        ("utm_campaign", "first_utm_campaign"),
        ("entry_path", "first_entry_path"),
    ];
    /// 首访表里由首末时间定的列（`upsert_firsts` 的取值顺序与它一致）。
    const FIRST_STAMP_COLUMNS: &'static [&'static str] = &["first_day", "first_seen_at", "last_seen_at"];
    /// 两张首访表都是标准字段，「未删除」同一个值。
    const ALIVE: i64 = <VisitorFirsts as AuditedEntity>::ALIVE;
    /// 保留期清理：一条 DELETE 删多少行首访。
    const EXPIRY_DELETE_BATCH: u64 = 5_000;
    /// 保留期清理：一个事务重算多少人的首访（与消费一批涉及的人数同一量级，锁住投影的时间不长）。
    const EXPIRY_RECOMPUTE_BATCH: u64 = 1_000;

    pub fn new(db: DatabaseConnection, ids: SnowflakeGenerator) -> Self {
        Self {
            db,
            ids,
            channels: ChannelClassifier,
        }
    }

    /// 重算这些访问，以及其中访客的首访。一个事务：失败时什么都不改，调用方不 ack、等重投再来一遍。
    pub async fn refresh(&self, keys: &BTreeSet<VisitKey>) -> anyhow::Result<()> {
        let (Some(first), Some(last)) = (keys.iter().map(|k| k.day).min(), keys.iter().map(|k| k.day).max()) else {
            return Ok(());
        };
        let tx = self.db.begin().await.context("begin visit projection")?;
        self.lock(&tx).await?;
        let facts = self.visit_facts(&tx, keys, first, last).await?;
        self.upsert_visits(&tx, &facts).await?;
        self.refresh_firsts(&tx, &Self::first_keys(&facts)).await?;
        tx.commit().await.context("commit visit projection")
    }

    /// 保留期到了（`expiry::DataExpiry`）：首访表里早于 `cutoff` 的事实跟着访问分区一起去掉。**必须在访问分区删完之后调**。
    ///
    /// - 最后一次访问也早于它的人：已经没有留下的访问，整行硬删；
    /// - 首访早于它、之后还来过的：首访那次已经不在了，按留下的访问重算（首访变成留下的最早一次），走消费时同一段 `refresh_firsts`；
    /// - 重算时发现没有真人访问而被软删的、以及早就软删的旧行：硬删（软删的行还带着旧的来源与入口页）。
    ///
    /// 硬删是库表规则「只软删」的例外，理由同 `MonthlyPartitionMaintainer::prune`：保留期到了的数据要真的删掉。
    pub async fn expire_firsts(&self, cutoff: NaiveDate) -> anyhow::Result<ExpiredFirsts> {
        let cutoff = cutoff.and_hms_opt(0, 0, 0).unwrap_or_default().and_utc();
        let mut expired = ExpiredFirsts::default();
        for who in Who::ALL {
            let gone = Expr::col("last_seen_at").lt(cutoff);
            expired.deleted += self.delete_firsts(who, gone.or(Self::dead_before(cutoff))).await?;
            expired.recomputed += self.recompute_stale_firsts(who, cutoff).await?;
            expired.deleted += self.delete_firsts(who, Self::dead_before(cutoff)).await?;
        }
        Ok(expired)
    }

    /// 软删了、且首访早于 `cutoff` 的行。
    fn dead_before(cutoff: DateTime<Utc>) -> Expr {
        Expr::col("deleted_at").ne(Self::ALIVE).and(Expr::col("first_seen_at").lt(cutoff))
    }

    /// 分批硬删满足 `condition` 的首访行（一批 [`Self::EXPIRY_DELETE_BATCH`]，免得一条 DELETE 锁住几百万行、拖长消费的事务等待）。
    async fn delete_firsts(&self, who: Who, condition: Expr) -> anyhow::Result<u64> {
        let table = who.firsts_table();
        let mut deleted = 0;
        loop {
            let batch = Query::select()
                .column("id")
                .from(table)
                .and_where(condition.clone())
                .limit(Self::EXPIRY_DELETE_BATCH)
                .to_owned();
            let delete = Query::delete()
                .from_table(table)
                .and_where(Expr::col("id").in_subquery(batch))
                .to_owned();
            let result = self
                .db
                .execute(&delete)
                .await
                .with_context(|| format!("delete expired first visits of {}", who.key()))?;
            deleted += result.rows_affected();
            if result.rows_affected() < Self::EXPIRY_DELETE_BATCH {
                return Ok(deleted);
            }
        }
    }

    /// 首访早于 `cutoff` 的活行，按主键分批重算。重算不改主键（upsert 冲突时只更新列），所以按主键往后翻不会重复也不会漏。
    async fn recompute_stale_firsts(&self, who: Who, cutoff: DateTime<Utc>) -> anyhow::Result<u64> {
        let mut after = i64::MIN;
        let mut recomputed = 0;
        loop {
            let query = Query::select()
                .expr_as(Expr::col("id"), "row_id")
                .column("site_id")
                .expr_as(Expr::col(who.id_column()), "id")
                .from(who.firsts_table())
                .and_where(Expr::col("first_seen_at").lt(cutoff))
                .and_where(who.firsts_alive())
                .and_where(Expr::col("id").gt(after))
                .order_by("id", Order::Asc)
                .limit(Self::EXPIRY_RECOMPUTE_BATCH)
                .to_owned();
            let stale: Vec<StaleFirst> = SqlQuery::fetch_all(&self.db, &query)
                .await
                .with_context(|| format!("find stale first visits of {}", who.key()))?;
            let Some(last) = stale.last() else {
                return Ok(recomputed);
            };
            after = last.row_id;
            let keys: BTreeSet<FirstKey> = stale
                .iter()
                .map(|s| FirstKey {
                    site_id: s.site_id.clone(),
                    who,
                    id: s.id.clone(),
                })
                .collect();
            // 与消费端同一把锁：重算期间同一个人的新访问不会被旧快照覆盖
            let tx = self.db.begin().await.context("begin first visit expiry")?;
            self.lock(&tx).await?;
            self.refresh_firsts(&tx, &keys).await?;
            tx.commit().await.context("commit first visit expiry")?;
            recomputed += keys.len() as u64;
        }
    }

    async fn lock(&self, tx: &DatabaseTransaction) -> anyhow::Result<()> {
        let query = Query::select()
            .expr(Func::cust("pg_advisory_xact_lock").arg(Expr::val(Self::LOCK_KEY)))
            .to_owned();
        tx.execute(&query).await.context("take visit projection lock")?;
        Ok(())
    }

    /// 从事件聚合出这些访问。三层：
    /// `ev` 取事件并算出排序用的列 → `w` 用窗口函数取「第一条事件的来源」「入口 / 出口页」「最近的 user_id」→ 外层按访问分组计数。
    /// 窗口与分组都只按普通列（`day` 在 `ev` 里先算成列），避开 GROUP BY 里重复参数表达式的坑（见 `StatsRepository` 的类型注释）。
    async fn visit_facts(
        &self,
        tx: &DatabaseTransaction,
        keys: &BTreeSet<VisitKey>,
        first: NaiveDate,
        last: NaiveDate,
    ) -> anyhow::Result<Vec<VisitFacts>> {
        let sessions: BTreeSet<(&str, &str)> = keys.iter().map(|k| (k.site_id.as_str(), k.session_id.as_str())).collect();
        let start = first.and_hms_opt(0, 0, 0).unwrap_or_default().and_utc();
        let end = (last + Duration::days(1)).and_hms_opt(0, 0, 0).unwrap_or_default().and_utc();

        let ev = Query::select()
            .columns([Ev::SiteId, Ev::SessionId, Ev::Ts, Ev::Event, Ev::Path, Ev::VisitorId, Ev::UserId, Ev::Verdict, Ev::DurationMs])
            .columns(Self::FIRST_EVENT_COLUMNS.iter().copied())
            .expr_as(SqlQuery::utc_date(Ev::Ts), "day")
            .expr_as(self.verdict_rank(), "verdict_rank")
            .expr_as(Expr::col(Ev::Event).eq(Self::PAGEVIEW), "is_pageview")
            .expr_as(Expr::col(Ev::UserId).is_null(), "no_user")
            .from(Events)
            .and_where(
                Expr::tuple([Expr::col(Ev::SiteId), Expr::col(Ev::SessionId)])
                    .is_in(sessions.iter().map(|(site, session)| Expr::tuple([Expr::val(*site), Expr::val(*session)]))),
            )
            .and_where(Expr::col(Ev::Ts).gte(start))
            .and_where(Expr::col(Ev::Ts).lt(end))
            .and_where(Events::alive())
            .to_owned();

        let mut w = Query::select();
        w.columns(["site_id", "day", "session_id", "ts", "event", "verdict", "duration_ms", "visitor_id", "verdict_rank", "is_pageview"])
            .from("ev")
            // 窗口都内联写：sea-query 一条 SELECT 只支持一个命名 WINDOW（`.window()` 会覆盖前一个），不能用 `expr_window_name_as`。
            // 入口页：pageview 优先、最早的；出口页：pageview 优先、最晚的；没有 pageview 时退回最早 / 最晚的事件
            .expr_window_as(
                Self::first_value("path"),
                Self::visit_window([("is_pageview", Order::Desc), ("ts", Order::Asc)]),
                "entry_path",
            )
            .expr_window_as(
                Self::first_value("path"),
                Self::visit_window([("is_pageview", Order::Desc), ("ts", Order::Desc)]),
                "exit_path",
            )
            // 最近出现的非空 user_id（false 排在 true 前）
            .expr_window_as(
                Self::first_value("user_id"),
                Self::visit_window([("no_user", Order::Asc), ("ts", Order::Desc)]),
                "user_id",
            );
        for column in Self::FIRST_EVENT_COLUMNS {
            w.expr_window_as(Self::first_value(column), Self::visit_window([("ts", Order::Asc)]), *column);
        }

        let mut query = Query::select();
        query
            .columns(["site_id", "day", "session_id"])
            // 下面这些在一个访问里各行都相同（同一个窗口值，或访客 id 本就不变），MIN 只是为了能放进 GROUP BY 的结果
            .expr_as(Func::min(Expr::col("visitor_id")), "visitor_id")
            .expr_as(Func::min(Expr::col("user_id")), "user_id")
            .expr_as(Func::min(Expr::col("ts")), "started_at")
            .expr_as(Func::max(Expr::col("ts")), "ended_at")
            .expr_as(Func::min(Expr::col("entry_path")), "entry_path")
            .expr_as(Func::min(Expr::col("exit_path")), "exit_path")
            .expr_as(
                Func::count(Expr::col("ts")).filter(Expr::col("is_pageview").and(Expr::col("verdict").eq(Self::CLEAN))),
                "pageviews_clean",
            )
            .expr_as(
                Func::count(Expr::col("ts")).filter(Expr::col("is_pageview").and(Expr::col("verdict").ne(Self::CLEAN))),
                "pageviews_excluded",
            )
            .expr_as(
                Expr::from(Func::coalesce([
                    Func::sum(Expr::col("duration_ms")).filter(Expr::col("event").eq(Self::PAGE_LEAVE)).into(),
                    Expr::val(0i64),
                ]))
                .cast_as("bigint"),
                "duration_ms",
            )
            .expr_as(Func::max(Expr::col("verdict_rank")), "worst_rank");
        for column in Self::FIRST_EVENT_COLUMNS {
            query.expr_as(Func::min(Expr::col(*column)), *column);
        }
        let query = query
            .from("w")
            .group_by_columns(["site_id", "day", "session_id"])
            .to_owned()
            .with(SqlQuery::ctes([("ev", ev), ("w", w.to_owned())]));
        SqlQuery::fetch_all(tx, &query).await.context("aggregate visits from events")
    }

    /// 整行写回 `t_visits`：新访问插入，已有的除业务键、`id`、`created_at` 外全部覆盖。
    async fn upsert_visits(&self, tx: &DatabaseTransaction, facts: &[VisitFacts]) -> anyhow::Result<()> {
        if facts.is_empty() {
            return Ok(());
        }
        let rows = facts.iter().map(|f| self.visit_row(f));
        let on_conflict = OnConflict::columns([Vi::SiteId, Vi::Day, Vi::SessionId])
            .update_columns([
                Vi::VisitorId,
                Vi::UserId,
                Vi::StartedAt,
                Vi::EndedAt,
                Vi::EntryPath,
                Vi::ExitPath,
                Vi::PageviewsClean,
                Vi::PageviewsExcluded,
                Vi::DurationMs,
                Vi::Channel,
                Vi::ReferrerHost,
                Vi::UtmSource,
                Vi::UtmMedium,
                Vi::UtmCampaign,
                Vi::UtmTerm,
                Vi::UtmContent,
                Vi::ClickIdType,
                Vi::Country,
                Vi::Region,
                Vi::City,
                Vi::Device,
                Vi::Browser,
                Vi::Os,
                Vi::Lang,
                Vi::ScreenWidth,
                Vi::WorstVerdict,
            ])
            .value(Vi::UpdatedAt, DbClock::now_ms())
            .to_owned();
        Visits::insert_many(rows)
            .on_conflict(on_conflict)
            .exec_without_returning(tx)
            .await
            .with_context(|| format!("upsert {} visits", facts.len()))?;
        Ok(())
    }

    fn visit_row(&self, f: &VisitFacts) -> t_visits::ActiveModel {
        let channel = self.channels.classify(&ChannelInput {
            referrer_host: f.referrer_host.as_deref(),
            utm_source: f.utm_source.as_deref(),
            utm_medium: f.utm_medium.as_deref(),
            click_id_type: f.click_id_type.as_deref(),
        });
        t_visits::ActiveModel {
            id: ActiveValue::Set(self.ids.next_id()),
            site_id: ActiveValue::Set(f.site_id.clone()),
            day: ActiveValue::Set(f.day),
            session_id: ActiveValue::Set(f.session_id.clone()),
            visitor_id: ActiveValue::Set(f.visitor_id.clone()),
            user_id: ActiveValue::Set(f.user_id.clone()),
            started_at: ActiveValue::Set(f.started_at),
            ended_at: ActiveValue::Set(f.ended_at),
            entry_path: ActiveValue::Set(f.entry_path.clone()),
            exit_path: ActiveValue::Set(f.exit_path.clone()),
            pageviews_clean: ActiveValue::Set(f.pageviews_clean),
            pageviews_excluded: ActiveValue::Set(f.pageviews_excluded),
            duration_ms: ActiveValue::Set(f.duration_ms),
            channel: ActiveValue::Set(channel.as_str().to_owned()),
            referrer_host: ActiveValue::Set(f.referrer_host.clone()),
            utm_source: ActiveValue::Set(f.utm_source.clone()),
            utm_medium: ActiveValue::Set(f.utm_medium.clone()),
            utm_campaign: ActiveValue::Set(f.utm_campaign.clone()),
            utm_term: ActiveValue::Set(f.utm_term.clone()),
            utm_content: ActiveValue::Set(f.utm_content.clone()),
            click_id_type: ActiveValue::Set(f.click_id_type.clone()),
            country: ActiveValue::Set(f.country.clone()),
            region: ActiveValue::Set(f.region.clone()),
            city: ActiveValue::Set(f.city.clone()),
            device: ActiveValue::Set(f.device.clone()),
            browser: ActiveValue::Set(f.browser.clone()),
            os: ActiveValue::Set(f.os.clone()),
            lang: ActiveValue::Set(f.lang.clone()),
            screen_width: ActiveValue::Set(f.screen_width),
            worst_verdict: ActiveValue::Set(self.verdict_of_rank(f.worst_rank).to_owned()),
            ..Default::default()
        }
    }

    /// 这批访问涉及的人：每个访问的访客，以及带了 `user_id` 的访问的登录用户。
    ///
    /// 只看本批访问现在的 `user_id`：事件不会改 `user_id`（只有判定会被批量改），重算同一访问拿到的 `user_id` 不变，
    /// 不会有「访问原来属于某用户、重算后不属于了」而漏掉旧用户的情况。
    fn first_keys(facts: &[VisitFacts]) -> BTreeSet<FirstKey> {
        let mut keys = BTreeSet::new();
        for f in facts {
            keys.insert(FirstKey {
                site_id: f.site_id.clone(),
                who: Who::Visitors,
                id: f.visitor_id.clone(),
            });
            let Some(user_id) = &f.user_id else {
                continue;
            };
            keys.insert(FirstKey {
                site_id: f.site_id.clone(),
                who: Who::Users,
                id: user_id.clone(),
            });
        }
        keys
    }

    /// 从这些人的全部真人访问（`pageviews_clean > 0`）重算首访。已经没有真人访问的（被批量改判成了 bot）软删其首访行。
    /// 访客与登录用户各走一遍同一段代码（[`Who`] 给表名与身份列）。
    async fn refresh_firsts(&self, tx: &DatabaseTransaction, keys: &BTreeSet<FirstKey>) -> anyhow::Result<()> {
        for who in Who::ALL {
            let ids: BTreeSet<(&str, &str)> = keys
                .iter()
                .filter(|k| k.who == who)
                .map(|k| (k.site_id.as_str(), k.id.as_str()))
                .collect();
            if ids.is_empty() {
                continue;
            }
            let facts = self.first_facts(tx, who, &ids).await?;
            let found: BTreeSet<(&str, &str)> = facts.iter().map(|f| (f.site_id.as_str(), f.id.as_str())).collect();
            let gone: Vec<&(&str, &str)> = ids.iter().filter(|k| !found.contains(*k)).collect();
            self.upsert_firsts(tx, who, &facts).await?;
            if gone.is_empty() {
                continue;
            }
            let delete = Query::update()
                .table(who.firsts_table())
                .value("deleted_at", DbClock::now_ms())
                .value("updated_at", DbClock::now_ms())
                .and_where(Self::of_people(who, gone.into_iter()))
                .and_where(who.firsts_alive())
                .to_owned();
            tx.execute(&delete)
                .await
                .with_context(|| format!("soft-delete {} without human visits", who.key()))?;
        }
        Ok(())
    }

    /// 两层：`v` 取这些人的真人访问并用窗口取第一次访问的来源 → 外层按人分组取首末时间。身份列统一叫 `id`。
    async fn first_facts(&self, tx: &DatabaseTransaction, who: Who, ids: &BTreeSet<(&str, &str)>) -> anyhow::Result<Vec<FirstFacts>> {
        let id_column = who.id_column();
        let mut v = Query::select();
        v.column(Vi::SiteId)
            .expr_as(Expr::col(id_column), "id")
            .columns([Vi::StartedAt, Vi::EndedAt])
            .from(Visits)
            .and_where(Self::of_people(who, ids.iter()))
            .and_where(Expr::col(Vi::PageviewsClean).gt(0))
            .and_where(Visits::alive());
        for (from, to) in Self::FIRST_VISIT_COLUMNS {
            v.expr_window_as(Self::first_value(from), Self::window(["site_id", id_column], [("started_at", Order::Asc)]), *to);
        }

        let mut query = Query::select();
        query
            .columns(["site_id", "id"])
            .expr_as(Func::min(Expr::col("started_at")), "first_seen_at")
            .expr_as(Func::max(Expr::col("ended_at")), "last_seen_at");
        for (_, to) in Self::FIRST_VISIT_COLUMNS {
            query.expr_as(Func::min(Expr::col(*to)), *to);
        }
        let query = query
            .from("v")
            .group_by_columns(["site_id", "id"])
            .to_owned()
            .with(SqlQuery::ctes([("v", v.to_owned())]));
        SqlQuery::fetch_all(tx, &query)
            .await
            .with_context(|| format!("aggregate first visits of {}", who.key()))
    }

    /// 整行写回首访表。两张表同构，按表名与列名写（不经各自的 `ActiveModel`），访客与登录用户共用这一份。
    async fn upsert_firsts(&self, tx: &DatabaseTransaction, who: Who, facts: &[FirstFacts]) -> anyhow::Result<()> {
        if facts.is_empty() {
            return Ok(());
        }
        let mut insert = Query::insert();
        insert.into_table(who.firsts_table()).columns(
            ["id", "site_id", who.id_column()]
                .into_iter()
                .chain(Self::FIRST_STAMP_COLUMNS.iter().copied())
                .chain(Self::FIRST_VISIT_COLUMNS.iter().map(|(_, to)| *to)),
        );
        for f in facts {
            insert
                .values([
                    Expr::val(self.ids.next_id()),
                    Expr::val(f.site_id.as_str()),
                    Expr::val(f.id.as_str()),
                    Expr::val(f.first_seen_at.date_naive()),
                    Expr::val(f.first_seen_at),
                    Expr::val(f.last_seen_at),
                    Expr::val(f.first_channel.as_str()),
                    Expr::val(f.first_referrer_host.clone()),
                    Expr::val(f.first_utm_campaign.clone()),
                    Expr::val(f.first_entry_path.as_str()),
                ])
                .context("first visit row")?;
        }
        let on_conflict = OnConflict::columns(["site_id", who.id_column()])
            .update_columns(
                Self::FIRST_STAMP_COLUMNS
                    .iter()
                    .copied()
                    .chain(Self::FIRST_VISIT_COLUMNS.iter().map(|(_, to)| *to)),
            )
            .value("updated_at", DbClock::now_ms())
            // 之前软删过的（曾被改判为 bot、又改回来）复活
            .value("deleted_at", Expr::val(Self::ALIVE))
            .to_owned();
        insert.on_conflict(on_conflict);
        tx.execute(&insert)
            .await
            .with_context(|| format!("upsert {} first visits of {}", facts.len(), who.key()))?;
        Ok(())
    }

    /// `(site_id, visitor_id | user_id) IN ((…), …)`：列名不带表名，`t_visits` 与首访表上都能用。
    fn of_people<'a>(who: Who, ids: impl Iterator<Item = &'a (&'a str, &'a str)>) -> Expr {
        Expr::tuple([Expr::col("site_id"), Expr::col(who.id_column())])
            .is_in(ids.map(|(site, id)| Expr::tuple([Expr::val(*site), Expr::val(*id)])))
    }

    /// `CASE WHEN verdict = 'bot' THEN 3 … ELSE 0 END`。
    fn verdict_rank(&self) -> Expr {
        let mut case = CaseStatement::new();
        for (verdict, rank) in Self::VERDICT_RANKS.iter().filter(|(_, rank)| *rank > 0) {
            case = case.case(Expr::col(Ev::Verdict).eq(*verdict), *rank);
        }
        case.finally(0).into()
    }

    fn verdict_of_rank(&self, rank: i32) -> &'static str {
        Self::VERDICT_RANKS
            .iter()
            .find(|(_, r)| *r == rank)
            .map_or(Self::CLEAN, |(verdict, _)| verdict)
    }

    /// 按访问分区的窗口。
    fn visit_window<const N: usize>(order: [(&'static str, Order); N]) -> WindowStatement {
        Self::window(["site_id", "day", "session_id"], order)
    }

    fn window<const P: usize, const N: usize>(partition: [&'static str; P], order: [(&'static str, Order); N]) -> WindowStatement {
        let mut window = WindowStatement::new();
        for column in partition {
            window.partition_by(column);
        }
        for (column, direction) in order {
            window.order_by(column, direction);
        }
        window
    }

    fn first_value(column: &'static str) -> Expr {
        Func::cust("first_value").arg(Expr::col(column)).into()
    }
}
