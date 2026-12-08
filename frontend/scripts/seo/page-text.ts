import { SnapshotCheck } from '@root/scripts/prerender/snapshot-check';
import type { PageZones } from './domain';

/**
 * 从服务端渲染的 HTML 里读出搜索要素：按 `KeywordZone` 切好的文字、meta 内容、JSON-LD 类型。`seo:live` 用。
 *
 * 用正则读而不是起浏览器：线上巡检只发 GET，不该依赖本机 Chrome（构建后一步的 `PageMarkdown` 才需要算样式）。
 * 页面是 React 渲染出来的规整 HTML（属性值里的 `<` `>` 已转义），够用。
 */
export class PageText {
  /**
   * 行内标签：去掉时不补空格。React 在相邻的文字表达式之间插 `<!-- -->`、强调词包 `<strong>`，补空格的话中文
   * 「转化<strong>漏斗</strong>」会被拆成「转化 漏斗」，按原样子串比对就对不上了。别的标签（段落、标题、单元格）去掉时补一个空格，
   * 免得相邻两块的词粘在一起。
   */
  private static readonly INLINE: ReadonlySet<string> = new Set([
    'a',
    'abbr',
    'b',
    'bdi',
    'cite',
    'code',
    'data',
    'em',
    'i',
    'kbd',
    'mark',
    'q',
    's',
    'small',
    'span',
    'strong',
    'sub',
    'sup',
    'time',
    'u',
    'var',
  ]);

  /** 整块丢掉的元素：里面的字不是给人读的正文（SVG 的 `<title>`、脚本、样式）。 */
  private static readonly DROPPED = /<(script|style|template|noscript|svg)\b[\s\S]*?<\/\1>/gi;

  private static readonly ENTITIES: Readonly<Record<string, string>> = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
  };

  /**
   * @param html 整份页面
   * @returns 各位置的文字；页面没有 `<main>` 时 `firstParagraph` / `body` 退到 `<body>`
   */
  static zones(html: string): PageZones {
    const headEnd = html.indexOf('</head>');
    const head = html.slice(0, headEnd);
    const body = html.slice(headEnd);
    const main = body.match(/<main\b[^>]*>([\s\S]*)<\/main>/i)?.[1] ?? body;
    const paragraphs = PageText.inner(main, /<p\b[^>]*>([\s\S]*?)<\/p>/gi);
    return {
      title: PageText.text(head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ''),
      h1: PageText.inner(body, /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi).join(' | '),
      description: PageText.meta(head, 'name', 'description'),
      h2h3: PageText.inner(body, /<(h2|h3)\b[^>]*>([\s\S]*?)<\/\1>/gi).join(' | '),
      firstParagraph: paragraphs.find((paragraph) => paragraph) ?? '',
      body: PageText.text(main),
    };
  }

  /**
   * 某条 meta 的 content（实体已解码；没有给空串）。
   * @param key `name` 或 `property`
   */
  static meta(html: string, key: 'name' | 'property', value: string): string {
    const tag = SnapshotCheck.tags(html, 'meta', key, value)[0];
    return tag ? PageText.decode(SnapshotCheck.attrOf(tag, 'content')) : '';
  }

  /**
   * 页面里所有 JSON-LD 出现过的 `@type`（含 `@graph` 与嵌套的对象，如 `offers` 里的 `Offer`）。
   * @returns `invalid` 是解析不了的块数（结构化数据写坏了，搜索引擎整块丢弃）
   */
  static jsonLdTypes(html: string): { readonly types: ReadonlySet<string>; readonly invalid: number } {
    const types = new Set<string>();
    let invalid = 0;
    for (const match of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
      try {
        PageText.collectTypes(JSON.parse(match[1]), types);
      } catch {
        invalid += 1;
      }
    }
    return { types, invalid };
  }

  private static collectTypes(value: unknown, into: Set<string>): void {
    if (Array.isArray(value)) {
      for (const item of value) PageText.collectTypes(item, into);
      return;
    }
    if (!value || typeof value !== 'object') return;
    for (const [key, item] of Object.entries(value)) {
      if (key === '@type') {
        for (const type of Array.isArray(item) ? item : [item]) if (typeof type === 'string') into.add(type);
        continue;
      }
      PageText.collectTypes(item, into);
    }
  }

  /** 每个匹配的最后一个捕获组转成文字（多个捕获组时，前面的是标签名）。 */
  private static inner(html: string, pattern: RegExp): string[] {
    return [...html.matchAll(pattern)].map((match) => PageText.text(match[match.length - 1]));
  }

  /** HTML 片段 → 可见文字：丢整块、去注释、去标签（见 {@link INLINE}）、解实体、合并空白。 */
  private static text(fragment: string): string {
    const stripped = fragment
      .replace(PageText.DROPPED, ' ')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<\/?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*>/g, (_, name: string) => (PageText.INLINE.has(name.toLowerCase()) ? '' : ' '));
    return PageText.decode(stripped).replace(/\s+/g, ' ').trim();
  }

  private static decode(text: string): string {
    return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (entity, code: string) => {
      if (code[0] !== '#') return PageText.ENTITIES[code.toLowerCase()] ?? entity;
      const point = code[1].toLowerCase() === 'x' ? Number.parseInt(code.slice(2), 16) : Number.parseInt(code.slice(1), 10);
      return String.fromCodePoint(point);
    });
  }
}
