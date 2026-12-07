import { useNavigate } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import type React from 'react';
import { useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Button } from '@/components/Button';
import { Kicker } from '@/components/Card';
import { CodeSnippet } from '@/components/CodeSnippet';
import { Dialog } from '@/components/Dialog';
import { TextAreaField, TextField } from '@/components/Field';
import { Notice } from '@/components/Notice';
import { EmbedSnippet } from '@/core/site/config';
import { useStores } from '@/stores';
import { SiteNameLimit } from '@/stores/sites/domain';

/**
 * 弹窗的设计稿屏号（`Dialog` 的 `label` 同时写进 `data-screen-label` 与 `aria-label`）。屏号是设计稿的编号、不是文案，不进语言包；
 * 与 `SiteFunnels/FunnelModal`、`SiteGoals/GoalModal` 的写法一致（2026-12-07 i18n 第 1 期原样保留，读屏名另议）。
 */
class NewSiteScreens {
  static readonly CREATED = '03g Created + code';
  static readonly FORM = '03c New site';
}

/**
 * 新建站点（设计稿 03c–03g）：一个弹窗两步 —— 1 名称 + 域名 → 2 嵌入代码。文案在语言包 `console.newSite.*`。
 *
 * - 域名一行一个，子域名自动包含（边缘按「自身或子域名」匹配）；
 * - 域名不合法（后端 400）：就地挂在 Domains 下面（03d）；
 * - 边缘发布失败（后端 50202，库已回滚）：表单顶部的提示条，按钮改成「Try again」（03f）；
 * - 成功：第二步给嵌入代码与「Open dashboard →」（03g）。
 */
const NewSiteDialog = observer(() => {
  const { sites } = useStores();
  const intl = useIntl();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [domains, setDomains] = useState('');
  const saving = sites.state.of('create').loading;
  const error = sites.createError;
  const created = sites.created;

  const openDashboard = () => {
    if (!created) return;
    sites.closeCreate();
    void navigate({ to: '/sites/$siteId', params: { siteId: created.site_id } });
  };

  if (created) {
    return (
      <Dialog label={NewSiteScreens.CREATED} onClose={sites.closeCreate} width={540}>
        <div className="flex flex-col gap-1.5">
          <Kicker>
            <FormattedMessage id="console.newSite.createdKicker" />
          </Kicker>
          <h2 className="m-0 font-display text-[22px] font-bold">
            <FormattedMessage id="console.newSite.createdTitle" />
          </h2>
          <p className="m-0 text-sm leading-relaxed text-muted">
            {/* `<head>` 作为参数传：写进消息会被 react-intl 当成富文本标签 */}
            <FormattedMessage
              id="console.newSite.createdBody"
              values={{ head: '<head>', mono: (chunks: React.ReactNode[]) => <span className="font-mono text-[13px]">{chunks}</span> }}
            />
          </p>
        </div>
        <CodeSnippet code={EmbedSnippet.forSite(created.site_id)} />
        <div className="flex justify-end">
          <Button size="cta" onClick={openDashboard}>
            <FormattedMessage id="console.newSite.openDashboard" />
          </Button>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog label={NewSiteScreens.FORM} onClose={sites.closeCreate} width={540} locked={saving}>
      <form
        className="flex flex-col gap-[18px]"
        onSubmit={(event) => {
          event.preventDefault();
          void sites.create(name, domains);
        }}
      >
        <div className="flex flex-col gap-1.5">
          <Kicker>
            <FormattedMessage id="console.newSite.formKicker" />
          </Kicker>
          <h2 className="m-0 font-display text-[22px] font-bold">
            <FormattedMessage id="console.newSite.formTitle" />
          </h2>
        </div>
        {error?.kind === 'edge' ? (
          <Notice title={intl.formatMessage({ id: 'console.newSite.edgeTitle' })}>
            <FormattedMessage id="console.newSite.edgeBody" />
          </Notice>
        ) : null}
        {error?.kind === 'other' ? (
          <Notice title={intl.formatMessage({ id: 'console.newSite.otherTitle' })}>
            <FormattedMessage id="console.newSite.otherBody" values={{ message: error.message }} />
          </Notice>
        ) : null}
        <TextField
          label={intl.formatMessage({ id: 'sites.field.name' })}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={intl.formatMessage({ id: 'console.newSite.namePlaceholder' })}
          maxLength={SiteNameLimit.MAX}
          required
        />
        <TextAreaField
          label={intl.formatMessage({ id: 'sites.field.domains' })}
          rows={3}
          value={domains}
          onChange={(event) => setDomains(event.target.value)}
          placeholder={intl.formatMessage({ id: 'console.newSite.domainsPlaceholder' })}
          error={error?.kind === 'invalid' ? error.message : null}
          hint={intl.formatMessage({ id: 'console.newSite.domainsHint' })}
          required
        />
        <div className="flex flex-wrap justify-end gap-2.5">
          <Button kind="ghost" onClick={sites.closeCreate} disabled={saving}>
            <FormattedMessage id="common.cancel" />
          </Button>
          <Button type="submit" busy={saving}>
            <FormattedMessage id={saving ? 'console.newSite.adding' : error?.kind === 'edge' ? 'common.tryAgain' : 'console.newSite.add'} />
          </Button>
        </div>
      </form>
    </Dialog>
  );
});

export default NewSiteDialog;
