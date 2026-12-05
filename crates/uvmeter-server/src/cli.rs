use std::path::PathBuf;

use chrono::NaiveDate;
use clap::{Parser, Subcommand};

/// 命令行参数。
#[derive(Debug, Parser)]
#[command(name = "uvmeter", version, about = "uvmeter 源站：事件消费与查询 API")]
pub struct Cli {
    /// 配置文件路径；文件不存在时只用环境变量（`UVMETER_` 前缀，层级用 `__` 分隔）。
    #[arg(long, env = "UVMETER_CONFIG", default_value = "config.toml")]
    pub config: PathBuf,

    #[command(subcommand)]
    pub command: Command,
}

/// 进程角色。拆成子命令是为了量大时各自独立扩缩容。
#[derive(Debug, Subcommand)]
pub enum Command {
    /// 提供 HTTP 查询 API。
    Serve,
    /// 从队列拉取事件写入数据库。
    Consume {
        /// 本地开发用：从 jsonl 文件读取 `QueuedEvent`（每行一条），读完即退出。
        /// wrangler 本地模式不提供 pull 接口，不用它就没法在本地跑通消费链路。
        #[arg(long)]
        from_file: Option<PathBuf>,
    },
    /// 执行数据库迁移并预建事件分区。发版流程里先跑它，再滚动替换服务。
    Migrate,
    /// 单机部署：迁移后同时运行 serve 与 consume。
    All,
    /// 给存量事件补报表维度、按天重算访问表与访客首访表（迁移 `m20261204_000002_visits` 之后对存量跑一次；可反复跑）。
    /// **写线上库时由用户执行。**
    RebuildDerived {
        /// 第一天（UTC，含），如 2026-11-01。
        #[arg(long)]
        from: NaiveDate,
        /// 最后一天（UTC，含）。
        #[arg(long)]
        to: NaiveDate,
        /// 只处理这个站点（8 位站点 ID）；不填 = 这些天里有事件的所有站点。
        #[arg(long)]
        site: Option<String>,
    },
    /// 按 24 个月保留期删一遍过期数据（见 `DataExpiry`；`consume` / `all` 每天自动跑，这里是手动跑一次）。
    /// **硬删，写线上库时由用户执行。**
    ExpireData,
    /// 把套餐目录同步成 Waffo 订阅商品并写入 `t_prices`（默认只读，列出要做的事）。**写 Waffo，由用户执行。**
    WaffoCatalog {
        /// 真的建 / 改商品、分组、回调，并写 `t_prices`。
        #[arg(long)]
        apply: bool,
        /// 把测试环境的商品与分组发布到正式环境（要用测试密钥；不带 --yes 只打印）。
        #[arg(long, conflicts_with_all = ["apply", "webhook_url"])]
        publish: bool,
        /// 配合 --publish：真的发布（不能撤回）。
        #[arg(long, requires = "publish")]
        yes: bool,
        /// 登记或更新这个回调地址（https），如 `https://api.uvmeter.ai/api/billing/webhooks/waffo`。
        #[arg(long)]
        webhook_url: Option<String>,
    },
}
