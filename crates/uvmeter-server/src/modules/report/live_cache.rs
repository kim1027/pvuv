use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use crate::modules::report::domain::LiveReport;

/// W4 结果的进程内缓存（系统设计 §6.6）：同一站点 10 秒内只查一次库，多人同时开着看板、每人每 15 秒轮询也只有一份查询。
///
/// 不用 Redis：结果只活 10 秒，多实例各自缓存的代价是每实例每 10 秒一次查询，远小于引入一个依赖。
#[derive(Debug, Clone, Default)]
pub struct LiveCache {
    entries: Arc<Mutex<HashMap<String, (Instant, LiveReport)>>>,
}

impl LiveCache {
    /// 比前端的 15 秒轮询短：每次轮询都能拿到不超过 10 秒前的数。
    const TTL: Duration = Duration::from_secs(10);

    pub fn get(&self, site_id: &str) -> Option<LiveReport> {
        let entries = self.entries.lock().ok()?;
        let (at, report) = entries.get(site_id)?;
        (at.elapsed() < Self::TTL).then(|| report.clone())
    }

    /// 写入时顺手清掉过期的，表的大小 ≈ 最近 10 秒里被看的站点数。
    pub fn put(&self, site_id: &str, report: LiveReport) {
        let Ok(mut entries) = self.entries.lock() else {
            return;
        };
        entries.retain(|_, (at, _)| at.elapsed() < Self::TTL);
        entries.insert(site_id.to_owned(), (Instant::now(), report));
    }
}
