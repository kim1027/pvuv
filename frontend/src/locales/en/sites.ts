/**
 * 站点的文案：站点列表（`pages/Sites`，设计稿 03）、站点设置与嵌入代码（`pages/SiteSettings`，设计稿 05）、删除确认（05d / 05e）、
 * 站点表单的字段名（新建弹窗 `layouts/ConsoleLayout/NewSiteDialog` 与设置页共用），以及 `stores/sites`、`stores/site-settings` 的 toast 与兜底错误。
 */
export default {
  // ---- 站点表单的字段名（新建弹窗与设置页共用）----
  'sites.field.name': 'Site name',
  'sites.field.domains': 'Domains',

  // ---- 站点列表（设计稿 03）：空状态卡 03b；卡片上刻意不放访客数 ----
  'sites.list.title': 'Sites',
  'sites.list.subtitle': 'Each site has its own embed code and dashboard.',
  'sites.list.newSite': '+ New site',
  'sites.list.emptyTitle': 'Add your first site',
  'sites.list.emptyBody': 'Tell us which domains to accept visits from. You’ll get one line of code to paste into your pages.',
  'sites.list.emptyAdd': '+ Add a site',
  'sites.list.howItWorks': 'How {brand} works',
  // `{date}` 是 `DateFormat.added` 写好的日期
  'sites.list.added': 'Added {date}',
  'sites.list.openDashboard': 'Open dashboard →',

  // ---- 站点设置（设计稿 05）：保存中 05a · 边缘发布失败 05c（后端已回滚，所以说「什么都没变」）----
  'sites.settings.siteCard': 'Site',
  'sites.settings.edgeTitle': 'Couldn’t publish the change to the edge',
  'sites.settings.edgeBody': 'Nothing changed — the old domains still apply. Try again in a moment.',
  'sites.settings.otherTitle': 'Couldn’t save',
  // `{message}` 是后端那句话
  'sites.settings.otherBody': '{message} Nothing changed.',
  'sites.settings.domainsHint': 'One per line. Subdomains are included. Changes reach every edge location within about a minute.',
  'sites.settings.saving': 'Saving…',
  'sites.settings.save': 'Save changes',
  'sites.settings.codeCard': 'Embed code',
  // `{head}` 传字面的 `<head>`（写进消息会被当成富文本标签），`<mono>` 是等宽小字
  'sites.settings.codeBody': 'Paste inside <mono>{head}</mono> on every page you want counted.',
  'sites.settings.soon': 'Soon',
  'sites.settings.ownDomain': 'Serve it from your own domain to get past ad blockers.',
  // 删除失败：后端已回滚（库与边缘 KV 一致），站点原样还在 —— 照这个事实说，而不是套保存失败的话
  'sites.settings.removeEdgeTitle': 'Couldn’t remove the site from the edge',
  'sites.settings.removeEdgeBody': 'Nothing was deleted — the site still collects visits. Try again in a moment.',
  'sites.settings.removeOtherTitle': 'Couldn’t delete the site',
  'sites.settings.removeOtherBody': '{message} Nothing was deleted.',
  'sites.settings.dangerTitle': 'Delete this site',
  'sites.settings.dangerBody': 'Stops collecting visits. This can’t be undone.',
  'sites.settings.delete': 'Delete site…',

  // ---- 删除确认（设计稿 05d / 05e）：列清之后会怎样 ----
  'sites.delete.title': 'Delete {name}?',
  'sites.delete.collection': 'Collection',
  'sites.delete.collection.text': 'Stops within about a minute. Pages with the code keep loading normally.',
  'sites.delete.dashboard': 'Dashboard',
  'sites.delete.dashboard.text': 'Gone right away, for everyone.',
  // 2026-12-02 的决定：事件留在按月分区的表里随保留期过期，不当场删（大表删除很慢）
  'sites.delete.stored': 'Stored visits',
  'sites.delete.stored.text': 'Not shown anywhere; removed when they pass the retention period.',
  'sites.delete.keep': 'Keep site',
  'sites.delete.deleting': 'Deleting…',
  'sites.delete.confirm': 'Delete site',

  // ---- store 里的 toast 与兜底错误（`stores/site-settings`、`stores/sites/domain.ts`）----
  'sites.toast.saved': 'Saved. Live on every edge location within a minute',
  'sites.toast.deleted': 'Site deleted. Collection stops within a minute',
  // 请求根本没回信封时（`SiteFormErrors.of(undefined)`）
  'sites.error.unknown': 'Something went wrong. Please try again.',
};
