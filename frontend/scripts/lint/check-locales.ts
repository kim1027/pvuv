import { readdir, readFile } from 'node:fs/promises';
import en from '@/locales/en';
import { messages as zh } from '@/locales/zh';

/**
 * 语言包检查，`bun run locales:check`（在 `bun run lint` 里）。照 meme 的 `scripts/lint/check-locales.ts` 移植（2026-12-07 i18n 第 1 期，
 * 系统设计 `docs/design/2026-12-07-i18n-zh.md` §3），查语言包本身与代码之间对不对：
 *
 * 1. **英文值不为空、没有汉字**：英文是唯一的原文，中文粘进英文包的在这里拦住。
 * 2. **占位参数与富文本标签配平**：ICU 的花括号要配平；`<b>` 这类标签要有收尾。少一个的症状是 react-intl 在控制台报错、界面漏字。
 * 3. **代码里写死的 key 都存在**：`id: 'home.x'` / `id="home.x"` 拼错了，运行时只会原样显示 key。只查字面量 key；
 *    拼出来的（模板字符串，如 `report.signal.${key}`）查不了，调用方自己保证。
 * 4. **译文对英文**（第 2 期起有 `src/locales/zh`）：译文里每条的占位参数、`select` 分支名、富文本标签与英文相同，不为空。
 *    key 一条不少由各模块的 `satisfies Record<keyof typeof en, string>` 在 typecheck 时保证，这里不重复。
 *    第 1 期还没有译文；2026-12-07 第 2 期在 {@link TRANSLATIONS} 登记了中文。
 *
 * 与 meme 的出入：meme 的译文检查同时拦「译文里有中文」（它的译文是西语等），本仓的译文就是中文，那一条只对英文查。
 *
 * `@/locales/...` 别名由 bun 按 frontend 的 tsconfig `paths` 解析，所以本脚本要在 frontend 目录下跑（`bun run locales:check` 正是如此）。
 */
class LocaleCheck {
  /** 源码里认作「语言包 key」的写法：`id: 'a.b'` 与 JSX 的 `id="a.b"`。 */
  private static readonly ID_PATTERNS = [/\bid:\s*['"]([a-z][\w-]*(?:\.[\w-]+)+)['"]/g, /\bid=["']([a-z][\w-]*(?:\.[\w-]+)+)["']/g];

  private static readonly CJK = /\p{Script=Han}/u;

  /** 各译文（语言代码 → 已合成的文案表）。2026-12-07 第 2 期登记中文。 */
  private static readonly TRANSLATIONS: ReadonlyArray<readonly [string, Readonly<Record<string, string>>]> = [['zh', zh]];

  static async run(): Promise<number> {
    const source = en as Record<string, string>;
    const problems = [
      ...LocaleCheck.values(source),
      ...(await LocaleCheck.usedKeys(source)),
      ...LocaleCheck.TRANSLATIONS.flatMap(([tag, messages]) => LocaleCheck.translation(tag, messages, source)),
    ];
    if (problems.length === 0) {
      const counts = LocaleCheck.TRANSLATIONS.map(([tag, messages]) => `，${tag} ${Object.keys(messages).length} 条`).join('');
      console.log(`[locales:check] ok: en ${Object.keys(source).length} 条${counts}`);
      return 0;
    }
    for (const problem of problems) console.error(`[locales:check] ERROR ${problem}`);
    console.error(`\n语言包检查未通过：${problems.length} 处`);
    return 1;
  }

  private static values(source: Record<string, string>): string[] {
    const problems: string[] = [];
    for (const [key, text] of Object.entries(source)) {
      if (typeof text !== 'string' || !text.trim()) {
        problems.push(`en 值为空: ${key}`);
        continue;
      }
      if (LocaleCheck.CJK.test(text)) problems.push(`en 里有汉字（英文是原文）: ${key}`);
      if (!LocaleCheck.balanced(text)) problems.push(`en 花括号没配平: ${key}`);
      const unclosed = LocaleCheck.unclosedTags(text);
      if (unclosed.length > 0) problems.push(`en 富文本标签没收尾（${unclosed.join(' ')}）: ${key}`);
    }
    return problems;
  }

  /**
   * 一种译文对英文的核对：每条 key 英文里都有、不为空、花括号配平，并且**骨架与英文相同** —— 同样的占位参数（名字与类型）、
   * `select` 的分支名、富文本标签。复数的分支名不比（各语言的复数类别本来就不同，中文只有 other），只要求有 `other`。
   */
  private static translation(tag: string, translated: Record<string, string>, source: Record<string, string>): string[] {
    const problems: string[] = [];
    for (const [key, text] of Object.entries(translated)) {
      const original = source[key];
      if (original === undefined) {
        problems.push(`${tag} 有英文里没有的 key: ${key}`);
        continue;
      }
      if (typeof text !== 'string' || !text.trim()) {
        problems.push(`${tag} 值为空: ${key}`);
        continue;
      }
      if (!LocaleCheck.balanced(text)) {
        problems.push(`${tag} 花括号没配平: ${key}`);
        continue;
      }
      const ours = LocaleCheck.skeleton(text);
      const theirs = LocaleCheck.skeleton(original);
      if (ours !== theirs) problems.push(`${tag} 的占位 / 分支 / 标签与英文不一致: ${key}（英文 ${theirs}，${tag} ${ours}）`);
    }
    return problems;
  }

  /**
   * 一条 ICU 消息的骨架：参数（`名字:类型`，`select` 再带排好序的分支名，复数类的只记有没有 `other`）与富文本标签名，排序后拼成一串。
   * 自己写一个小解析器而不是引 `@formatjs/icu-messageformat-parser`：它只是 react-intl 的间接依赖（meme 同样的理由）。
   */
  private static skeleton(text: string): string {
    const parts: string[] = [];
    LocaleCheck.parseMessage(text, 0, parts, false);
    const tags = [...text.matchAll(/<([A-Za-z][\w-]*)>/g)].map((match) => `<${match[1]}>`);
    return [...parts, ...tags].sort().join(' ');
  }

  /** 解析一段消息（顶层或某个分支的正文），把遇到的参数记进 `parts`；返回停下的位置（分支正文停在收尾的 `}` 上）。 */
  private static parseMessage(text: string, start: number, parts: string[], branch: boolean): number {
    let i = start;
    while (i < text.length) {
      const char = text[i];
      if (char === '}' && branch) return i;
      if (char === '{') {
        i = LocaleCheck.parseArgument(text, i + 1, parts);
        continue;
      }
      i++;
    }
    return i;
  }

  /** 从 `{` 后面开始解析一个参数，返回参数收尾 `}` 之后的位置。 */
  private static parseArgument(text: string, start: number, parts: string[]): number {
    const close = (from: number) => {
      const end = text.indexOf('}', from);
      return end < 0 ? text.length : end + 1;
    };
    const head = text.slice(start).match(/^\s*([\w#]+)\s*([,}])/);
    if (!head) return close(start);
    const name = head[1];
    let i = start + head[0].length;
    if (head[2] === '}') {
      parts.push(`${name}`);
      return i;
    }
    const type = text.slice(i).match(/^\s*(\w+)\s*([,}])/);
    if (!type) return close(i);
    i += type[0].length;
    if (type[2] === '}') {
      parts.push(`${name}:${type[1]}`);
      return i;
    }
    if (!['plural', 'select', 'selectordinal'].includes(type[1])) {
      // `{n, number, ::compact}` 这类带格式的参数：跳过格式部分
      parts.push(`${name}:${type[1]}`);
      return close(i);
    }
    const keys: string[] = [];
    while (i < text.length) {
      const option = text.slice(i).match(/^\s*(offset:\d+\s+)?([^\s{}]+)\s*\{/);
      if (!option) break;
      keys.push(option[2]);
      i = LocaleCheck.parseMessage(text, i + option[0].length, parts, true) + 1;
    }
    const rest = text.slice(i).match(/^\s*\}/);
    if (rest) i += rest[0].length;
    const shape = type[1] === 'select' ? keys.slice().sort().join('|') : keys.includes('other') ? 'other' : 'NO-OTHER';
    parts.push(`${name}:${type[1]}[${shape}]`);
    return i;
  }

  /** ICU 消息里 `{` 与 `}` 是否配平（单引号转义的字面花括号本仓不用，不处理）。 */
  private static balanced(text: string): boolean {
    let depth = 0;
    for (const char of text) {
      if (char === '{') depth++;
      if (char === '}') depth--;
      if (depth < 0) return false;
    }
    return depth === 0;
  }

  /** 有开标签、没有对应收尾标签的富文本标签名（`<b>` 缺 `</b>`）。 */
  private static unclosedTags(text: string): string[] {
    const opened = [...text.matchAll(/<([A-Za-z][\w-]*)>/g)].map((match) => match[1]);
    return opened.filter((name) => !text.includes(`</${name}>`)).map((name) => `<${name}>`);
  }

  private static async usedKeys(source: Record<string, string>): Promise<string[]> {
    // 只认语言包里出现过的模块前缀，免得把业务对象的 `id: 'a.b'` 误当成文案 key
    const modules = new Set(Object.keys(source).map((key) => key.split('.')[0]));
    const problems: string[] = [];
    // 用 node:fs 而不是 Bun.Glob：本文件会被 frontend 的 tsc 一并检查，而 frontend 没装 bun 的类型
    const entries = await readdir('src', { recursive: true });
    for (const entry of entries) {
      const file = `src/${entry}`;
      if (!/\.tsx?$/.test(file)) continue;
      if (file.startsWith('src/locales/') || file === 'src/routeTree.gen.ts') continue;
      const code = await readFile(file, 'utf8');
      for (const pattern of LocaleCheck.ID_PATTERNS) {
        for (const match of code.matchAll(pattern)) {
          const key = match[1];
          if (!modules.has(key.split('.')[0])) continue;
          if (!(key in source)) problems.push(`${file} 用到了不存在的 key: ${key}`);
        }
      }
    }
    return problems;
  }
}

process.exit(await LocaleCheck.run());
