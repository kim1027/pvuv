import { FormattedMessage, useIntl } from 'react-intl';
import { Kicker } from '@/components/Card';
import { Tag } from '@/components/Tag';
import type { DocsEntry } from '@/core/docs/domain';
import { Link } from '@/core/router';
import { Cx } from '@/core/ui/cx';

/**
 * 总览里的一张文档卡（设计稿 06h）：等宽小标题 · H2 短名 · 一句说明 · 「Read →」。
 * `featured` 是安装指南那张：占满一行、主色描边、挂 START HERE —— 脚本没装上，别的都无从谈起。
 * 卡片标题是 H2：总览的大纲是 H1 →五个 H2（设计稿 06h 文件头）。
 *
 * @param entry 文档目录里的条目
 * @param featured 是不是「从这里开始」的那张
 */
const GuideCard = ({ entry, featured = false }: { entry: DocsEntry; featured?: boolean }) => {
  const intl = useIntl();
  const title = intl.formatMessage(entry.nav);
  return (
    <div
      className={Cx.join(
        'flex flex-col gap-2.5 rounded-[18px] border bg-surface p-6',
        featured ? 'col-span-full border-brand' : 'border-line',
      )}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <Kicker tone="muted">{intl.formatMessage(entry.kicker)}</Kicker>
        {featured ? (
          <Tag tone="soft">
            <FormattedMessage id="docs.hub.startHere" />
          </Tag>
        ) : null}
      </div>
      <h2 className={Cx.join('m-0 font-display font-bold tracking-[-0.02em] text-ink', featured ? 'text-[26px]' : 'text-xl')}>{title}</h2>
      <p className={Cx.join('m-0 flex-auto', featured ? 'max-w-[760px] text-[15px] leading-[1.7]' : 'text-sm leading-[1.65]')}>
        {intl.formatMessage(entry.blurb)}
      </p>
      <Link
        to={entry.path}
        aria-label={intl.formatMessage({ id: 'docs.hub.readAria' }, { title })}
        className="inline-flex min-h-11 items-center self-start text-sm font-semibold no-underline"
      >
        <FormattedMessage id="docs.hub.read" />
      </Link>
    </div>
  );
};

export default GuideCard;
