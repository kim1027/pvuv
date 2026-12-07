import type React from 'react';
import { FormattedMessage, type IntlShape, useIntl } from 'react-intl';
import { Link } from '@/core/router';
import { type HowToStep, HowToSteps } from '@/components/HowToSteps';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { SiteConfig } from '@/core/site/config';

/**
 * 三步的文字与截图说明（设计稿 T1 `#where` 的 W5）。截图由截图脚本对真实控制台截出（示例站点「Sample app」，示例活动 dec-newsletter / newsletter /
 * email 就是正文第一个场景），清单里还没有就只显示文字步骤（`HowToSteps`）。各步截哪页、点什么、截哪一块在截图脚本的
 * `scripts/docs-shots/shot-pages/utm-builder.ts`（`UtmBuilderShots`），步骤名与这里的 `shot.id` 一致。
 * 字在语言包 `tools.utm.where.<步骤名>.*`；界面名字用 `<b>` / `<bc>`（`components/RichText`，即原来的 `UiName`）。
 */
class WhereSteps {
  /** 截图目录 `public/docs/shots/utm-builder/`。 */
  static readonly PAGE = 'utm-builder';

  /** @param intl 当前页面的 react-intl 实例（富文本标签由根路由的 `IntlProvider` 给） */
  static steps(intl: IntlShape): HowToStep[] {
    return [
      {
        key: 'channels',
        text: intl.formatMessage({ id: 'tools.utm.where.channels.text' }),
        shot: {
          id: 'channels',
          strip: intl.formatMessage({ id: 'tools.utm.where.channels.strip' }),
          alt: intl.formatMessage({ id: 'tools.utm.where.channels.alt' }),
          caption: intl.formatMessage({ id: 'tools.utm.where.channels.caption' }),
        },
      },
      {
        key: 'campaigns',
        text: intl.formatMessage({ id: 'tools.utm.where.campaigns.text' }),
        shot: {
          id: 'campaigns',
          strip: intl.formatMessage({ id: 'tools.utm.where.campaigns.strip' }),
          alt: intl.formatMessage({ id: 'tools.utm.where.campaigns.alt' }),
          caption: intl.formatMessage({ id: 'tools.utm.where.campaigns.caption' }),
        },
      },
      {
        key: 'filtered',
        text: intl.formatMessage({ id: 'tools.utm.where.filtered.text' }),
        shot: {
          id: 'filtered',
          strip: intl.formatMessage({ id: 'tools.utm.where.filtered.strip' }),
          alt: intl.formatMessage({ id: 'tools.utm.where.filtered.alt' }),
          caption: intl.formatMessage({ id: 'tools.utm.where.filtered.caption' }),
        },
      },
    ];
  }
}

/**
 * 「Where do I see UTM campaigns in Uvmeter?」（设计稿 T1 `#where`）：左边一段说明 + 链到报表文档，右边 W5 操作步骤。
 */
const WhereSection = () => {
  const intl = useIntl();
  return (
    <section id="where" className="flex flex-wrap items-start gap-x-10 gap-y-6 border-t border-line pt-10">
      <div className="flex min-w-0 max-w-[320px] flex-[1_1_260px] flex-col gap-3">
        <h2 className="m-0 font-display text-[28px] font-bold tracking-[-0.02em] text-ink">
          {intl.formatMessage({ id: 'tools.utm.where.title' }, { brand: SiteConfig.NAME })}
        </h2>
        <p className="m-0 text-[15px] leading-[1.7]">
          <FormattedMessage id="tools.utm.where.text" />
        </p>
        <p className="m-0 text-sm leading-relaxed text-muted">
          <FormattedMessage
            id="tools.utm.where.more"
            values={{ link: (chunks: React.ReactNode[]) => <Link to={DocsCatalog.TRAFFIC.path}>{chunks}</Link> }}
          />
        </p>
      </div>
      <div className="min-w-0 max-w-[760px] flex-[999_1_560px]">
        <HowToSteps
          page={WhereSteps.PAGE}
          steps={WhereSteps.steps(intl)}
          label={intl.formatMessage({ id: 'tools.utm.where.stepsLabel' })}
        />
      </div>
    </section>
  );
};

export default WhereSection;
