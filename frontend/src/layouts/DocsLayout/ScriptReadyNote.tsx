import DocNote from '@/layouts/DocsLayout/DocNote';

/**
 * 「脚本加载完再调用」那条小注：安装指南、Goals、Funnels、Signed-in users 四页第一次出现 `uvmeter.*` 代码的地方共用这一份。
 *
 * 为什么要写：SDK 没有加载前的排队桩（`packages/sdk/src/uvmeter.ts` 跑完才把 API 挂到 `window.uvmeter`），
 * 嵌入代码又是 `defer`，脚本跑完前直接调用 `uvmeter.track` 会抛 ReferenceError；可选链 `window.uvmeter?.…` 才安全。
 * 原来四页各抄一段同样的话（2026-12-07 评审收成一个部件），措辞以安装指南的那段为准，免得四处各自漂移。
 *
 * @param method 示例里写哪个方法：发事件的页用 `track`，登录用户一页用 `identify`。
 */
const ScriptReadyNote = ({ method }: { method: 'track' | 'identify' }) => (
  <DocNote>
    The script loads with <code>defer</code>, so call <code>uvmeter</code> from click handlers or after the page has loaded. In code that might
    run earlier, write <code>window.uvmeter?.{method}(…)</code>: before the script is ready, <code>uvmeter</code> doesn’t exist yet.
  </DocNote>
);

export default ScriptReadyNote;
