import type React from 'react';
import { useIntl } from 'react-intl';
import { ButtonStyle } from '@/components/Button';
import { Kicker } from '@/components/Card';
import { Link } from '@/core/router';

/**
 * 「How do I tag links for email, social and ads?」（设计稿 01 Home #utm，2026-12-07）：一句说清要加哪三个参数，链去免费的 UTM 工具页。
 * 首页只链这一个工具（另外三个规划中的工具做出来之前不提）；AI 渠道这里不提，工具页上有（设计稿 01 文件头）。
 * 价格栏紧跟在后面，所以这一节底部不留白（`pb-0`），与价格栏之间的距离由价格栏的上边距给。
 * 文案在语言包 `home.campaigns.*`；参数名是代码，写在 `<code>` 里不译。
 */
const Campaigns = () => {
  const intl = useIntl();
  return (
    <section id="utm" className="mx-auto max-w-[1200px] px-6 pt-16">
      <div className="flex flex-wrap items-center justify-between gap-7 rounded-modal border border-line bg-ground p-8">
        <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-2.5">
          <Kicker>{intl.formatMessage({ id: 'home.campaigns.kicker' })}</Kicker>
          <h2 className="m-0 font-display text-[30px] font-bold tracking-[-0.02em] text-ink">{intl.formatMessage({ id: 'home.campaigns.title' })}</h2>
          <p className="m-0 text-[15px] leading-relaxed">
            {intl.formatMessage(
              { id: 'home.campaigns.text' },
              { link: (chunks: React.ReactNode[]) => <Link to="/utm-builder">{chunks}</Link> },
            )}
          </p>
        </div>
        <Link to="/utm-builder" className={`${ButtonStyle.of('ghost', 'l')} no-underline hover:text-ink`}>
          {intl.formatMessage({ id: 'home.campaigns.button' })}
        </Link>
      </div>
    </section>
  );
};

export default Campaigns;
