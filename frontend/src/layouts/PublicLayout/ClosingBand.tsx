import EntryLink from '@/layouts/PublicLayout/EntryLink';

interface ClosingBandProps {
  title: string;
  text: string;
  /** 访客看到的按钮字（去登录）；已登录时由 `EntryLink` 直接去站点列表。 */
  action: string;
}

/**
 * 公开页收尾的主色整块（设计稿 01 Home 收尾与 T1 工具页收尾同一种）：标题 + 一句话 + 深色按钮
 * （在主色上反过来用 ground 底 + brand-text 字）。块上的字是 on-brand 白。
 * 2026-12-07 随工具页抽出，首页同日改用这里（原 `pages/Home/sections/Closing` 已删）。
 */
const ClosingBand = ({ title, text, action }: ClosingBandProps) => (
  <section className="flex flex-wrap items-center justify-between gap-6 rounded-modal bg-brand p-9 text-on-brand max-md:p-7">
    <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-2">
      <h2 className="m-0 font-display text-[28px] font-bold tracking-[-0.02em]">{title}</h2>
      <p className="m-0 text-[15px]">{text}</p>
    </div>
    <EntryLink className="inline-flex min-h-12 items-center rounded-btn bg-ground px-5 text-[15px] font-semibold text-brand-text no-underline hover:text-brand-text-h">
      {action}
    </EntryLink>
  </section>
);

export default ClosingBand;
