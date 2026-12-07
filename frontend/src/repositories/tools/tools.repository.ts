import { HttpClient, type HttpResponse } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { BaseRepository } from '@/repositories/base.repository';
import { type ChannelCheck, ChannelCheckSchema } from '@/repositories/tools/schema';

/** 工具页接口的路径（公开、不要登录）。 */
class ToolsApi {
  static readonly CHANNEL = '/tools/channel';
}

/**
 * 免费工具页的接口调用层（2026-12-07，`/utm-builder` 起）。这些接口公开、不落库、不读库：只把 core 的规则借给页面用，
 * 好让工具页说的与报表实际做的是同一份规则（渠道判定不在前端复制一份）。
 */
@injectable()
export class ToolsRepository extends BaseRepository {
  constructor(@inject(HttpClient) http: HttpClient) {
    super(http);
  }

  /**
   * 这条链接在 Uvmeter 里会归到哪个渠道。
   * @param url 完整链接（查询参数由 `HttpClient` 编码）
   */
  channel(url: string): Promise<HttpResponse<ChannelCheck>> {
    return this.http.get(ToolsApi.CHANNEL, { params: { url }, schema: ChannelCheckSchema });
  }
}
