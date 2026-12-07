import { Link } from '@tanstack/react-router';
import { type HowToStep, HowToSteps } from '@/components/HowToSteps';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { SiteConfig } from '@/core/site/config';

/** 界面上的名字：ink 加粗，照控制台的写法（KitV2 08）。 */
const Ui = ({ children }: { children: string }) => <strong className="text-ink">{children}</strong>;

/**
 * 三步的文字与截图说明（设计稿 T1 `#where` 的 W5）。截图由截图脚本对真实控制台截出（示例站点「Sample app」，示例活动 dec-newsletter / newsletter /
 * email 就是正文第一个场景），清单里还没有就只显示文字步骤（`HowToSteps`）。各步要截什么写在交付报告的截图清单里。
 */
class WhereSteps {
  /** 截图目录 `public/docs/shots/utm-builder/`。 */
  static readonly PAGE = 'utm-builder';

  static readonly STEPS: readonly HowToStep[] = [
    {
      key: 'channels',
      text: (
        <>
          In the sidebar, under <Ui>ANALYTICS</Ui>, open <Ui>Sources</Ui>. <Ui>Channels</Ui> is at the top.
        </>
      ),
      shot: {
        id: 'channels',
        strip: 'Sources · Channels',
        alt: 'The Sources report of a sample site: the Channels table with human visitors per channel, each with its share, change and human share.',
        caption: (
          <>
            Sample data. Every human visit is in exactly one row; the newsletter links tagged <code>utm_medium=email</code> are the{' '}
            <strong className="text-body">Email</strong> row.
          </>
        ),
      },
    },
    {
      key: 'campaigns',
      text: (
        <>
          Scroll to <Ui>Campaigns</Ui> and switch between <Ui>Campaign</Ui>, <Ui>Source</Ui> and <Ui>Medium</Ui>.
        </>
      ),
      shot: {
        id: 'campaigns',
        strip: 'Sources · Campaigns',
        alt: 'The Campaigns card of a sample site on the Campaign tab, listing UTM campaigns such as dec-newsletter with their human visitors.',
        caption: (
          <>
            Sample data: <code>dec-newsletter</code> is the campaign from the email example above. Values are listed as they arrive, so{' '}
            <code>Newsletter</code> and <code>newsletter</code> would be two rows.
          </>
        ),
      },
    },
    {
      key: 'filtered',
      text: (
        <>
          Click a campaign to filter by it. The filter stays on as you open <Ui>Pages</Ui>, <Ui>Goals</Ui> or <Ui>Funnels</Ui>, so you see what
          that campaign’s visitors read and how many converted.
        </>
      ),
      shot: {
        id: 'filtered',
        strip: 'Sources · filtered by a campaign',
        alt: 'The top of the Sources report with a filter chip for the campaign dec-newsletter under the title.',
        caption: (
          <>
            The chip <strong className="text-body">Campaign is dec-newsletter</strong> sits under the title; ✕ removes it.
          </>
        ),
      },
    },
  ];
}

/**
 * 「Where do I see UTM campaigns in Uvmeter?」（设计稿 T1 `#where`）：左边一段说明 + 链到报表文档，右边 W5 操作步骤。
 */
const WhereSection = () => (
  <section id="where" className="flex flex-wrap items-start gap-x-10 gap-y-6 border-t border-line pt-10">
    <div className="flex min-w-0 max-w-[320px] flex-[1_1_260px] flex-col gap-3">
      <h2 className="m-0 font-display text-[28px] font-bold tracking-[-0.02em] text-ink">Where do I see UTM campaigns in {SiteConfig.NAME}?</h2>
      <p className="m-0 text-[15px] leading-[1.7]">
        In your site’s <Ui>Sources</Ui> report: <Ui>Channels</Ui> shows where each visit landed, and <Ui>Campaigns</Ui> lists your{' '}
        <code>utm_campaign</code>, <code>utm_source</code> and <code>utm_medium</code> values, counting human visitors only.
      </p>
      <p className="m-0 text-sm leading-relaxed text-muted">
        More in <Link to={DocsCatalog.TRAFFIC.path}>how to read the traffic sources report</Link>.
      </p>
    </div>
    <div className="min-w-0 max-w-[760px] flex-[999_1_560px]">
      <HowToSteps page={WhereSteps.PAGE} steps={WhereSteps.STEPS} label="How to see UTM campaigns in Uvmeter" />
    </div>
  </section>
);

export default WhereSection;
