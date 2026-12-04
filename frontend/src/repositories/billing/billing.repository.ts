import { HttpClient, type HttpResponse } from '@uvmeter/http-client';
import { inject, injectable } from '@uvmeter/ioc';
import { BaseRepository } from '@/repositories/base.repository';
import { type BillingOverview, BillingOverviewSchema, type Usage, UsageSchema } from '@/repositories/billing/schema';

/** 计费接口的路径。 */
class BillingApi {
  static readonly SUBSCRIPTION = '/billing/subscription';
  static readonly USAGE = '/billing/usage';
}

/**
 * 计费接口调用层（Plan & usage 页与侧栏套餐块）。目前只有读：结账、取消、门户等付费模式的操作随付费界面（M1–M3）一起加。
 */
@injectable()
export class BillingRepository extends BaseRepository {
  constructor(@inject(HttpClient) http: HttpClient) {
    super(http);
  }

  /** 此刻生效的套餐。 */
  overview(): Promise<HttpResponse<BillingOverview>> {
    return this.http.get(BillingApi.SUBSCRIPTION, { schema: BillingOverviewSchema });
  }

  /** 本月与最近 6 个月的真人 pageview。 */
  usage(): Promise<HttpResponse<Usage>> {
    return this.http.get(BillingApi.USAGE, { schema: UsageSchema });
  }
}
