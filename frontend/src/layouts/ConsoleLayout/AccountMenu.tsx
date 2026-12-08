import { useRouter } from '@tanstack/react-router';
import { observer } from 'mobx-react';
import { useCallback, useId, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { CheckMark } from '@/components/CheckMark';
import { Popover } from '@/components/Popover';
import { AppLocale } from '@/core/locale';
import type { ContentLanguage } from '@/core/locale/domain';
import { LocaleTags } from '@/core/locale/locale-tags';
import { Cx } from '@/core/ui/cx';
import { useStores } from '@/stores';

/**
 * 顶条的账号区（设计稿 W0 Top strip「账号菜单 + 语言」，2026-12-07 i18n 第 3 期；系统设计 `docs/design/2026-12-07-i18n-zh.md` §9）：
 * 头像 + 邮箱是一个按钮，点开是邮箱一行 · Language 一组（English / 简体中文，当前项打勾）· 一行说明「存到账号里，换设备也一样」。
 * 选了就原地切换控制台语言，不跳页、不刷新，并存到账号（`AuthStore.chooseLocale`）。
 *
 * - 放在顶条不放 05 设置：05 是「站点」设置，语言是账号级的，控制台没有账号设置页（设计稿注释）。
 * - 语言名各用自己的文字写（`LocaleTags.autonym`），不进语言包；带 `lang`，读屏按那种语言念。
 * - 与主题菜单（W2）同一套样式与关闭规则（`Popover`），一次只开一个。与原型的出入同 `ThemeToggle`：原型是 `role="menu"` +
 *   `menuitemradio`，这里是「展开按钮 + 一组 `aria-pressed` 按钮」，两项的小菜单用 Tab 走就够了。
 * - Sign out 仍在菜单外面（`TopStrip`），不为了加语言改动已上线的退出路径（设计稿注释）。
 */
const AccountMenu = observer(() => {
  const { auth, ui } = useStores();
  const intl = useIntl();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const current = AppLocale.current();
  const close = useCallback(() => setOpen(false), []);

  const pick = async (language: ContentLanguage) => {
    setOpen(false);
    if (language === current) return;
    try {
      const failure = await auth.chooseLocale(language);
      if (failure) {
        ui.toast(failure);
        return;
      }
      // 各页的 `<title>` 在路由 `head()` 里算，只在跳转时重算：原地重跑一遍当前路由，标题跟着换语言。
      // 守卫会再跑一次，但身份已确认、本机与账号都已是新语言（`AppLocale.prepare` 什么都不做），不会请求也不会再切
      await router.invalidate();
    } catch {
      // 账号存上了、语言包没下载下来：界面停在原来的语言（下次打开按账号切），提示用原来的语言
      ui.toast(intl.formatMessage({ id: 'errcode.transport' }));
    }
  };

  return (
    <Popover open={open} onClose={close} trigger={button}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        // 菜单关着时不在 DOM 里，aria-controls 只在打开时指向它（同 ThemeToggle）
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen(!open)}
        className={Cx.join('inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-btn pr-2.5 pl-1.5 hover:bg-raised', open && 'bg-raised')}
      >
        {auth.user?.avatar_url ? (
          <img src={auth.user.avatar_url} alt="" referrerPolicy="no-referrer" className="size-8 rounded-full" />
        ) : (
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-brand-bg text-xs font-bold text-brand-soft">
            {auth.initials}
          </span>
        )}
        <span className="text-[13px] text-body">{auth.user?.email}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="text-muted"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open ? (
        <div
          id={menuId}
          className="absolute top-[calc(100%+6px)] right-0 z-40 flex min-w-[240px] flex-col gap-0.5 rounded-btn border border-line bg-surface p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.28)]"
        >
          <span className="px-2.5 py-1.5 text-xs text-muted">{auth.user?.email}</span>
          {/* fieldset + 隐藏 legend 给这组按钮一个名字（同 ThemeToggle）；看得见的小标题另画一行：legend 落在 fieldset 边框上的默认排版
              与设计稿的「上边线 + 标题」对不上 */}
          <fieldset className="m-0 flex min-w-0 flex-col gap-0.5 border-0 border-t border-line p-0">
            <legend className="sr-only">{intl.formatMessage({ id: 'console.language.label' })}</legend>
            <span aria-hidden="true" className="px-2.5 pt-2 pb-0.5 text-xs font-semibold text-muted">
              {intl.formatMessage({ id: 'console.language.label' })}
            </span>
            {AppLocale.choices().map((language) => {
              const on = language === current;
              return (
                <button
                  key={language}
                  type="button"
                  aria-pressed={on}
                  lang={LocaleTags.html(language)}
                  onClick={() => void pick(language)}
                  className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-ink hover:bg-raised"
                >
                  <span className="flex-auto">{LocaleTags.autonym(language)}</span>
                  {on ? <CheckMark /> : null}
                </button>
              );
            })}
          </fieldset>
          <span className="mt-1 border-t border-line px-2.5 pt-1.5 pb-1 text-xs leading-normal text-muted">
            {intl.formatMessage({ id: 'console.language.note' })}
          </span>
        </div>
      ) : null}
    </Popover>
  );
});

export default AccountMenu;
