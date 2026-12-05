use sea_orm::sea_query::{
    Alias, Asterisk, CommonTableExpression, Expr, ExprTrait, Func, FunctionCall, IntoColumnRef, SelectStatement, WithClause,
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

    /// 按顺序拼 WITH 子句（后面的 CTE 可以引用前面的）。
    pub fn ctes<const N: usize>(parts: [(&'static str, SelectStatement); N]) -> WithClause {
        let mut clause = WithClause::new();
        for (name, query) in parts {
            clause.cte(CommonTableExpression::new().query(query).table_name(Alias::new(name)).to_owned());
        }
        clause
    }
}
