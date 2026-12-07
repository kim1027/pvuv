import { useIntl } from 'react-intl';
import { ButtonStyle } from '@/components/Button';
import { Tag } from '@/components/Tag';
import type { FreeBeta } from '@/core/billing/free-beta';
import EntryLink from '@/layouts/PublicLayout/EntryLink';

/**
 * 免费内测横幅（设计稿 07d 访客 / 07e 已登录 / 07f 通知期，2026-12-04 产品负责人「确认，不限量，不写邮件通知」→
 * 「提前一个月告诉用户，结束后回落到 Free」）：紫色淡底 brandBg · FREE BETA 胶囊 · 一行标题 · 一行正文 · 本屏唯一的主按钮。
 *
 * 显不显示由定价页按 `FreeBeta.on` 决定（编排在父层），标题与正文取 `FreeBeta`（与 Plan & usage 同一份），这里只管长相。
 * 按钮用 `EntryLink`：访客去登录（Start free）、已登录去站点列表（Go to your sites），「去哪」不在这里再判一次。
 * 其余几个字在语言包 `pricing.beta.*`。
 * @param beta 内测状态（07f 时标题与正文写出结束日）
 */
const BetaBanner = ({ beta }: { beta: FreeBeta }) => {
  const intl = useIntl();
  return (
    <aside
      aria-label={intl.formatMessage({ id: 'pricing.beta.label' })}
      className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5 rounded-[18px] bg-brand-bg px-[22px] py-5"
    >
      <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Tag tone="brand">{intl.formatMessage({ id: 'pricing.beta.tag' })}</Tag>
          <h2 className="m-0 font-display text-xl font-bold text-ink">{beta.title(intl)}</h2>
        </div>
        <p className="m-0 text-[15px] leading-relaxed text-body">{beta.body(intl)}</p>
      </div>
      <EntryLink
        className={`${ButtonStyle.of('primary', 'l')} no-underline hover:text-on-brand`}
        signedIn={intl.formatMessage({ id: 'pricing.beta.signedIn' })}
      >
        {intl.formatMessage({ id: 'pricing.startFree' })}
      </EntryLink>
    </aside>
  );
};

export default BetaBanner;
