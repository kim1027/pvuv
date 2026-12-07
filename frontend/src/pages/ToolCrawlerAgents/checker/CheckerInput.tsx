import { observer } from 'mobx-react';
import { useIntl } from 'react-intl';
import { Button } from '@/components/Button';
import { TextAreaField } from '@/components/Field';
import { QuickPicks } from '@/components/QuickPicks';
import { ToolCrawlerAgentsContent } from '@/pages/ToolCrawlerAgents/content';
import { useStores } from '@/stores';

/**
 * 一键示例：胶囊的「值」就是 User-Agent 本身（与输入框原文相同的那一颗亮起，不另记选中了哪个），胶囊上显示名字
 * （名字是给人看的，按普通字排，设计稿 `font:inherit`）。
 */
class Picks {
  private static readonly NAME_OF: ReadonlyMap<string, string> = new Map(ToolCrawlerAgentsContent.PICKS.map(([name, ua]) => [ua, name]));
  static readonly UAS: readonly string[] = [...Picks.NAME_OF.keys()];

  static nameOf(ua: string): string {
    return Picks.NAME_OF.get(ua) ?? ua;
  }
}

/**
 * 检查器左栏（设计稿 T4 `CrawlerCheckCard`）：User-Agent 输入框（3 行、随内容变高；设计稿原型是单行，注释写明正式版用 textarea）·
 * 「Use my browser’s user agent」· Clear · 「Try:」一键示例。值在 `CrawlerCheckStore`，这里只画。
 * 输入框下的说明在去掉了 `User-Agent:` 时换成设计稿 T4e 那句。
 */
const CheckerInput = observer(() => {
  const { crawlerCheck: store } = useStores();
  const intl = useIntl();
  const headerRemoved = store.outcome?.header_removed ?? false;

  return (
    <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-3">
      <TextAreaField
        label={intl.formatMessage({ id: 'tools.crawlers.card.field' })}
        hint={intl.formatMessage(headerRemoved ? { id: 'tools.crawlers.card.headerRemoved' } : { id: 'tools.crawlers.card.help' })}
        rows={3}
        placeholder={ToolCrawlerAgentsContent.PLACEHOLDER}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        value={store.input}
        onChange={(e) => store.set(e.target.value)}
        className="field-sizing-content min-h-[76px] font-mono text-[13px] leading-[1.55] break-all"
      />
      <div className="flex flex-wrap items-center gap-2.5">
        <Button kind="ghost" onClick={store.fillFromBrowser}>
          {intl.formatMessage({ id: 'tools.crawlers.card.useMine' })}
        </Button>
        <Button kind="ghost" onClick={store.clear}>
          {intl.formatMessage({ id: 'tools.common.clear' })}
        </Button>
      </div>
      <div className="border-t border-line2 pt-3">
        <QuickPicks
          label={intl.formatMessage({ id: 'tools.crawlers.card.picks' })}
          groupLabel={intl.formatMessage({ id: 'tools.crawlers.card.picksGroup' })}
          options={Picks.UAS}
          value={store.input}
          onPick={store.fill}
          textOf={Picks.nameOf}
        />
      </div>
    </div>
  );
});

export default CheckerInput;
