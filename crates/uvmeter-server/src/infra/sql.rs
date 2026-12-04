use sea_orm::sea_query::{Alias, CommonTableExpression, SelectStatement, WithClause};
use sea_orm::{ConnectionTrait, DbErr, FromQueryResult, StatementBuilder};

/// 手写统计 / 聚合查询（sea-query 构造器，2026-12-03 用户定：不写 SQL 字符串）共用的两件事：拼 WITH 子句、按行映射取回。
/// 原先在 `StatsRepository` 里私有，2026-12-04 访问重算（`VisitProjector`）也要用，提到这里共用一份。
pub struct SqlQuery;

impl SqlQuery {
    /// 执行查询，每行映射成 `T`（列名对字段名）。`conn` 可以是连接或事务。
    pub async fn fetch_all<T: FromQueryResult, S: StatementBuilder, C: ConnectionTrait>(conn: &C, query: &S) -> Result<Vec<T>, DbErr> {
        T::find_by_statement(conn.get_database_backend().build(query)).all(conn).await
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
