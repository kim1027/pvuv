import { observer } from 'mobx-react';
import type React from 'react';
import { useId } from 'react';
import { Button } from '@/components/Button';
import { TextField } from '@/components/Field';
import { HintNote } from '@/components/HintNote';
import { QuickPicks } from '@/components/QuickPicks';
import type { UtmFields } from '@/core/tools/domain';
import { UtmLink } from '@/core/tools/utm-link';
import { ToolUtmBuilderContent } from '@/pages/ToolUtmBuilder/content';
import { useStores } from '@/stores';

/** 参数框的标签：等宽参数名（它就是要进链接的那个词）+ muted 的「· required」（设计稿 T1）。 */
const ParamLabel: React.FC<{ name: string; required?: boolean }> = ({ name, required }) => (
  <>
    <span className="font-mono text-xs font-normal">{name}</span>
    {required ? <span className="font-normal text-muted"> · required</span> : null}
  </>
);

/** 输入框共用的属性：这些都是代码值，不要拼写检查、自动填充与自动大写。 */
class ParamInput {
  static readonly PROPS = { autoComplete: 'off', spellCheck: false, autoCapitalize: 'off' } as const;
}

/**
 * UTM 生成器左栏（设计稿 T1 `UtmBuilderCard`）：网址 · utm_source / utm_medium（并排）· medium 一键填值 ·「doesn’t know」提示 ·
 * utm_campaign · 可选的 utm_term / utm_content（折叠，填了就展开）。值都在 `UtmBuilderStore`，这里只画。
 */
const UtmFieldsForm = observer(() => {
  const { utmBuilder: store } = useStores();
  const noteId = useId();
  const fields = store.fields;
  const hint = store.mediumHint;
  const bind = (key: keyof UtmFields) => ({
    value: fields[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => store.set(key, e.target.value),
  });

  return (
    <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
      <TextField
        label={
          <>
            Page address <span className="font-normal text-muted">· required</span>
          </>
        }
        type="url"
        inputMode="url"
        placeholder="https://example.com/pricing"
        error={store.addressError}
        hint={store.addressError ? undefined : 'The page people land on. Parameters already in it are kept.'}
        {...ParamInput.PROPS}
        {...bind('url')}
      />

      <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
        <TextField
          label={<ParamLabel name={UtmLink.PARAMS.source} required />}
          placeholder="newsletter"
          hint="Where the link sits: newsletter, facebook, google."
          {...ParamInput.PROPS}
          {...bind('source')}
        />
        <TextField
          label={<ParamLabel name={UtmLink.PARAMS.medium} required />}
          placeholder="email"
          hint="The kind of traffic. It decides most channels."
          warn={Boolean(hint)}
          aria-describedby={hint ? noteId : undefined}
          {...ParamInput.PROPS}
          {...bind('medium')}
        />
      </div>

      <div className="-mt-1.5">
        <QuickPicks
          label="Medium:"
          groupLabel="Common mediums"
          options={ToolUtmBuilderContent.MEDIUM_PICKS}
          value={store.link.medium.toLowerCase()}
          onPick={(medium) => store.set('medium', medium)}
        />
      </div>

      {hint ? (
        <HintNote
          id={noteId}
          title={`Uvmeter doesn’t know the medium “${hint.medium}”`}
          action={
            hint.suggestion ? (
              <Button kind="ghost" size="s" onClick={store.applySuggestion}>
                Use {hint.suggestion}
              </Button>
            ) : null
          }
        >
          , so it doesn’t decide the channel.{' '}
          {hint.suggestion
            ? `Did you mean ${hint.suggestion}?`
            : 'Known ones: email, social, cpc, paid_social, affiliate, organic. “referral” is fine too.'}
        </HintNote>
      ) : null}

      <TextField
        label={<ParamLabel name={UtmLink.PARAMS.campaign} required />}
        placeholder="dec-newsletter"
        hint="Which push this is. Shows as a row in Sources › Campaigns."
        {...ParamInput.PROPS}
        {...bind('campaign')}
      />

      <details open={store.link.hasOptional || undefined} className="group border-t border-line2 pt-3">
        <summary className="flex min-h-8 cursor-pointer list-none items-center gap-2 text-[13px] font-semibold text-brand-text [&::-webkit-details-marker]:hidden">
          <span aria-hidden="true" className="font-mono transition-transform group-open:rotate-45">
            +
          </span>
          utm_term and utm_content <span className="font-normal text-muted">· optional</span>
        </summary>
        <div className="grid grid-cols-2 gap-4 pt-2.5 max-sm:grid-cols-1">
          <TextField
            label={<ParamLabel name={UtmLink.PARAMS.term} />}
            placeholder="winter recipes"
            hint="The paid keyword, for search ads."
            {...ParamInput.PROPS}
            {...bind('term')}
          />
          <TextField
            label={<ParamLabel name={UtmLink.PARAMS.content} />}
            placeholder="header-link"
            hint="Which link or ad, when one push has several."
            {...ParamInput.PROPS}
            {...bind('content')}
          />
        </div>
      </details>
    </div>
  );
});

export default UtmFieldsForm;
