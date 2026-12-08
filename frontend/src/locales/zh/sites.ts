import type en from '@/locales/en/sites';

/**
 * 中文 sites 模块（与 `@/locales/en/sites` 一一对应，2026-12-07 i18n 第 3 期中文控制台；译名表 `docs/l10n/zh-glossary.md`）。2026-12-08 第 4 期 APP 批母语审校：embed code 照译名表写「统计代码」。
 * `{message}` 是后端那句话（中文界面按业务码译过，`FailureMessage`；没有译文的校验句仍是英文），后面接一句「什么都没变」，中间留空格。
 */
export default {
  'sites.field.name': '站点名称',
  'sites.field.domains': '域名',

  'sites.list.title': '站点',
  'sites.list.subtitle': '每个站点都有独立的统计代码和看板。',
  'sites.list.newSite': '+ 新建站点',
  'sites.list.emptyTitle': '添加你的第一个站点',
  'sites.list.emptyBody': '填写要接收访问的域名，你会得到一行代码，粘贴到网站页面里即可。',
  'sites.list.emptyAdd': '+ 添加站点',
  'sites.list.howItWorks': '{brand} 的工作原理',
  'sites.list.added': '添加于 {date}',
  'sites.list.openDashboard': '打开看板 →',

  'sites.settings.siteCard': '站点',
  'sites.settings.edgeTitle': '改动未能发布到边缘节点',
  'sites.settings.edgeBody': '设置没有任何变化，仍按原来的域名生效。请稍后重试。',
  'sites.settings.otherTitle': '保存失败',
  'sites.settings.otherBody': '{message} 设置没有任何变化。',
  'sites.settings.domainsHint': '每行一个，自动包含子域名。改动约一分钟内同步到所有边缘节点。',
  'sites.settings.saving': '正在保存…',
  'sites.settings.save': '保存修改',
  'sites.settings.codeCard': '统计代码',
  'sites.settings.codeBody': '粘贴到每个要统计页面的 <mono>{head}</mono> 里。',
  'sites.settings.soon': '即将推出',
  'sites.settings.ownDomain': '从你自己的域名加载脚本，不受广告拦截插件影响。',
  'sites.settings.removeEdgeTitle': '未能从边缘节点移除站点',
  'sites.settings.removeEdgeBody': '没有删除任何内容，站点仍在正常采集。请稍后重试。',
  'sites.settings.removeOtherTitle': '删除站点失败',
  'sites.settings.removeOtherBody': '{message} 没有删除任何内容。',
  'sites.settings.dangerTitle': '删除此站点',
  'sites.settings.dangerBody': '停止采集访问。删除后无法恢复。',
  'sites.settings.delete': '删除站点…',

  'sites.delete.title': '删除 {name}？',
  'sites.delete.collection': '采集',
  'sites.delete.collection.text': '约一分钟内停止。装了代码的页面照常加载。',
  'sites.delete.dashboard': '看板',
  'sites.delete.dashboard.text': '立即移除，所有人都看不到了。',
  'sites.delete.stored': '已存储的访问',
  'sites.delete.stored.text': '任何地方都不再显示，超过保留期后删除。',
  'sites.delete.keep': '保留站点',
  'sites.delete.deleting': '正在删除…',
  'sites.delete.confirm': '删除站点',

  'sites.toast.saved': '已保存，一分钟内在所有边缘节点生效',
  'sites.toast.deleted': '站点已删除，一分钟内停止采集',
  'sites.error.unknown': '出了点问题，请重试。',
} satisfies Record<keyof typeof en, string>;
