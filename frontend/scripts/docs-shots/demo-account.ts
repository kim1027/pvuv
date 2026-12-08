import { createHash, randomBytes, randomInt } from 'node:crypto';
import { DevStack } from '@root/scripts/docs-shots/dev-stack';
import { type DemoSite, DocsShotsSettings } from '@root/scripts/docs-shots/domain';

/**
 * 演示账号、会话与站点：**直接写本地开发库**，不走注册 / 登录 / 建站接口。为什么（2026-12-07 核对 `modules/auth`、`modules/site` 与 `docker/.env.dev`）：
 *
 * - 注册与邮箱登录要过 Turnstile：本地 `.env.dev` 配的是真站点的密钥（不是永远通过的公开测试密钥），无头浏览器拿不到能过的令牌；
 * - 注册会经 Cloudflare Email Service 真发确认信，收件人 `demo@example.com` 必然退信（`.env.dev.example`：退信伤发信信誉）；
 * - 建站接口会把站点配置推到 Cloudflare 的开发 KV（`SiteEdgePublisher`）：那是远程资源，演示站点的数据由 `consume --from-file`
 *   直接灌，不需要边缘认识它。
 *
 * 写法照 `Makefile` 的 `make seed`：雪花 id 在 SQL 里按同样的位布局算（纪元 2026-01-01、时间左移 22 位，见 `uvmeter-infra` 的
 * `snowflake.rs`），机器号固定 1022（`make seed` 用 1023），三条各用不同的序列号；与应用发的号撞上要同一毫秒且机器号恰为 1022，可忽略。
 * 会话照 `OpaqueToken`：32 字节随机数的十六进制明文进 cookie，库里只存 SHA-256；一小时过期，跑完由 `DemoBrowser` 登出（软删）。
 *
 * **幂等**：账号按邮箱复用；每次运行把这个账号下还在的站点软删掉、新建一个「Sample app」。为什么不复用同一个站点：
 * 演示数据按「今天往回 7 天」生成，隔天重跑时时间戳变了，`(event_id, ts)` 去重拦不住，旧数据会叠进新的周期；换站点最干净，
 * 也守住「只软删」（旧站点与它的事件留在本地库里，不出现在控制台）。
 */
export class DemoAccount {
  /** 站点 id 的字符集与长度（`SiteIdGenerator`；库里 CHECK `^[A-Za-z0-9]{8}$`）。 */
  private static readonly SITE_ID_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  private static readonly SITE_ID_LEN = 8;
  /** 会话有效期：一次运行几分钟就跑完，一小时足够，忘了登出也很快失效。 */
  private static readonly SESSION_TTL_MS = 60 * 60 * 1000;

  /** 雪花 id 的 SQL 表达式（`seq` 区分同一条语句里的几个 id）。 */
  private static snowflake(seq: number): string {
    return `((((EXTRACT(EPOCH FROM clock_timestamp()) * 1000)::bigint - 1767225600000) << 22) | (1022 << 12) | ${seq})`;
  }

  /** @returns 这次运行的演示站点与会话令牌 */
  static prepare(): DemoSite {
    const sessionToken = randomBytes(32).toString('hex');
    const siteId = DemoAccount.siteId();
    const now = '(EXTRACT(EPOCH FROM clock_timestamp()) * 1000)::bigint';
    const user = `(SELECT id FROM t_users WHERE lower(email) = lower(:'email') AND deleted_at = 0)`;
    DevStack.sql(
      `
      INSERT INTO t_users (id, email, name, email_verified_at)
        SELECT ${DemoAccount.snowflake(1)}, :'email', :'name', ${now}
        WHERE NOT EXISTS (SELECT 1 FROM t_users WHERE lower(email) = lower(:'email'));
      UPDATE t_users
        SET deleted_at = 0, email_verified_at = CASE WHEN email_verified_at = 0 THEN ${now} ELSE email_verified_at END, updated_at = ${now}
        WHERE lower(email) = lower(:'email');
      INSERT INTO t_sessions (id, token_hash, user_id, expires_at)
        SELECT ${DemoAccount.snowflake(2)}, :'token_hash', ${user}, ${now} + ${DemoAccount.SESSION_TTL_MS};
      UPDATE t_sites SET deleted_at = ${now}, updated_at = ${now} WHERE user_id = ${user} AND deleted_at = 0;
      INSERT INTO t_sites (id, site_id, name, allowed_domains, user_id)
        SELECT ${DemoAccount.snowflake(3)}, :'site_id', :'site_name', ARRAY[:'domain'], ${user};
      `,
      {
        email: DocsShotsSettings.DEMO_EMAIL,
        name: DocsShotsSettings.DEMO_NAME,
        token_hash: createHash('sha256').update(sessionToken).digest('hex'),
        site_id: siteId,
        site_name: DocsShotsSettings.SITE_NAME,
        domain: DocsShotsSettings.SITE_DOMAIN,
      },
    );
    return { siteId, sessionToken };
  }

  /**
   * 演示账号现在的界面语言（`t_users.locale`），开拍前记下、拍完 {@link setLocale} 恢复。
   * @returns 没选过（NULL）或账号还不存在时 null。psql `-At` 把 NULL 印成空串；应用层只写 `en` / `zh`（`AccountLocale`），不会存空串，所以空串就是 NULL
   */
  static locale(): string | null {
    const raw = DevStack.sql(`SELECT locale FROM t_users WHERE lower(email) = lower(:'email') AND deleted_at = 0;`, {
      email: DocsShotsSettings.DEMO_EMAIL,
    });
    return raw === '' ? null : raw;
  }

  /**
   * 设演示账号的界面语言：控制台登录后按账号上的 `locale` 切语言（`AppLocale.prepare`，判定顺序第 1 条），截哪种语言的图就设哪种。
   * 直接写库而不调 `PATCH /api/auth/me`：那个接口只能「选一种语言」，不能清回 NULL（`UpdateMeRequest`），恢复「没选过」只能写库；
   * 设与恢复同一条 SQL，不分两条路。
   * @param locale `en` / `zh`；null = 恢复成没选过
   */
  static setLocale(locale: string | null): void {
    DevStack.sql(
      `UPDATE t_users SET locale = NULLIF(:'locale', ''), updated_at = (EXTRACT(EPOCH FROM clock_timestamp()) * 1000)::bigint
        WHERE lower(email) = lower(:'email') AND deleted_at = 0;`,
      { email: DocsShotsSettings.DEMO_EMAIL, locale: locale ?? '' },
    );
  }

  private static siteId(): string {
    const chars = DemoAccount.SITE_ID_CHARS;
    return Array.from({ length: DemoAccount.SITE_ID_LEN }, () => chars[randomInt(chars.length)]).join('');
  }
}
