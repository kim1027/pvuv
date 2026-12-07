import { ChannelChip } from '@/components/ChannelChip';
import { SiteConfig } from '@/core/site/config';
import { ToolUtmBuilderContent } from '@/pages/ToolUtmBuilder/content';

/**
 * 「How does Uvmeter pick the channel?」（设计稿 T1 `#channels`）：规则按判定顺序列成表，第一列是渠道胶囊。
 * 不用 `DocsTable`：那张表的第一列是等宽文字，这里第一列要放胶囊（KitV2 09 ChannelChip）。
 */
const ChannelRulesSection = () => (
  <section id="channels" className="flex flex-wrap items-start gap-x-10 gap-y-6">
    <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-3 [&>p]:m-0 [&>p]:text-[15px] [&>p]:leading-[1.7]">
      <h2 className="m-0 font-display text-[28px] font-bold tracking-[-0.02em] text-ink">How does {SiteConfig.NAME} pick the channel?</h2>
      <p>
        Each visit gets exactly one channel, from the first page of the visit. {SiteConfig.NAME} checks the rules top to bottom and stops at the
        first one that matches, so a link tagged <code>utm_medium=cpc</code> from a newsletter is still Paid.
      </p>
      <p>
        Case doesn’t matter for the channel: <code>Email</code> and <code>email</code> both count as Email. <code>fbclid</code> on its own doesn’t
        make a visit Paid, because Facebook adds it to links people share for free too.
      </p>
    </div>
    <div className="min-w-0 flex-[1.4_1_520px] overflow-x-auto rounded-[14px] border border-line">
      <table className="w-full min-w-[460px] border-collapse text-[13px]">
        <thead>
          <tr className="bg-surface text-left">
            <th className="w-24 px-3.5 py-2.5 font-mono text-[10px] font-medium tracking-[0.08em] text-muted">CHANNEL</th>
            <th className="px-3.5 py-2.5 font-mono text-[10px] font-medium tracking-[0.08em] text-muted">WHEN</th>
          </tr>
        </thead>
        <tbody>
          {ToolUtmBuilderContent.RULES.map(([name, when]) => (
            <tr key={name} className="border-t border-line align-top">
              <td className="px-3.5 py-2.5">
                <ChannelChip name={name} />
              </td>
              <td className="px-3.5 py-2.5 leading-relaxed">{when}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);

export default ChannelRulesSection;
