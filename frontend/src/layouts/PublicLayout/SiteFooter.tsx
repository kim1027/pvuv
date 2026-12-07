import type React from 'react';
import { useIntl } from 'react-intl';
import { Link } from '@/core/router';
import { Kicker } from '@/components/Card';
import { DocsCatalog } from '@/core/docs/docs-catalog';
import { SiteConfig } from '@/core/site/config';
import { ToolCatalog } from '@/core/tools/tool-catalog';
import EntryLink from '@/layouts/PublicLayout/EntryLink';
import LanguageSwitch from '@/layouts/PublicLayout/LanguageSwitch';

/** 页脚的一栏：等宽小标题 + 一列链接。 */
const FooterColumn: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="flex flex-col gap-2.5">
    <Kicker tone="muted">{title}</Kicker>
    {children}
  </div>
);

/** 页脚链接的样式：正文色、悬停变亮，不加下划线（设计稿 W1）。 */
class FooterLink {
  static readonly CLASS = 'text-body no-underline hover:text-ink';
}

/**
 * 公开站页脚（设计稿 W1，Flow v2 2026-12-03）：品牌一句话 + 四栏 —— Product（Home · Pricing · Sign in）· Docs（Install guide）·
 * Legal（Terms · Privacy）· Contact（support@uvmeter.ai，2026-12-03 产品负责人定的地址与主体名）。
 *
 * 条款与隐私就是从这里链出的（v1 页脚只写了不链到任何地方的 Privacy / Terms 字样）。每个公开页都带这个页脚，
 * 所以构建检查的「孤儿页」不会报：任何公开页都至少从这里被链到。
 * 「Sign in」已登录时换成「Open console」：已登录还写 Sign in 说不通（设计稿写死了文字、只换了去向，这里不照抄）。
 *
 * 2026-12-07（设计稿 W1 版本 `1796628523-cca9`，用户「4 做，其他的按建议」）：Docs 后面加 TOOLS 一栏，列已上线的免费工具页（`ToolCatalog`，
 * 先只有 UTM builder；没做的不列）—— 每个公开页都带页脚，工具页因此不是孤页、并有一条带自己名字的全站入链。栅格 4 → 5 栏（最窄 110px）。
 * 同日 T2–T4 上线后四张全列（设计稿 `1796634678-b5fd`）：短名不含主词的两张（Funnel calculator、Crawler user agents）用 `title` 补上主词。
 * 同日一句话改成新的首页定位（设计稿原文），去掉「keeps invalid traffic away from your ads」：广告防护上线前公开页不提（用户「AdSense 先不提，
 * 等我们把功能上了」，`docs/product.md`）。
 * 同日 i18n 第 2 期：底部一行右侧加语言切换（`LanguageSwitch`，设计稿 W1「W1 Language switch」），那一行的上边距照设计稿 18 → 14px；
 * 中文页上栏目小标题改用正文字体、不加字距（KitV2 07，规则在 `tailwind.css` 的 `:lang(zh)` 一节，`Kicker` 本身不分语言）。
 */
const SiteFooter = () => {
  const intl = useIntl();
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-7 px-6 pt-10 pb-7">
        <div className="flex flex-wrap justify-between gap-10">
          <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-2">
            <span className="font-display text-lg font-bold text-ink">{SiteConfig.NAME}</span>
            <span className="max-w-[300px] text-[13px] leading-relaxed text-muted">{intl.formatMessage({ id: 'shell.footer.tagline' })}</span>
          </div>
          <div className="grid grid-cols-[repeat(5,minmax(110px,1fr))] gap-6 text-[13px] max-lg:grid-cols-3 max-md:grid-cols-2">
            <FooterColumn title={intl.formatMessage({ id: 'shell.footer.product' })}>
              <Link to="/" className={FooterLink.CLASS}>
                {intl.formatMessage({ id: 'shell.footer.home' })}
              </Link>
              <Link to="/pricing" className={FooterLink.CLASS}>
                {intl.formatMessage({ id: 'shell.footer.pricing' })}
              </Link>
              <EntryLink className={FooterLink.CLASS} signedIn={intl.formatMessage({ id: 'shell.entry.openConsole' })}>
                {intl.formatMessage({ id: 'shell.entry.signIn' })}
              </EntryLink>
            </FooterColumn>
            <FooterColumn title={intl.formatMessage({ id: 'shell.footer.docs' })}>
              {/*
                2026-12-07 起五篇文档都列出来，末尾「All docs」到总览（设计稿 W1 页脚只画了 Install guide + All docs；
                这里多列四篇：页脚是每个公开页都有的站内链接，新文档靠它多一条入链）
              */}
              {DocsCatalog.ARTICLES.map((entry) => (
                <Link key={entry.path} to={entry.path} className={FooterLink.CLASS}>
                  {intl.formatMessage(entry.nav)}
                </Link>
              ))}
              <Link to={DocsCatalog.HUB.path} className={FooterLink.CLASS}>
                {intl.formatMessage({ id: 'shell.footer.allDocs' })}
              </Link>
            </FooterColumn>
            <FooterColumn title={intl.formatMessage({ id: 'shell.footer.tools' })}>
              {ToolCatalog.ALL.map((entry) => (
                <Link
                  key={entry.path}
                  to={entry.path}
                  title={entry.title ? intl.formatMessage(entry.title) : undefined}
                  className={FooterLink.CLASS}
                >
                  {intl.formatMessage(entry.nav)}
                </Link>
              ))}
            </FooterColumn>
            <FooterColumn title={intl.formatMessage({ id: 'shell.footer.legal' })}>
              <Link to="/terms" className={FooterLink.CLASS}>
                {intl.formatMessage({ id: 'shell.footer.terms' })}
              </Link>
              <Link to="/privacy" className={FooterLink.CLASS}>
                {intl.formatMessage({ id: 'shell.footer.privacy' })}
              </Link>
            </FooterColumn>
            <FooterColumn title={intl.formatMessage({ id: 'shell.footer.contact' })}>
              <a href={`mailto:${SiteConfig.SUPPORT_EMAIL}`}>{SiteConfig.SUPPORT_EMAIL}</a>
            </FooterColumn>
          </div>
        </div>
        {/* 年份与品牌都不是要译的字：照原样拼，各语言同一行；右侧语言切换（2026-12-07 i18n 第 2 期，设计稿 W1） */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3.5 text-xs text-muted">
          <span>
            © {new Date().getFullYear()} {SiteConfig.NAME}
          </span>
          <LanguageSwitch />
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
