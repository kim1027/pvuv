import type React from 'react';
import { FormattedMessage, type IntlShape, useIntl } from 'react-intl';
import type { HowToStep } from '@/components/HowToSteps';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { Link } from '@/core/router';
import { SiteConfig } from '@/core/site/config';
import ToolHowTo from '@/layouts/ToolLayout/ToolHowTo';

/**
 * 三步的文字与截图说明（设计稿 T4 `#where` 的 W5）：14 Traffic quality 的判定条 → Where the rest comes from 的 Crawlers 页签 → Why flagged 页签。
 * 截图由截图脚本对真实控制台截出（示例站点「Sample app」；执行了脚本的具名爬虫用 Applebot，不用 GPTBot：本页正说多数 AI 爬虫不跑脚本，
 * 2026-12-07 用户定），各步截哪里在 `scripts/docs-shots/shot-pages/crawler-user-agents.ts`（`CrawlerAgentsShots`），步骤名与这里的 `shot.id` 一致。
 * 字在语言包 `tools.crawlers.where.<步骤名>.*`；界面名字用 `<b>` / `<bc>`（`components/RichText`）。
 */
class WhereSteps {
  /** 截图目录 `public/docs/shots/crawler-user-agents/`。 */
  static readonly PAGE = 'crawler-user-agents';

  /** 步骤名（截图文件名第一段），顺序即页面顺序。 */
  private static readonly IDS = ['verdicts', 'crawlers', 'reasons'] as const;

  /** @param intl 当前页面的 react-intl 实例（富文本标签由根路由的 `IntlProvider` 给） */
  static steps(intl: IntlShape): HowToStep[] {
    return WhereSteps.IDS.map((id) => ({
      key: id,
      text: intl.formatMessage({ id: `tools.crawlers.where.${id}.text` }),
      shot: {
        id,
        strip: intl.formatMessage({ id: `tools.crawlers.where.${id}.strip` }),
        alt: intl.formatMessage({ id: `tools.crawlers.where.${id}.alt` }),
        caption: intl.formatMessage({ id: `tools.crawlers.where.${id}.caption` }),
      },
    }));
  }
}

/** 「Where do I see crawlers in Uvmeter?」（设计稿 T4 `#where`）：左边一段说明 + 链到报表文档的判定一节，右边 W5 操作步骤。 */
const WhereSection = () => {
  const intl = useIntl();
  return (
    <ToolHowTo
      id="where"
      title={intl.formatMessage({ id: 'tools.crawlers.where.title' }, { brand: SiteConfig.NAME })}
      page={WhereSteps.PAGE}
      steps={WhereSteps.steps(intl)}
      label={intl.formatMessage({ id: 'tools.crawlers.where.stepsLabel' }, { brand: SiteConfig.NAME })}
    >
      <p className="m-0 text-[15px] leading-[1.7]">
        <FormattedMessage id="tools.crawlers.where.text" />
      </p>
      <p className="m-0 text-sm leading-relaxed text-muted">
        <FormattedMessage
          id="tools.crawlers.where.more"
          values={{
            // 落在报表文档的判定一节（`DocsTrafficContent.VERDICTS_ID`；不 import 别的页面的 content，同 DocsTraffic 链安装指南 #honeypot 的写法）
            link: (chunks: React.ReactNode[]) => (
              <Link to={DocsCatalog.TRAFFIC.path} hash="verdicts">
                {chunks}
              </Link>
            ),
          }}
        />
      </p>
    </ToolHowTo>
  );
};

export default WhereSection;
