import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { DocShots } from '@/core/docs/doc-shots';
import { DocsShotsSettings, type WrittenShot } from './domain';

/**
 * 写图与清单。清单（`src/core/docs/doc-shots.json`）每次**整份重写**，只登记这次实际产出的图（`--only` 时加上别的页原有的条目）：页面只认清单
 * （`DocShots.find`，清单里没有的图不画截图框），所以清单与 `public/` 里的文件必须是同一次运行的结果。
 * 不再产出的旧图文件不在这里删（可能是别的语言 / 主题手工留着的），由提交的人决定。
 */
export class ShotManifest {
  private readonly written: WrittenShot[];

  /**
   * @param root `frontend/` 目录
   * @param kept 这次不重拍、原样留在清单里的条目（`--only` 时其余页面的图；整套重拍时为空）
   */
  constructor(
    private readonly root: string,
    kept: readonly WrittenShot[] = [],
  ) {
    this.written = [...kept];
  }

  /**
   * 只重拍某几页时的清单（2026-12-08 `--only`）：现有清单里**别的页**的条目原样留下，这几页的条目由这次运行重新写。
   * 为什么要有：整套重拍会把所有旧图重新编码一遍（字节变了、画面没变），只加一页时 diff 里全是噪音；本地栈被别的进程重启时，
   * 整套跑十几分钟也更容易中途失败。
   * @param root `frontend/` 目录
   * @param pages 这次要拍的页（`ShotPage.page`）
   */
  static async forPages(root: string, pages: readonly string[]): Promise<ShotManifest> {
    const current = JSON.parse(await readFile(join(root, DocsShotsSettings.MANIFEST), 'utf8')) as WrittenShot[];
    const prefixes = pages.map((page) => `${DocShots.ROOT}/${page}/`);
    return new ShotManifest(
      root,
      current.filter((shot) => !prefixes.some((prefix) => shot.path.startsWith(prefix))),
    );
  }

  /**
   * 写一张图，记进清单。
   * @param path 站内地址（`DocShots.path(...)`）
   */
  async add(path: string, bytes: Buffer, width: number, height: number): Promise<void> {
    if (!path.startsWith(`${DocShots.ROOT}/`)) throw new Error(`shot path outside ${DocShots.ROOT}: ${path}`);
    const file = join(this.root, DocsShotsSettings.PUBLIC_DIR, path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, bytes);
    this.written.push({ path, width, height });
  }

  /** 按地址排序写出清单（排序让每次重跑的 diff 只有真变了的那几行）。 */
  async save(): Promise<void> {
    const sorted = [...this.written].sort((a, b) => a.path.localeCompare(b.path));
    await writeFile(join(this.root, DocsShotsSettings.MANIFEST), `${JSON.stringify(sorted, null, 2)}\n`);
  }
}
