//! 数据保留期：所有套餐的访问数据留 24 个月，之后按月删（隐私政策「Visit data is kept for 24 months and then deleted,
//! a month at a time」、价格页「raw visits kept 24 months」）。只有 `DataExpiry` 一个入口，各张表怎么删由拥有它的模块实现。

pub mod data_expiry;
