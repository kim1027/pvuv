//! 事件域：从事件源拉取队列消息 → 转成落库行（含报表维度）→ 批量写入 → 重算受影响的访问 → 确认消费。

pub mod consumer;
pub mod event_repository;
pub mod event_row;
pub mod source;
pub mod user_agent;
