import { execFileSync } from 'node:child_process';
import { DevStack } from './dev-stack';
import { DocsShotsSettings } from './domain';

/**
 * 开跑前的闸门：这个脚本会建账号、写站点、灌事件，**只许对本机的开发环境**。任何一条对不上就退出，不做一半。
 *
 * 核对的是「真正会被写的地方」，而不只是脚本里的常量：
 * 1. 前端与 backend 的地址是 localhost；
 * 2. docker 连的是本机（`DOCKER_HOST` / 当前 context 是 unix socket），不是远程主机；
 * 3. 两个容器属于 compose 项目 `uvmeter-dev`；
 * 4. backend 容器里的库连接串指向 compose 的 `db` 服务（`consume` 写的是它连的库 —— 万一 `.env.dev` 被改成了线上库，就在这里停下）。
 *    连接串里有密码，只取主机名比较，不打印。
 */
export class LocalGuard {
  private static readonly LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);
  /** backend 容器里允许的库主机：compose 的服务名，或本机。 */
  private static readonly DB_HOSTS = new Set(['db', 'localhost', '127.0.0.1']);

  /** 有一条不满足就抛错（入口打印后退出码 1）。 */
  static async check(): Promise<void> {
    for (const origin of [DocsShotsSettings.FRONTEND_ORIGIN, DocsShotsSettings.BACKEND_ORIGIN]) {
      if (!LocalGuard.LOCAL_HOSTS.has(new URL(origin).hostname)) throw new Error(`refusing to run: ${origin} is not localhost`);
    }
    LocalGuard.checkDocker();
    for (const container of [DocsShotsSettings.DB_CONTAINER, DocsShotsSettings.BACKEND_CONTAINER]) {
      const project = DevStack.inspect(container, '{{index .Config.Labels "com.docker.compose.project"}}');
      if (project !== DocsShotsSettings.COMPOSE_PROJECT) {
        throw new Error(`refusing to run: container ${container} is not part of compose project ${DocsShotsSettings.COMPOSE_PROJECT} (make up-d)`);
      }
    }
    LocalGuard.checkBackendDatabase();
    await LocalGuard.checkHealth();
  }

  private static checkDocker(): void {
    const host = process.env.DOCKER_HOST;
    if (host && !host.startsWith('unix://')) throw new Error(`refusing to run: DOCKER_HOST=${host} is not a local socket`);
    const endpoint = execFileSync('docker', ['context', 'inspect', '--format', '{{.Endpoints.docker.Host}}'], { encoding: 'utf-8' }).trim();
    if (!endpoint.startsWith('unix://')) throw new Error(`refusing to run: the current docker context points at ${endpoint}`);
  }

  private static checkBackendDatabase(): void {
    let raw = '';
    try {
      raw = execFileSync('docker', ['exec', DocsShotsSettings.BACKEND_CONTAINER, 'printenv', 'UVMETER_POSTGRES__URL'], { encoding: 'utf-8' }).trim();
    } catch {
      throw new Error('refusing to run: UVMETER_POSTGRES__URL is not set in the backend container');
    }
    const host = URL.canParse(raw) ? new URL(raw).hostname : '';
    if (!LocalGuard.DB_HOSTS.has(host)) throw new Error('refusing to run: the backend container is not connected to the local compose database');
  }

  private static async checkHealth(): Promise<void> {
    const res = await fetch(`${DocsShotsSettings.BACKEND_ORIGIN}/api/health`).catch(() => null);
    if (!res?.ok) throw new Error(`backend not reachable at ${DocsShotsSettings.BACKEND_ORIGIN} (make up-d)`);
  }
}
