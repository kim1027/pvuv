use chrono::NaiveDate;
use sea_orm::sea_query::{
    Alias, Asterisk, CommonTableExpression, Expr, ExprTrait, Func, FunctionCall, IntoColumnRef, Query, SelectStatement, UnionType,
    WithClause,
};
use sea_orm::{ConnectionTrait, DbErr, FromQueryResult, StatementBuilder};

/// 手写统计 / 聚合查询（sea-query 构造器，2026-12-03 用户定：不写 SQL 字符串）共用的零件：拼 WITH 子句、按行映射取回、
/// 几个聚合表达式。原先在 `StatsRepository` 里私有，2026-12-04 访问重算（`VisitProjector`）与报表（`ReportRepository`）
/// 也要用，提到这里共用一份。只放与业务无关的 SQL 写法；认识事件名、判定的条件留在各仓储。
pub struct SqlQuery;

impl SqlQuery {
    /// 执行查询，每行映射成 `T`（列名对字段名）。`conn` 可以是连接或事务。
    pub async fn fetch_all<T: FromQueryResult, S: StatementBuilder, C: ConnectionTrait>(conn: &C, query: &S) -> Result<Vec<T>, DbErr> {
        T::find_by_statement(conn.get_database_backend().build(query)).all(conn).await
    }

    /// `COUNT(*)`。
    pub fn count_all() -> FunctionCall {
        Func::count(Expr::col(Asterisk))
    }

    /// `CAST(SUM(col) AS bigint)`：PG 的 sum(bigint) 返回 numeric，转回 i64 才能映射。
    pub fn sum_bigint(column: impl IntoColumnRef) -> Expr {
        Expr::from(Func::sum(Expr::col(column))).cast_as("bigint")
    }

    /// `COALESCE(col, 0)`：LEFT JOIN 补出来的空行记 0。
    pub fn zero_if_null(column: impl IntoColumnRef) -> Expr {
        Func::coalesce([Expr::col(column), Expr::val(0i64)]).into()
    }

    /// `SELECT generate_series(from, to, '1 day')::date AS date`：区间里每天一行（含两端），按天的曲线拿它 LEFT JOIN 补 0。
    pub fn date_series(from: NaiveDate, to: NaiveDate) -> SelectStatement {
        Query::select()
            .expr_as(
                Expr::from(Func::cust("generate_series").args([
                    Expr::val(from).cast_as("date"),
                    Expr::val(to).cast_as("date"),
                    Expr::val("1 day").cast_as("interval"),
                ]))
                .cast_as("date"),
                "date",
            )
            .to_owned()
    }

    /// `timezone('UTC', col)::date`（= `col AT TIME ZONE 'UTC'`）：时间戳所在的 UTC 日期。
    pub fn utc_date(column: impl IntoColumnRef) -> Expr {
        Expr::from(Func::cust("timezone").args([Expr::val("UTC"), Expr::col(column)])).cast_as("date")
    }

    /// 按顺序拼 WITH 子句（后面的 CTE 可以引用前面的）。名字可以是字面量，也可以是拼出来的（漏斗逐步的 `s1`…`s8`）。
    pub fn ctes<N: Into<String>>(parts: impl IntoIterator<Item = (N, SelectStatement)>) -> WithClause {
        let mut clause = WithClause::new();
        for (name, query) in parts {
            clause.cte(CommonTableExpression::new().query(query).table_name(Alias::new(name.into())).to_owned());
        }
        clause
    }

    /// 把同形的几段查询用 `UNION ALL` 连起来（每个目标 / 每一步一段，一个来回取齐）；一段都没有时为 `None`。
    pub fn union_all(branches: impl IntoIterator<Item = SelectStatement>) -> Option<SelectStatement> {
        let mut branches = branches.into_iter();
        let mut query = branches.next()?;
        for branch in branches {
            query.union(UnionType::All, branch);
        }
        Some(query)
    }
}
