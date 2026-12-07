import { injectable } from '@uvmeter/ioc';
import { makeAutoObservable } from 'mobx';
import { ConversionMath } from '@/core/tools/conversion-math';
import type { RateCalcFields } from '@/core/tools/domain';

/**
 * 公开工具页 `/conversion-rate-calculator` 的转化率计算器状态（页面级，有 `dispose`；设计稿 T3 `ConversionRateCard`，2026-12-07）。
 * 只存用户敲的字；算法在 `ConversionMath`（纯算术、不发请求）。服务端渲染时永远是空的初始状态。
 */
@injectable()
export class RateCalcStore {
  /** 初始与「Clear」：都空着，币种缺省 USD（同目标的币种缺省，设计稿 `PRESETS.empty`）。 */
  static readonly EMPTY: RateCalcFields = { visitors: '', conversions: '', revenue: '', currency: 'USD', bots: '' };

  fields: RateCalcFields = RateCalcStore.EMPTY;

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
  }

  get math(): ConversionMath {
    return new ConversionMath(this.fields);
  }

  set(key: keyof RateCalcFields, value: string): void {
    this.fields = { ...this.fields, [key]: value };
  }

  /** 整组换掉：「Try an example」与正文四个配方的「Try these numbers in the calculator ↑」。 */
  fill(fields: RateCalcFields): void {
    this.fields = fields;
  }

  clear(): void {
    this.fields = RateCalcStore.EMPTY;
  }

  dispose(): void {
    this.clear();
  }
}
