import { observer } from 'mobx-react';
import type React from 'react';
import { FormattedMessage, type MessageDescriptor, useIntl } from 'react-intl';
import { Callout } from '@/components/Callout';
import { CodeSnippet } from '@/components/CodeSnippet';
import { Segmented } from '@/components/Segmented';
import { Link } from '@/core/router';
import DocNote from '@/layouts/DocsLayout/DocNote';
import DocSection from '@/layouts/DocsLayout/DocSection';
import { DocsContent } from '@/pages/Docs/content';
import { DocsSeo } from '@/pages/Docs/seo';
import type { Site } from '@/repositories/sites/schema';
import { useStores } from '@/stores';

interface PasteScriptProps {
  /** 当前代码里填的站点；访客与还没有站点的人是 `undefined`（显示占位符）。 */
  site: Site | undefined;
  onPick: (siteId: string) => void;
}

/** 三种常见站点各一张小卡（设计稿 06 #paste）：标题与说明在语言包 `docs.install.paste.card.*`。 */
class SetupCards {
  static readonly CARDS: ReadonlyArray<{ key: string; title: MessageDescriptor; text: MessageDescriptor }> = [
    { key: 'html', title: { id: 'docs.install.paste.card.html' }, text: { id: 'docs.install.paste.card.html.text' } },
    { key: 'wordpress', title: { id: 'docs.install.paste.card.wordpress' }, text: { id: 'docs.install.paste.card.wordpress.text' } },
    { key: 'apps', title: { id: 'docs.install.paste.card.apps' }, text: { id: 'docs.install.paste.card.apps.text' } },
  ];

  /** 文案里的 `<head>` 作参数传（写进消息会被当成富文本标签）。 */
  static readonly HEAD = <code>{DocsContent.HEAD_TAG}</code>;
}

/**
 * 「Where do I paste the script?」（设计稿 06 #paste）：嵌入代码 + 三种站点的放法。
 * 状态：06 访客（YOUR_SITE_ID，琥珀色，提示去登录）· 06a 已登录、有站点（填所选站点的 ID；多于一个站点时出分段切换）·
 * 06b 已登录、还没有站点（主色提示块 + 「Add a site」）。已登录的状态只在浏览器确认身份后出现，预渲染的是访客版。
 *
 * 「Add a site」偏离设计稿：稿里是就地弹出新建站点弹窗，但那个弹窗挂在控制台外壳上（`ConsoleLayout`），公开页没有；
 * 这里先打开它的开关再进 `/sites`，到了控制台弹窗就是开着的，效果一样，不在公开页上再挂一份弹窗。
 */
const PasteScript = observer(({ site, onPick }: PasteScriptProps) => {
  const { auth, sites } = useStores();
  const intl = useIntl();
  const signedIn = auth.isLoggedIn;
  const siteId = site?.site_id ?? DocsContent.PLACEHOLDER_ID;

  return (
    <DocSection id="paste" title={intl.formatMessage({ id: 'docs.install.paste.title' })}>
      <p>
        <FormattedMessage id="docs.install.paste.p1" values={{ head: SetupCards.HEAD }} />
      </p>

      {signedIn && site && sites.sites.length > 1 ? (
        <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
          <span className="text-muted">
            <FormattedMessage id="docs.install.paste.showing" />
          </span>
          <Segmented
            label={intl.formatMessage({ id: 'docs.install.paste.siteLabel' })}
            options={sites.sites.map((item) => ({ value: item.site_id, label: item.name }))}
            value={site.site_id}
            onPick={onPick}
          />
        </div>
      ) : null}

      {signedIn && sites.loaded && sites.sites.length === 0 ? (
        <Callout>
          <div className="flex flex-wrap items-center justify-between gap-x-3.5 gap-y-2">
            <span className="text-brand-soft">
              <FormattedMessage id="docs.install.paste.noSites" />
            </span>
            <Link
              to="/sites"
              onClick={sites.openCreate}
              className="inline-flex min-h-9 items-center rounded-input border border-brand px-3 font-semibold text-ink no-underline hover:text-ink"
            >
              <FormattedMessage id="docs.install.paste.addSite" />
            </Link>
          </div>
        </Callout>
      ) : null}

      <CodeSnippet
        label={intl.formatMessage({ id: 'docs.install.paste.codeLabel' }, { head: DocsContent.HEAD_TAG.toUpperCase() })}
        code={DocsContent.embed(siteId)}
        mark={{ text: siteId, className: site ? 'text-brand-text' : 'text-amber' }}
        copiedMessage={
          site
            ? intl.formatMessage({ id: 'docs.install.paste.copiedSite' }, { site: site.name })
            : intl.formatMessage({ id: 'docs.install.paste.copiedPlaceholder' }, { placeholder: DocsContent.PLACEHOLDER_ID })
        }
      />

      {signedIn ? null : (
        <DocNote>
          <FormattedMessage
            id="docs.install.paste.replace"
            values={{
              placeholder: DocsContent.PLACEHOLDER_ID,
              link: (chunks: React.ReactNode[]) => (
                <Link to="/login" search={{ redirect: DocsSeo.meta.path }}>
                  {chunks}
                </Link>
              ),
            }}
          />
        </DocNote>
      )}

      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
        {SetupCards.CARDS.map((card) => (
          <div key={card.key} className="flex flex-col gap-1.5 rounded-[14px] border border-line bg-surface p-4">
            <h3 className="m-0 text-[15px] font-semibold text-ink">{intl.formatMessage(card.title)}</h3>
            <p className="m-0 text-[13px] leading-relaxed">
              <FormattedMessage {...card.text} values={{ head: SetupCards.HEAD }} />
            </p>
          </div>
        ))}
      </div>
    </DocSection>
  );
});

export default PasteScript;
