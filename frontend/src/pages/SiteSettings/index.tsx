import { useNavigate, useParams } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import type React from 'react';
import { useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Button } from '@/components/Button';
import { Card, CardTitle } from '@/components/Card';
import { CodeSnippet } from '@/components/CodeSnippet';
import { TextAreaField, TextField } from '@/components/Field';
import { Notice } from '@/components/Notice';
import { SiteNotFound } from '@/components/SiteNotFound';
import { Tag } from '@/components/Tag';
import { EmbedSnippet } from '@/core/site/config';
import { SitePages } from '@/core/site/site-pages';
import DeleteSiteDialog from '@/pages/SiteSettings/DeleteSiteDialog';
import { useStores } from '@/stores';
import { DomainList, SiteNameLimit } from '@/stores/sites/domain';

/**
 * 站点设置与嵌入代码（设计稿 05）：名称 + 域名（保存中 05a · 保存成功 toast · 边缘发布失败 05c）、嵌入代码、删除（05d / 05e）。
 * 文案在语言包 `sites.settings.*`。
 */
const SiteSettings = observer(() => {
  const { siteId } = useParams({ from: '/_console/sites/$siteId/settings' });
  const { sites, siteSettings } = useStores();
  const intl = useIntl();
  const navigate = useNavigate();
  const site = sites.find(siteId);
  const [name, setName] = useState('');
  const [domains, setDomains] = useState('');
  const saving = siteSettings.state.of('save').loading;
  const error = siteSettings.error;
  const removeError = siteSettings.removeError;

  // 站点数据到了（或换了站点）才把表单填上；之后用户在改的内容不被列表刷新覆盖
  useEffect(() => {
    if (!site) return;
    setName(site.name);
    setDomains(DomainList.format(site.allowed_domains));
  }, [site?.site_id]);

  useEffect(() => () => siteSettings.dispose(), [siteId]);

  if (sites.loaded && !site) return <SiteNotFound />;
  if (!site) return <main className="px-8 py-7" aria-busy="true" />;

  const remove = async () => {
    if (await siteSettings.remove(site)) void navigate({ to: '/sites' });
  };

  return (
    <main data-screen-label="05 Site settings" className="flex max-w-[880px] flex-col gap-5 px-8 py-7">
      <div className="flex flex-col gap-1">
        {/* 标题与侧栏、面包屑同一个名字（`SitePages`） */}
        <h1 className="m-0 font-display text-[22px] font-bold tracking-[-0.01em] text-ink">
          <FormattedMessage {...SitePages.of('settings').label} />
        </h1>
        <span className="text-[13px] text-muted">
          {site.name} · <span className="font-mono">{site.site_id}</span>
        </span>
      </div>

      <Card as="section" aria-labelledby="uv-site" className="p-[22px]">
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void siteSettings.save(site, name, domains);
          }}
        >
          <CardTitle id="uv-site">
            <FormattedMessage id="sites.settings.siteCard" />
          </CardTitle>
          {error?.kind === 'edge' ? (
            <Notice title={intl.formatMessage({ id: 'sites.settings.edgeTitle' })}>
              <FormattedMessage id="sites.settings.edgeBody" />
            </Notice>
          ) : null}
          {error?.kind === 'other' ? (
            <Notice title={intl.formatMessage({ id: 'sites.settings.otherTitle' })}>
              <FormattedMessage id="sites.settings.otherBody" values={{ message: error.message }} />
            </Notice>
          ) : null}
          <TextField
            label={intl.formatMessage({ id: 'sites.field.name' })}
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={SiteNameLimit.MAX}
            required
          />
          <TextAreaField
            label={intl.formatMessage({ id: 'sites.field.domains' })}
            rows={3}
            value={domains}
            onChange={(event) => setDomains(event.target.value)}
            error={error?.kind === 'invalid' ? error.message : null}
            hint={intl.formatMessage({ id: 'sites.settings.domainsHint' })}
            required
          />
          <div className="flex justify-end">
            <Button type="submit" busy={saving}>
              <FormattedMessage id={saving ? 'sites.settings.saving' : error?.kind === 'edge' ? 'common.tryAgain' : 'sites.settings.save'} />
            </Button>
          </div>
        </form>
      </Card>

      <Card as="section" aria-labelledby="uv-code" className="flex flex-col gap-3 p-[22px]">
        <CardTitle id="uv-code">
          <FormattedMessage id="sites.settings.codeCard" />
        </CardTitle>
        <p className="m-0 text-sm leading-relaxed">
          {/* `<head>` 作为参数传：写进消息会被 react-intl 当成富文本标签 */}
          <FormattedMessage
            id="sites.settings.codeBody"
            values={{ head: '<head>', mono: (chunks: React.ReactNode[]) => <span className="font-mono text-[13px]">{chunks}</span> }}
          />
        </p>
        <CodeSnippet code={EmbedSnippet.forSite(site.site_id)} />
        <div className="flex items-center gap-2.5 text-[13px] text-muted">
          <Tag>
            <FormattedMessage id="sites.settings.soon" />
          </Tag>
          <FormattedMessage id="sites.settings.ownDomain" />
        </div>
      </Card>

      <Card as="section" aria-labelledby="uv-danger" className="flex flex-col gap-4 border-red-line p-[22px]">
        {/* 删除失败：后端已回滚（库与边缘 KV 一致），站点原样还在 —— 照这个事实说，而不是套保存失败的话 */}
        {removeError?.kind === 'edge' ? (
          <Notice title={intl.formatMessage({ id: 'sites.settings.removeEdgeTitle' })}>
            <FormattedMessage id="sites.settings.removeEdgeBody" />
          </Notice>
        ) : null}
        {removeError && removeError.kind !== 'edge' ? (
          <Notice title={intl.formatMessage({ id: 'sites.settings.removeOtherTitle' })}>
            <FormattedMessage id="sites.settings.removeOtherBody" values={{ message: removeError.message }} />
          </Notice>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1">
            <CardTitle id="uv-danger">
              <FormattedMessage id="sites.settings.dangerTitle" />
            </CardTitle>
            <span className="text-[13px] text-muted">
              <FormattedMessage id="sites.settings.dangerBody" />
            </span>
          </div>
          <Button kind="danger" onClick={siteSettings.askDelete}>
            <FormattedMessage id="sites.settings.delete" />
          </Button>
        </div>
      </Card>

      {siteSettings.confirmOpen ? (
        <DeleteSiteDialog
          siteName={site.name}
          deleting={siteSettings.state.of('remove').loading}
          onCancel={siteSettings.cancelDelete}
          onConfirm={remove}
        />
      ) : null}
    </main>
  );
});

export default SiteSettings;
