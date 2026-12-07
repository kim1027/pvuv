import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { DocShots } from '@/core/docs/doc-shots';
import { DocsShotsSettings, type WrittenShot } from './domain';

/**
 * 写图与清单。清单（`src/core/docs/doc-shots.json`）每次**整份重写**，只登记这次实际产出的图：页面只认清单
 * （`DocShots.find`，清单里没有的图不画截图框），所以清单与 `public/` 里的文件必须是同一次运行的结果。
 * 不再产出的旧图文件不在这里删（可能是别的语言 / 主题手工留着的），由提交的人决定。
 */
export class ShotManifest {
  private readonly written: WrittenShot[] = [];

  /** @param root `frontend/` 目录 */
  constructor(private readonly root: string) {}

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
