/**
 * 邮件链接里的令牌（`/verify-email#token=…`、`/reset-password#token=…`，后端 `AuthMailer` 拼的）。
 *
 * 令牌放在 `#` 后面：片段不随请求发给服务器，不进访问日志，也不会经 Referer 带给页面上的第三方资源（Turnstile 脚本）。
 * 读出来就从地址栏里抹掉：刷新、截图、分享地址时不会带出去。
 */
export class LinkToken {
  /**
   * 地址里会带令牌的页面（与后端 `AuthMailer` 拼的链接逐字一致）。本站统计脚本据此排除这两页（`EmbedSnippet.selfScripts`）：
   * insight.js 上报整个 `location.href`、后端原样存 URL，而它可能先于 `take()` 抹掉片段就记下 pageview；
   * 抹掉片段那一下 `replaceState` 还会被它当成换页，再补一条带令牌地址的 page_leave。
   */
  static readonly PATHS: readonly string[] = ['/verify-email', '/reset-password'];

  /**
   * 上一次读到的（按路径记）：地址里的片段读一次就抹掉了，同一页再读（React 开发模式下 state 初始化、effect 都会跑两遍）
   * 要拿到同一个值，而不是空串。
   */
  private static last: { path: string; token: string } | null = null;

  /** 读令牌并清掉地址里的片段；没有令牌返回空串。 */
  static take(): string {
    const path = window.location.pathname;
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const token = params.get('token');
    if (token === null) {
      return LinkToken.last?.path === path ? LinkToken.last.token : '';
    }
    LinkToken.last = { path, token };
    window.history.replaceState(null, '', path + window.location.search);
    return token;
  }
}
