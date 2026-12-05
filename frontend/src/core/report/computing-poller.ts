/**
 * 慢报表「计算中」时的静默重拉（16c 漏斗、17 留存）：后端每块结果最多等 3 秒，算不完回 `computing`、后台接着算，
 * 页面只要还有一块在算就隔一会儿再问一次，直到都有数；离开页面就停。
 *
 * 只管定时器，不管请求与状态（各 store 的数据形状不同）；不是 observable，store 里标成非观察字段。
 */
export class ComputingPoller {
  /** 多久再问一次：后端单次最多等 3 秒，再密只是多压一份数据库。 */
  private static readonly POLL_MS = 3000;

  private timer: ReturnType<typeof setTimeout> | null = null;

  /** 过一会儿跑 `run`（已经排着的那次取消，只留最新的）。 */
  schedule(run: () => void): void {
    this.stop();
    this.timer = setTimeout(run, ComputingPoller.POLL_MS);
  }

  stop(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }
}
