import { HttpClient } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { makeAutoObservable, runInAction } from 'mobx';
import type { UtmFields } from '@/core/tools/domain';
import { UtmLink } from '@/core/tools/utm-link';
import { ToolsRepository } from '@/repositories/tools/tools.repository';
import type { ChannelState } from '@/stores/utm-builder/domain';

/**
 * 公开工具页 `/utm-builder` 的生成器状态（页面级，有 `dispose`；设计稿 T1 `UtmBuilderCard`，2026-12-07）。
 *
 * 链接在浏览器里当场拼（`UtmLink`）；渠道问后端（`GET /api/tools/channel`，判定只在 core 的 `ChannelClassifier` 里有一份）。
 * 设计稿写的是「把 core 编成 wasm 在页面里跑、什么都不出浏览器」，2026-12-07 的接口契约改成了调源站接口（不落库、不读库），
 * 所以页面上那句改成「Nothing you type is saved.」，不再说不出浏览器。
 *
 * 公开页是预渲染的访客版：服务端渲染时这里永远是空状态，不发请求（请求只由用户输入触发，`set` / `fill` 只在浏览器里被调用）。
 */
@injectable()
export class UtmBuilderStore {
  /** 停手多久再问渠道（契约：输入停顿 300ms 再请求）：边打字边问只会白发请求，旧的回答还可能晚到。 */
  private static readonly CHECK_DELAY_MS = 300;
  /** 后端「地址不合法」的业务码（code 40051），工具接口唯一会回的业务失败；与源站登记的 errcode 逐字一致。 */
  private static readonly URL_INVALID = 'ERR_TOOL_URL_INVALID';
  /** 设计稿 T1a 的原句。 */
  private static readonly ADDRESS_FORMAT = 'Enter the full page address, starting with https:// — for example https://example.com/pricing.';

  fields: UtmFields = UtmLink.EMPTY;
  channel: ChannelState = { kind: 'idle' };
  private timer: ReturnType<typeof setTimeout> | null = null;
  /** 每次发问加一：晚到的旧回答（用户又改了字）对不上号就丢掉。 */
  private ticket = 0;

  constructor(
    @inject(ToolsRepository) private readonly repo: ToolsRepository,
    @inject(HttpClient) private readonly http: HttpClient,
  ) {
    makeAutoObservable<UtmBuilderStore, 'repo' | 'http' | 'timer' | 'ticket'>(
      this,
      { repo: false, http: false, timer: false, ticket: false },
      { autoBind: true },
    );
  }

  /** 当前输入能拼出的链接（网址状态、缺的参数、拼好的地址）。 */
  get link(): UtmLink {
    return new UtmLink(this.fields);
  }

  /**
   * 网址框下的就地错误（设计稿 T1a）：本地就看得出不是完整的 http(s) 网址时用设计稿那句；本地放过、后端说不合法时（如超过 2048 字节）用后端那句。
   * 没有错误为 null（显示网址框的说明）。
   */
  get addressError(): string | null {
    if (this.link.address === 'invalid') return UtmBuilderStore.ADDRESS_FORMAT;
    return this.channel.kind === 'rejected' ? this.channel.message : null;
  }

  /**
   * 设计稿 T1b「Uvmeter doesn’t know the medium “x”」要不要显示、显示哪个 medium 与建议。只认**这一次**问到的、且就是框里现在的 medium
   * 的回答：边打字时旧回答还没刷新，不拿它去说新敲的字。
   */
  get mediumHint(): { medium: string; suggestion: string | null } | null {
    if (this.channel.kind !== 'ready' || this.channel.check.medium_known) return null;
    if (!this.channel.medium || this.channel.medium !== this.link.medium) return null;
    return { medium: this.channel.medium, suggestion: this.channel.check.medium_suggestion };
  }

  /** 改一个框。 */
  set(key: keyof UtmFields, value: string): void {
    this.fields = { ...this.fields, [key]: value };
    this.scheduleCheck();
  }

  /** 整组换掉：正文五个示例的「Try these values in the builder ↑」。 */
  fill(fields: UtmFields): void {
    this.fields = fields;
    this.scheduleCheck();
  }

  clear(): void {
    this.fill(UtmLink.EMPTY);
  }

  /**
   * 「Use email」：把 utm_medium 换成后端建议的那个（设计稿 T1b）。经 `mediumHint`：只在建议对应的正是框里现在的 medium 时生效，
   * 用户已经改了字、旧建议还没刷新时点到也不会改错。
   */
  applySuggestion(): void {
    const suggestion = this.mediumHint?.suggestion;
    if (!suggestion) return;
    this.set('medium', suggestion);
  }

  dispose(): void {
    this.stopCheck();
    this.fields = UtmLink.EMPTY;
    this.channel = { kind: 'idle' };
  }

  private scheduleCheck(): void {
    this.stopCheck();
    if (!this.link.probe) {
      this.channel = { kind: 'idle' };
      return;
    }
    // 上一次的结果先留着（不闪「—」），等新的回答来了再换；手上什么都没有时才显示在问
    if (this.channel.kind !== 'ready') this.channel = { kind: 'checking' };
    this.timer = setTimeout(() => void this.runCheck(), UtmBuilderStore.CHECK_DELAY_MS);
  }

  private async runCheck(): Promise<void> {
    const probe = this.link.probe;
    const medium = this.link.medium;
    const ticket = ++this.ticket;
    if (!probe) return;
    const res = await this.repo.channel(probe);
    if (ticket !== this.ticket) return;
    runInAction(() => {
      if (this.http.isOk(res)) {
        this.channel = { kind: 'ready', check: res.data, medium };
        return;
      }
      this.channel = res.errcode === UtmBuilderStore.URL_INVALID ? { kind: 'rejected', message: res.message } : { kind: 'failed' };
    });
  }

  private stopCheck(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.ticket++;
  }
}
