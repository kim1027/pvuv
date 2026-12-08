import type React from 'react';
import { FormattedMessage, type IntlShape, type MessageDescriptor, useIntl } from 'react-intl';
import { CodeSnippet } from '@/components/CodeSnippet';
import { type HowToStep, HowToSteps } from '@/components/HowToSteps';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import type { DocsPath } from '@/core/docs/domain';
import { NumberFormat } from '@/core/format/number-format';
import { Link } from '@/core/router';
import { SiteConfig } from '@/core/site/config';
import DocSection from '@/layouts/DocsLayout/DocSection';
import ScriptReadyNote from '@/layouts/DocsLayout/ScriptReadyNote';
import { DocsClicksContent } from '@/pages/DocsClicks/content';

/*
 * 各节的文案在语言包 `docs.clicks.<节>.*`（设计稿 06c 的正文逐字）；界面名字用全局富文本标签 `<b>`（`components/RichText`）。
 * 刻意没写（设计稿 06c 文件头）：自动采集所有点击（产品不做）、data 属性埋点（没有）、GTM / GA 的写法（会点名别的产品）、FAQPage。
 */

/** 链到别的文档页的富文本标签：同一个写法出现在好几节，收成一处。 */
class DocLinks {
  /**
   * @param to 文档地址
   * @param hash 页内锚点（不带 `#`）
   * @returns 给 `FormattedMessage` 的 `values` 用的标签函数
   */
  static to(to: DocsPath, hash?: string) {
    return (chunks: React.ReactNode[]) => (
      <Link to={to} hash={hash}>
        {chunks}
      </Link>
    );
  }
}

/**
 * 「How do I turn a click into a conversion goal?」的三步（W5，设计稿 06c）：① 15 Goals 上「还不是目标的事件」里有 cta_click →
 * ② 点「Make it a goal」，M4 已选好自定义事件与事件名 → ③ 新目标的磁贴与「What brings」。截图由 `scripts/docs-shots`（`ClickGoalShots`）
 * 对演示站点拍，数字取 `DocsClicksContent.SAMPLE`（图、alt 同一个来源）；清单里没有的图只显示文字步骤。
 * 截图框的标题条与 `alt` 是纯字符串，要 `intl` 才能取，所以步骤由 `of(intl)` 现取；截图 id 发布后不改（与截图文件名对应）。
 */
class ClickGoalSteps {
  private static readonly STEPS: ReadonlyArray<{
    shot: string;
    text: MessageDescriptor;
    strip: MessageDescriptor;
    alt: MessageDescriptor;
    caption: MessageDescriptor;
  }> = [
    {
      shot: DocsClicksContent.FIRST_SHOT,
      text: { id: 'docs.clicks.howTo.events' },
      strip: { id: 'docs.clicks.howTo.events.strip' },
      alt: { id: 'docs.clicks.howTo.events.alt' },
      caption: { id: 'docs.clicks.howTo.events.caption' },
    },
    {
      shot: 'goal',
      text: { id: 'docs.clicks.howTo.goal' },
      strip: { id: 'docs.clicks.howTo.goal.strip' },
      alt: { id: 'docs.clicks.howTo.goal.alt' },
      caption: { id: 'docs.clicks.howTo.goal.caption' },
    },
    {
      shot: 'tile',
      text: { id: 'docs.clicks.howTo.tile' },
      strip: { id: 'docs.clicks.howTo.tile.strip' },
      alt: { id: 'docs.clicks.howTo.tile.alt' },
      caption: { id: 'docs.clicks.howTo.tile.caption' },
    },
  ];

  /**
   * @param intl 当前语言
   * @returns 交给 `HowToSteps` 的三步；alt 里的数与截图脚本核对的是同一组（`DocsClicksContent.SAMPLE`），目标名是语言包里的示例名
   */
  static of(intl: IntlShape): readonly HowToStep[] {
    const { event, conversions, visitors, siteVisitors } = DocsClicksContent.SAMPLE;
    const values = {
      event,
      goal: intl.formatMessage({ id: 'docs.clicks.howTo.sampleGoal' }),
      conversions: NumberFormat.int(conversions),
      visitors: NumberFormat.int(visitors),
      rate: NumberFormat.percent(visitors, siteVisitors),
    };
    return ClickGoalSteps.STEPS.map((step) => ({
      key: step.shot,
      text: <FormattedMessage {...step.text} values={{ event }} />,
      shot: {
        id: step.shot,
        strip: intl.formatMessage(step.strip),
        alt: intl.formatMessage(step.alt, values),
        caption: <FormattedMessage {...step.caption} />,
      },
    }));
  }
}

/**
 * 「How do I track button clicks?」（#button-clicks，主词所在的一节）：起名、点击时发、按名字统计、上限、跳走也记得到。
 * 「脚本加载完再调用」与其它文档共用 `ScriptReadyNote`（这一页第一次出现 `uvmeter.*` 代码的地方）。
 */
export const ButtonsSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsClicksContent.BUTTONS_ID} title={intl.formatMessage({ id: 'docs.clicks.buttons.title' })}>
      <p>
        <FormattedMessage id="docs.clicks.buttons.p1" values={{ event: DocsClicksContent.SAMPLE.event }} />
      </p>
      <CodeSnippet code={DocsClicksContent.BUTTON_CODE} showCopy={false} />
      <p>
        <FormattedMessage id="docs.clicks.buttons.names" />
      </p>
      <p>
        <FormattedMessage id="docs.clicks.buttons.leave" />
      </p>
      <ScriptReadyNote method="track" />
    </DocSection>
  );
};

/**
 * 「How do I track form submissions?」（#forms，长尾 track form submissions）：监听 submit（回车提交也算一次）· JS 提交等成功再发 ·
 * 有感谢页就用页面目标、不写代码 · 机器人的提交列在 Not counted（事件沿用所在访问的判定）。
 */
export const FormsSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsClicksContent.FORMS_ID} title={intl.formatMessage({ id: 'docs.clicks.forms.title' })}>
      <p>
        <FormattedMessage id="docs.clicks.forms.p1" />
      </p>
      <CodeSnippet code={DocsClicksContent.FORM_CODE} showCopy={false} />
      <ul>
        <li>
          <FormattedMessage id="docs.clicks.forms.js" />
        </li>
        <li>
          <FormattedMessage id="docs.clicks.forms.thankYou" values={{ link: DocLinks.to(DocsCatalog.GOALS.path) }} />
        </li>
        <li>
          <FormattedMessage id="docs.clicks.forms.bots" />
        </li>
      </ul>
    </DocSection>
  );
};

/**
 * 「Are clicks on links to other sites tracked?」（#outbound）：换个问法答「会，自动记」，读法链到来源报表文档的 #outbound
 * （`track outbound link clicks` 归那一页，设计稿 Notes OPEN 30）；要把某一个外链算作转化，另发一个事件（自动事件不能设为目标）。
 */
export const OutboundSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsClicksContent.OUTBOUND_ID} title={intl.formatMessage({ id: 'docs.clicks.outbound.title' })}>
      <p>
        <FormattedMessage id="docs.clicks.outbound.p1" values={{ link: DocLinks.to(DocsCatalog.TRAFFIC.path, 'outbound') }} />
      </p>
      <p>
        <FormattedMessage id="docs.clicks.outbound.oneLink" />
      </p>
      <CodeSnippet code={DocsClicksContent.OUTBOUND_CODE} showCopy={false} />
    </DocSection>
  );
};

/**
 * 「How do I turn a click into a conversion goal?」（#goal）：在 Goals 页设为目标（W5 三步，见 `ClickGoalSteps`）；点击也能作漏斗的一步；
 * 收入与来源在目标文档。
 */
export const GoalSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsClicksContent.GOAL_ID} title={intl.formatMessage({ id: 'docs.clicks.goal.title' })}>
      <p>
        <FormattedMessage id="docs.clicks.goal.p1" />
      </p>
      {/* 包一层：`DocSection` 给直接子级的 <ol> 加了序号与缩进，W5 自己画编号圆，不能吃到那套样式（同漏斗文档） */}
      <div>
        <HowToSteps
          page={DocsClicksContent.SHOTS_PAGE}
          steps={ClickGoalSteps.of(intl)}
          label={intl.formatMessage({ id: 'docs.clicks.howTo.label' }, { brand: SiteConfig.NAME })}
        />
      </div>
      <p>
        <FormattedMessage
          id="docs.clicks.goal.next"
          values={{
            event: DocsClicksContent.SAMPLE.event,
            funnels: DocLinks.to(DocsCatalog.FUNNELS.path),
            goals: DocLinks.to(DocsCatalog.GOALS.path),
          }}
        />
      </p>
    </DocSection>
  );
};

/** 「Why don’t I see my clicks?」（#troubleshooting）：按排查顺序五条；最后一条链到安装指南的 #exclude。 */
export const TroubleshootingSection = () => {
  const intl = useIntl();
  return (
    <DocSection id={DocsClicksContent.TROUBLESHOOTING_ID} title={intl.formatMessage({ id: 'docs.clicks.troubleshooting.title' })}>
      <p>
        <FormattedMessage id="docs.clicks.troubleshooting.p1" />
      </p>
      <ol>
        <li>
          <FormattedMessage id="docs.clicks.troubleshooting.name" values={{ event: DocsClicksContent.SAMPLE.event }} />
        </li>
        <li>
          <FormattedMessage id="docs.clicks.troubleshooting.early" />
        </li>
        <li>
          <FormattedMessage id="docs.clicks.troubleshooting.bot" />
        </li>
        <li>
          <FormattedMessage id="docs.clicks.troubleshooting.blocker" />
        </li>
        <li>
          <FormattedMessage id="docs.clicks.troubleshooting.excluded" values={{ link: DocLinks.to(DocsCatalog.INSTALL.path, 'exclude') }} />
        </li>
      </ol>
    </DocSection>
  );
};
