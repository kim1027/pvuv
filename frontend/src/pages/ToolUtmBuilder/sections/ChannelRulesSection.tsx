import { FormattedMessage, useIntl } from 'react-intl';
import { ChannelChip } from '@/components/ChannelChip';
import { SiteConfig } from '@/core/site/config';
import { ToolUtmBuilderContent } from '@/pages/ToolUtmBuilder/content';

/**
 * 「How does Uvmeter pick the channel?」（设计稿 T1 `#channels`）：规则按判定顺序列成表，第一列是渠道胶囊。
 * 不用 `DocsTable`：那张表的第一列是等宽文字，这里第一列要放胶囊（KitV2 09 ChannelChip）。字在语言包 `tools.utm.channels.*` / `tools.utm.rule.*`。
 */
const ChannelRulesSection = () => {
  const intl = useIntl();
  const brand = { brand: SiteConfig.NAME };
  return (
    <section id="channels" className="flex flex-wrap items-start gap-x-10 gap-y-6">
      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-3 [&>p]:m-0 [&>p]:text-[15px] [&>p]:leading-[1.7]">
        <h2 className="m-0 font-display text-[28px] font-bold tracking-[-0.02em] text-ink">
          {intl.formatMessage({ id: 'tools.utm.channels.title' }, brand)}
        </h2>
        <p>
          <FormattedMessage id="tools.utm.channels.order" values={brand} />
        </p>
        <p>
          <FormattedMessage id="tools.utm.channels.case" />
        </p>
      </div>
      <div className="min-w-0 flex-[1.4_1_520px] overflow-x-auto rounded-[14px] border border-line">
        <table className="w-full min-w-[460px] border-collapse text-[13px]">
          <thead>
            <tr className="bg-surface text-left">
              <th className="w-24 px-3.5 py-2.5 font-mono text-[10px] font-medium tracking-[0.08em] text-muted">
                {intl.formatMessage({ id: 'tools.utm.channels.colChannel' })}
              </th>
              <th className="px-3.5 py-2.5 font-mono text-[10px] font-medium tracking-[0.08em] text-muted">
                {intl.formatMessage({ id: 'tools.utm.channels.colWhen' })}
              </th>
            </tr>
          </thead>
          <tbody>
            {ToolUtmBuilderContent.RULES.map(([name, when]) => (
              <tr key={name} className="border-t border-line align-top">
                <td className="px-3.5 py-2.5">
                  <ChannelChip name={name} />
                </td>
                <td className="px-3.5 py-2.5 leading-relaxed">{intl.formatMessage(when)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ChannelRulesSection;
