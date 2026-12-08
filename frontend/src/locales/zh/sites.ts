import type en from '@/locales/en/sites';

/**
 * 中文 sites 模块（与 `@/locales/en/sites` 一一对应，2026-12-07 i18n 第 3 期中文控制台；译名表 `docs/l10n/zh-glossary.md`）。机翻初稿，待第 4 期 APP 批母语审校。
 * `{message}` 是后端那句话（中文界面按业务码译过，`FailureMessage`；没有译文的校验句仍是英文），后面接一句「什么都没变」，中间留空格。
 */
export default {
  'sites.field.name': '站点名称',
  'sites.field.domains': '域名',

  'sites.list.title': '站点',
  'sites.list.subtitle': '每个站点有自己的嵌入代码和看板。',
  'sites.list.newSite': '+ 新建站点',
  'sites.list.emptyTitle': '添加你的第一个站点',
  'sites.list.emptyBody': '告诉我们接收哪些域名的访问。你会拿到一行代码，粘贴到网站的页面里即可。',
  'sites.list.emptyAdd': '+ 添加站点',
  'sites.list.howItWorks': '{brand} 的工作原理',
  'sites.list.added': '添加于 {date}',
  'sites.list.openDashboard': '打开看板 →',

  'sites.settings.siteCard': '站点',
  'sites.settings.edgeTitle': '没能把改动发布到边缘节点',
  'sites.settings.edgeBody': '什么都没有改动，仍按原来的域名生效。请稍后重试。',
  'sites.settings.otherTitle': '没能保存',
  'sites.settings.otherBody': '{message} 什么都没有改动。',
  'sites.settings.domainsHint': '每行一个，子域名也包括在内。改动约一分钟内同步到所有边缘节点。',
  'sites.settings.saving': '正在保存…',
  'sites.settings.save': '保存修改',
  'sites.settings.codeCard': '嵌入代码',
  'sites.settings.codeBody': '粘贴到每个要统计的页面的 <mono>{head}</mono> 里。',
  'sites.settings.soon': '即将推出',
  'sites.settings.ownDomain': '从你自己的域名加载脚本，避开广告拦截插件。',
  'sites.settings.removeEdgeTitle': '没能把站点从边缘节点移除',
  'sites.settings.removeEdgeBody': '什么都没有删除，站点仍在采集访问。请稍后重试。',
  'sites.settings.removeOtherTitle': '没能删除站点',
  'sites.settings.removeOtherBody': '{message} 什么都没有删除。',
  'sites.settings.dangerTitle': '删除这个站点',
  'sites.settings.dangerBody': '停止采集访问。删除后无法恢复。',
  'sites.settings.delete': '删除站点…',

  'sites.delete.title': '删除 {name}？',
  'sites.delete.collection': '采集',
  'sites.delete.collection.text': '约一分钟内停止。装了代码的页面照常加载。',
  'sites.delete.dashboard': '看板',
  'sites.delete.dashboard.text': '立即消失，所有人都看不到。',
  'sites.delete.stored': '已存的访问',
  'sites.delete.stored.text': '不再在任何地方显示；超过保留期后删除。',
  'sites.delete.keep': '保留站点',
  'sites.delete.deleting': '正在删除…',
  'sites.delete.confirm': '删除站点',

  'sites.toast.saved': '已保存，一分钟内在所有边缘节点生效',
  'sites.toast.deleted': '站点已删除，一分钟内停止采集',
  'sites.error.unknown': '出了点问题，请重试。',
} satisfies Record<keyof typeof en, string>;
