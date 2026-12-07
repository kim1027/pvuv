import type React from 'react';
import { FormattedMessage, type IntlShape, useIntl } from 'react-intl';
import { type HowToStep, HowToSteps } from '@/components/HowToSteps';
import type { DocsPath } from '@/core/docs/domain';
import { Link } from '@/core/router';
import { SiteConfig } from '@/core/site/config';
import ToolHeading from '@/layouts/ToolLayout/ToolHeading';

interface ToolHowToProps {
  /** 节的锚点；发布后不改。 */
  id: string;
  /**
   * 这一节在语言包里的前缀（如 `tools.utm.where`）。四张工具页的这一节 key 排法相同：`.title` / `.text` / `.more`（`<link>` 包住链到文档的字）/
   * `.stepsLabel`，每步 `.<步骤名>.text|strip|alt|caption`。前三条与 `.stepsLabel` 可用 `{brand}`。
   */
  messages: string;
  /** 截图目录 `public/docs/shots/<page>/`（截图脚本 `scripts/docs-shots/shot-pages/<page>.ts` 的 `page`）。 */
  page: string;
  /** 步骤名，顺序即页面顺序；同时是截图脚本的 `shot.id`（截图文件名第一段）。 */
  steps: readonly string[];
  /** `.more` 里 `<link>` 的去向（这一节对应的文档）。 */
  doc: DocsPath;
  /** 去向文档里的锚点（爬虫页落在报表文档的判定一节）；不给就落在文档顶上。 */
  hash?: string;
  /** 图说与 alt 里的参数（截图里那一组示例数字，由各页算好传入，不在语言包里手写）。 */
  shotValues?: Readonly<Record<string, string>>;
}

/** 按 `messages` 前缀与步骤名拼出交给 `HowToSteps` 的各步（文字 · 截图标题条 · alt · 图说）。 */
class HowToMessages {
  /**
   * @param intl 当前页面的 react-intl 实例（富文本标签由根路由的 `IntlProvider` 给）
   * @returns 步骤 key 与截图 id 都用步骤名（各步互不相同）
   */
  static steps(
    intl: IntlShape,
    messages: string,
    ids: readonly string[],
    values: Readonly<Record<string, string>> | undefined,
  ): HowToStep[] {
    return ids.map((id) => ({
      key: id,
      text: intl.formatMessage({ id: `${messages}.${id}.text` }),
      shot: {
        id,
        strip: intl.formatMessage({ id: `${messages}.${id}.strip` }),
        alt: intl.formatMessage({ id: `${messages}.${id}.alt` }, values),
        caption: intl.formatMessage({ id: `${messages}.${id}.caption` }, values),
      },
    }));
  }
}

/**
 * 工具页「在 Uvmeter 里怎么做」一节（设计稿 T1 `#where`、T2 `#build`、T3 `#in-uvmeter`、T4 `#where`：同一种排法）：左边 H2 + 一段说明 +
 * 链到文档的 muted 小字，右边 W5 操作步骤（`HowToSteps`；截图清单里还没有的步骤只显示文字）。
 * 2026-12-07 随 T2 抽出；同日四页的这一节合成这一个：原来各页各写一个「步骤类」（按 key 拼四样字）与同样的左栏两段，只差前缀、步骤名、
 * 去向与图说参数，所以收成参数。哪一步截什么、示例数字为什么是那一组，仍写在各页调用处的注释里。
 */
const ToolHowTo: React.FC<ToolHowToProps> = ({ id, messages, page, steps, doc, hash, shotValues }) => {
  const intl = useIntl();
  const brand = { brand: SiteConfig.NAME };
  return (
    <section id={id} className="flex flex-wrap items-start gap-x-10 gap-y-6 border-t border-line pt-10">
      <div className="flex min-w-0 max-w-[320px] flex-[1_1_260px] flex-col gap-3">
        <ToolHeading>{intl.formatMessage({ id: `${messages}.title` }, brand)}</ToolHeading>
        <p className="m-0 text-[15px] leading-[1.7]">
          <FormattedMessage id={`${messages}.text`} values={brand} />
        </p>
        <p className="m-0 text-sm leading-relaxed text-muted">
          <FormattedMessage
            id={`${messages}.more`}
            values={{
              link: (chunks: React.ReactNode[]) => (
                <Link to={doc} hash={hash}>
                  {chunks}
                </Link>
              ),
            }}
          />
        </p>
      </div>
      <div className="min-w-0 max-w-[760px] flex-[999_1_560px]">
        <HowToSteps
          page={page}
          steps={HowToMessages.steps(intl, messages, steps, shotValues)}
          label={intl.formatMessage({ id: `${messages}.stepsLabel` }, brand)}
        />
      </div>
    </section>
  );
};

export default ToolHowTo;
