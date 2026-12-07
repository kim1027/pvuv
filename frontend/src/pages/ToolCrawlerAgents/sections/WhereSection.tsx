import { DocsCatalog } from '@/core/docs/docs-catalog';
import ToolHowTo from '@/layouts/ToolLayout/ToolHowTo';

/**
 * 「Where do I see crawlers in Uvmeter?」（设计稿 T4 `#where`）：左边一段说明 + 链到报表文档的判定一节，右边三步 W5：
 * 14 Traffic quality 的判定条 → Where the rest comes from 的 Crawlers 页签 → Why flagged 页签。
 * 截图由截图脚本对真实控制台截出（示例站点「Sample app」；执行了脚本的具名爬虫用 Applebot，不用 GPTBot：本页正说多数 AI 爬虫不跑脚本，
 * 2026-12-07 用户定），各步截哪里在 `scripts/docs-shots/shot-pages/crawler-user-agents.ts`（`CrawlerAgentsShots`），步骤名与这里一致。
 * 字在语言包 `tools.crawlers.where.*`；界面名字用 `<b>` / `<bc>`（`components/RichText`）。
 */
const WhereSection = () => (
  <ToolHowTo
    id="where"
    messages="tools.crawlers.where"
    page="crawler-user-agents"
    steps={['verdicts', 'crawlers', 'reasons']}
    doc={DocsCatalog.TRAFFIC.path}
    // 落在报表文档的判定一节（`DocsTrafficContent.VERDICTS_ID`；不 import 别的页面的 content，同 DocsTraffic 链安装指南 #honeypot 的写法）
    hash="verdicts"
  />
);

export default WhereSection;
