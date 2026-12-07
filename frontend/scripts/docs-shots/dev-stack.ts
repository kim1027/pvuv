import { execFileSync } from 'node:child_process';
import { DocsShotsSettings } from './domain';

/**
 * 本地开发环境（docker compose 项目 `uvmeter-dev`）的入口：开发库的 psql、backend 容器里的 `uvmeter` 命令。
 * 只经本机的 `docker exec` / `docker cp` 进容器，不连任何网络上的库；连之前先过 `LocalGuard.check`。
 */
export class DevStack {
  /**
   * 在开发库里跑一段 SQL（`psql -f -` 从标准输入读）。值一律经 `psql -v` 传进去、SQL 里写 `:'name'`，由 psql 加引号，
   * 不拼进 SQL 字符串。
   * @param sql SQL 正文（可多条）
   * @param vars psql 变量
   * @returns `-At` 输出（无表头、竖线分隔），去掉首尾空白
   */
  static sql(sql: string, vars: Readonly<Record<string, string>> = {}): string {
    const args = ['exec', '-i', DocsShotsSettings.DB_CONTAINER, 'psql', '-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1'];
    args.push('-U', DocsShotsSettings.DB_USER, '-d', DocsShotsSettings.DB_NAME);
    for (const [name, value] of Object.entries(vars)) args.push('-v', `${name}=${value}`);
    args.push('-f', '-');
    return execFileSync('docker', args, { input: sql, encoding: 'utf-8' }).trim();
  }

  /**
   * 把本机的 jsonl 拷进 backend 容器，用 `uvmeter consume --from-file` 灌进开发库（与线上同一条消费代码，见 `crates/uvmeter-server/src/cli.rs`）。
   * 消息 id 是「文件路径 + 行号」，所以容器里的路径按站点 id 取名：每次运行一个新站点、一个新文件，不会撞上上一次的事件。
   * @param hostFile 本机上的 jsonl
   * @param siteId 演示站点 id（容器里的文件名）
   */
  static consume(hostFile: string, siteId: string): void {
    const container = DocsShotsSettings.BACKEND_CONTAINER;
    const target = `/tmp/uvmeter-docs-shots/${siteId}.jsonl`;
    execFileSync('docker', ['exec', container, 'mkdir', '-p', '/tmp/uvmeter-docs-shots'], { stdio: 'inherit' });
    execFileSync('docker', ['cp', hostFile, `${container}:${target}`], { stdio: 'inherit' });
    // 与 `make seed` 同一个二进制（容器里 watchexec 编出来的 debug 版）；日志只留警告以上：每批一行的 info 有几百行
    execFileSync('docker', ['exec', '-e', 'RUST_LOG=warn', container, './target/debug/uvmeter', 'consume', '--from-file', target], {
      stdio: 'inherit',
    });
    execFileSync('docker', ['exec', container, 'rm', '-f', target], { stdio: 'inherit' });
  }

  /**
   * 容器的一个标签 / 环境变量（给 `LocalGuard` 核对用）。
   * @returns 取不到时空串
   */
  static inspect(container: string, format: string): string {
    try {
      return execFileSync('docker', ['inspect', container, '--format', format], { encoding: 'utf-8' }).trim();
    } catch {
      return '';
    }
  }
}
