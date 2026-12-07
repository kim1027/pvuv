import { observer } from 'mobx-react';
import type React from 'react';
import { useId } from 'react';
import { useIntl } from 'react-intl';
import { Button } from '@/components/Button';
import { TextField } from '@/components/Field';
import { HintNote } from '@/components/HintNote';
import { QuickPicks } from '@/components/QuickPicks';
import type { UtmFields } from '@/core/tools/domain';
import { UtmLink } from '@/core/tools/utm-link';
import { ToolUtmBuilderContent } from '@/pages/ToolUtmBuilder/content';
import { useStores } from '@/stores';

/** 参数框的标签：等宽参数名（它就是要进链接的那个词，不译）+ muted 的「· required」（设计稿 T1）。 */
const ParamLabel: React.FC<{ name: string; required?: boolean }> = ({ name, required }) => {
  const intl = useIntl();
  return (
    <>
      <span className="font-mono text-xs font-normal">{name}</span>
      {required ? <span className="font-normal text-muted"> {intl.formatMessage({ id: 'tools.utm.form.required' })}</span> : null}
    </>
  );
};

/** 输入框共用的属性与示例值。 */
class ParamInput {
  /** 这些都是代码值，不要拼写检查、自动填充与自动大写。 */
  static readonly PROPS = { autoComplete: 'off', spellCheck: false, autoCapitalize: 'off' } as const;

  /**
   * 各框的占位示例（设计稿 T1）：都是要原样进链接的代码值（与正文第一个场景同一组），不进语言包。
   * 写成常量而不是 JSX 字面量：`no-hardcoded-jsx-text` 拦 `placeholder` 的字面量。
   */
  static readonly PLACEHOLDER = {
    url: 'https://example.com/pricing',
    source: 'newsletter',
    medium: 'email',
    campaign: 'dec-newsletter',
    term: 'winter recipes',
    content: 'header-link',
  } as const satisfies Record<keyof UtmFields, string>;
}

/**
 * UTM 生成器左栏（设计稿 T1 `UtmBuilderCard`）：网址 · utm_source / utm_medium（并排）· medium 一键填值 ·「doesn’t know」提示 ·
 * utm_campaign · 可选的 utm_term / utm_content（折叠，填了就展开）。值都在 `UtmBuilderStore`，这里只画。字在语言包 `tools.utm.form.*` / `tools.utm.hint.*`。
 */
const UtmFieldsForm = observer(() => {
  const { utmBuilder: store } = useStores();
  const intl = useIntl();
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
            {intl.formatMessage({ id: 'tools.utm.form.address' })}{' '}
            <span className="font-normal text-muted">{intl.formatMessage({ id: 'tools.utm.form.required' })}</span>
          </>
        }
        type="url"
        inputMode="url"
        placeholder={ParamInput.PLACEHOLDER.url}
        error={store.addressError}
        hint={store.addressError ? undefined : intl.formatMessage({ id: 'tools.utm.form.addressHint' })}
        {...ParamInput.PROPS}
        {...bind('url')}
      />

      <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
        <TextField
          label={<ParamLabel name={UtmLink.PARAMS.source} required />}
          placeholder={ParamInput.PLACEHOLDER.source}
          hint={intl.formatMessage({ id: 'tools.utm.form.sourceHint' })}
          {...ParamInput.PROPS}
          {...bind('source')}
        />
        <TextField
          label={<ParamLabel name={UtmLink.PARAMS.medium} required />}
          placeholder={ParamInput.PLACEHOLDER.medium}
          hint={intl.formatMessage({ id: 'tools.utm.form.mediumHint' })}
          warn={Boolean(hint)}
          aria-describedby={hint ? noteId : undefined}
          {...ParamInput.PROPS}
          {...bind('medium')}
        />
      </div>

      <div className="-mt-1.5">
        <QuickPicks
          label={intl.formatMessage({ id: 'tools.utm.form.picksLabel' })}
          groupLabel={intl.formatMessage({ id: 'tools.utm.form.picksGroup' })}
          options={ToolUtmBuilderContent.MEDIUM_PICKS}
          value={store.link.medium.toLowerCase()}
          onPick={(medium) => store.set('medium', medium)}
        />
      </div>

      {hint ? (
        <HintNote
          id={noteId}
          title={intl.formatMessage({ id: 'tools.utm.hint.title' }, { medium: hint.medium })}
          action={
            hint.suggestion ? (
              <Button kind="ghost" size="s" onClick={store.applySuggestion}>
                {intl.formatMessage({ id: 'tools.utm.hint.use' }, { suggestion: hint.suggestion })}
              </Button>
            ) : null
          }
        >
          {hint.suggestion
            ? intl.formatMessage({ id: 'tools.utm.hint.suggest' }, { suggestion: hint.suggestion })
            : intl.formatMessage({ id: 'tools.utm.hint.known' })}
        </HintNote>
      ) : null}

      <TextField
        label={<ParamLabel name={UtmLink.PARAMS.campaign} required />}
        placeholder={ParamInput.PLACEHOLDER.campaign}
        hint={intl.formatMessage({ id: 'tools.utm.form.campaignHint' })}
        {...ParamInput.PROPS}
        {...bind('campaign')}
      />

      <details open={store.link.hasOptional || undefined} className="group border-t border-line2 pt-3">
        <summary className="flex min-h-8 cursor-pointer list-none items-center gap-2 text-[13px] font-semibold text-brand-text [&::-webkit-details-marker]:hidden">
          <span aria-hidden="true" className="font-mono transition-transform group-open:rotate-45">
            +
          </span>
          {intl.formatMessage({ id: 'tools.utm.form.optionalTitle' })}{' '}
          <span className="font-normal text-muted">{intl.formatMessage({ id: 'tools.utm.form.optional' })}</span>
        </summary>
        <div className="grid grid-cols-2 gap-4 pt-2.5 max-sm:grid-cols-1">
          <TextField
            label={<ParamLabel name={UtmLink.PARAMS.term} />}
            placeholder={ParamInput.PLACEHOLDER.term}
            hint={intl.formatMessage({ id: 'tools.utm.form.termHint' })}
            {...ParamInput.PROPS}
            {...bind('term')}
          />
          <TextField
            label={<ParamLabel name={UtmLink.PARAMS.content} />}
            placeholder={ParamInput.PLACEHOLDER.content}
            hint={intl.formatMessage({ id: 'tools.utm.form.contentHint' })}
            {...ParamInput.PROPS}
            {...bind('content')}
          />
        </div>
      </details>
    </div>
  );
});

export default UtmFieldsForm;
