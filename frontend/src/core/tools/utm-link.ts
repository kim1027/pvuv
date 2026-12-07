import type { UtmAddressState, UtmFields, UtmTag } from '@/core/tools/domain';

/**
 * 一组 UTM 输入能拼出的链接（设计稿 T1 `UtmBuilderCard`，2026-12-07）：网址是否可用、还缺哪几个必填参数、拼好的链接，
 * 以及拿去问后端「归到哪个渠道」的那条地址。生成器（`UtmBuilderStore`）与工具页正文的五个示例链接都用它，
 * 所以页面上写的示例链接与生成器拼出来的永远是同一种写法。
 *
 * 拼法一律走 `URL` / `URLSearchParams`，不手拼字符串：原地址已有的查询参数保留、`#` 后面的留在末尾、已有的同名 UTM 参数被这里填的替换
 * （正文问答「What if my page address already has a ? in it?」的承诺）。代价：`URLSearchParams` 会把整段查询串按
 * `application/x-www-form-urlencoded` 重写一遍（`%20` 变 `+`、没有值的 `?flag` 变 `?flag=`），含义不变。
 *
 * 渠道**不在这里判**：判定只在 `uvmeter-core` 的 `ChannelClassifier` 里有一份，经 `GET /api/tools/channel` 调用（`ToolsRepository`）。
 */
export class UtmLink {
  /** 参数在地址里的名字，按设计稿的排列顺序（也是拼进地址的顺序）。 */
  static readonly PARAMS: Readonly<Record<UtmTag, string>> = {
    source: 'utm_source',
    medium: 'utm_medium',
    campaign: 'utm_campaign',
    term: 'utm_term',
    content: 'utm_content',
  };

  /** 必填的三个（设计稿 T1：utm_source / utm_medium / utm_campaign · required）。 */
  static readonly REQUIRED: readonly UtmTag[] = ['source', 'medium', 'campaign'];

  /** 全部清空时的一组值（初始状态与「Clear」）。 */
  static readonly EMPTY: UtmFields = { url: '', source: '', medium: '', campaign: '', term: '', content: '' };

  /**
   * 网址还不能用时，问渠道用的占位地址。渠道只看 utm_source / utm_medium 与地址里的广告点击 ID（`ChannelInput`，工具页没有来源网站），
   * 网址不合法时本来就读不出点击 ID，所以换成这个保留域名（RFC 2606）不改变结果 —— 设计稿 T1a 要求网址错了渠道照常显示。
   */
  private static readonly PROBE_BASE = 'https://example.com/';

  private readonly page: URL | null;
  private readonly values: UtmFields;

  /** @param fields 用户原样敲的字；首尾空白在这里去掉（粘贴时常带空格，带进链接会变成 `+`） */
  constructor(fields: UtmFields) {
    this.values = {
      url: fields.url.trim(),
      source: fields.source.trim(),
      medium: fields.medium.trim(),
      campaign: fields.campaign.trim(),
      term: fields.term.trim(),
      content: fields.content.trim(),
    };
    this.page = UtmLink.parsePage(this.values.url);
  }

  /** 网址框的状态：空 · 不合法（T1a）· 可用。 */
  get address(): UtmAddressState {
    if (!this.values.url) return 'empty';
    return this.page ? 'ok' : 'invalid';
  }

  /** 还没填的必填参数（地址里的名字，如 `utm_campaign`），按设计稿顺序。 */
  get missing(): string[] {
    return UtmLink.REQUIRED.filter((tag) => !this.values[tag]).map((tag) => UtmLink.PARAMS[tag]);
  }

  /** 拼好的链接；网址不可用或必填没填齐时为 null（结果框显示还差什么）。 */
  get href(): string | null {
    if (!this.page || this.missing.length > 0) return null;
    return this.tagged(this.page).href;
  }

  /**
   * 拿去问渠道的地址。utm_source 与 utm_medium 都空着时为 null：什么都没填就问，后端只会答 Direct，那不是用户想知道的
   * （设计稿 T1 空状态写「Fill in utm_source or utm_medium to see the channel.」）。
   * 必填没填齐也照问：渠道只看 source / medium，campaign 不影响结果，边填边能看到渠道（设计稿的行为）。
   */
  get probe(): string | null {
    if (!this.values.source && !this.values.medium) return null;
    return this.tagged(this.page ?? new URL(UtmLink.PROBE_BASE)).href;
  }

  /** 去掉首尾空白后的 utm_medium（「doesn’t know the medium」提示与一键改正要拿它和后端回的建议比对）。 */
  get medium(): string {
    return this.values.medium;
  }

  /** utm_term / utm_content 填了没有（填了就把可选那一栏展开，设计稿 `optOpen`）。 */
  get hasOptional(): boolean {
    return Boolean(this.values.term || this.values.content);
  }

  /** 在 `base` 的副本上写入五个参数：有值就设（替换已有的同名参数），没值就删掉原地址里的同名参数。 */
  private tagged(base: URL): URL {
    const url = new URL(base.href);
    for (const tag of Object.keys(UtmLink.PARAMS) as UtmTag[]) {
      const value = this.values[tag];
      if (value) url.searchParams.set(UtmLink.PARAMS[tag], value);
      else url.searchParams.delete(UtmLink.PARAMS[tag]);
    }
    return url;
  }

  /**
   * 网址可用 = 能被 `URL` 解析、协议是 http / https、主机名里有点且不在开头（照设计稿 `parseUrl`）：
   * 挡掉忘写 `https://` 的 `example.com/pricing`（会被当成相对路径解析失败）和 `https://localhost` 这类别人点不到的地址。
   */
  private static parsePage(raw: string): URL | null {
    if (!raw || !URL.canParse(raw)) return null;
    const url = new URL(raw);
    const web = url.protocol === 'https:' || url.protocol === 'http:';
    return web && url.hostname.indexOf('.') > 0 ? url : null;
  }
}
