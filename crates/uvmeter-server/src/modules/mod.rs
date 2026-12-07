//! 按业务域纵切的模块。每个域的 `mod.rs` 只声明子模块，需要挂 HTTP 路由的域提供
//! `XxxModule::router()`；跨域引用按完整路径直接引入源文件（如 `crate::modules::site::service::SiteService`），
//! 不经 `mod.rs` 转导出。依赖统一在 `crate::app` 里手动组装。

pub mod auth;
pub mod billing;
pub mod event;
pub mod expiry;
pub mod funnel;
pub mod goal;
pub mod report;
pub mod site;
pub mod stats;
pub mod tool;
pub mod visit;
