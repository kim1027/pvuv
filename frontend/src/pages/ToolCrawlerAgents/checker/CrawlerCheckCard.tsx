import { useEffect } from 'react';
import { useIntl } from 'react-intl';
import { LlmsMarkup } from '@/core/prerender/domain';
import CheckerInput from '@/pages/ToolCrawlerAgents/checker/CheckerInput';
import CheckerResult from '@/pages/ToolCrawlerAgents/checker/CheckerResult';
import { useStores } from '@/stores';

/**
 * 爬虫检查器（设计稿 T4 `CrawlerCheckCard`，KitV2 09 字段 + 10 CrawlerVerdict / MatchHighlight 拼成）：左栏粘贴 User-Agent，右栏是
 * Uvmeter 自己会给的答案（同一套 core 规则，wasm 在浏览器里跑）。状态：空 · 具名（T4）· AI（T4a）· 名录外（T4b）· 浏览器（T4c）·
 * 脚本（T4d）· 去掉了 `User-Agent:`（T4e），都由输入推出来。
 *
 * 挂上就开始下载 wasm（`useEffect` 只在浏览器里跑；预渲染与实时 SSR 时卡片是空状态），粘贴时就能当场出结果。
 * 整块 `LlmsMarkup.SKIP`：输入框读成 Markdown 是噪音，`.md` 里靠首段说清这个工具做什么。
 */
const CrawlerCheckCard = () => {
  const { crawlerCheck } = useStores();
  const intl = useIntl();
  useEffect(() => {
    void crawlerCheck.load();
  }, [crawlerCheck]);

  return (
    <section
      aria-label={intl.formatMessage({ id: 'tools.crawlers.card.label' })}
      {...LlmsMarkup.SKIP}
      className="flex flex-wrap items-start gap-7 rounded-card border border-line bg-surface p-6 shadow-[6px_6px_0_var(--uv-brand)] max-sm:p-4"
    >
      <CheckerInput />
      <CheckerResult />
    </section>
  );
};

export default CrawlerCheckCard;
