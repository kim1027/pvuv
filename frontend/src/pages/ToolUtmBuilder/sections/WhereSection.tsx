import { DocsCatalog } from '@/core/docs/docs-catalog';
import ToolHowTo from '@/layouts/ToolLayout/ToolHowTo';

/**
 * 「Where do I see UTM campaigns in Uvmeter?」（设计稿 T1 `#where`）：左边一段说明 + 链到报表文档，右边三步 W5 操作步骤。
 * 截图由截图脚本对真实控制台截出（示例站点「Sample app」，示例活动 dec-newsletter / newsletter / email 就是正文第一个场景），清单里还没有就只显示
 * 文字步骤。各步截哪页、点什么、截哪一块在 `scripts/docs-shots/shot-pages/utm-builder.ts`（`UtmBuilderShots`），步骤名与这里一致。
 * 字在语言包 `tools.utm.where.*`；界面名字用 `<b>` / `<bc>`（`components/RichText`）。
 */
const WhereSection = () => (
  <ToolHowTo
    id="where"
    messages="tools.utm.where"
    page="utm-builder"
    steps={['channels', 'campaigns', 'filtered']}
    doc={DocsCatalog.TRAFFIC.path}
  />
);

export default WhereSection;
