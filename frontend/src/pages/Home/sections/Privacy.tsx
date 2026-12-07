import type React from 'react';
import { useIntl } from 'react-intl';
import { Link } from '@/core/router';
import { SiteConfig } from '@/core/site/config';
import PointsBand from '@/pages/Home/sections/PointsBand';

/**
 * 隐私要点（与隐私政策同一套事实：边缘只留 IP 的哈希、五个是 / 否浏览器信号、insight.js 一个一方 cookie `_hm_vid`、24 个月删除）。
 * 不写 cookieless：insight.js 确实种一个一方 cookie（设计稿 01 的诚实规则）。文案在语言包 `home.privacy.point.*`。
 */
class PrivacyPoints {
  static readonly KEYS: readonly string[] = ['ip', 'signals', 'cookie', 'retention'];
}

/** 「Is it privacy-friendly web analytics?」（设计稿 01 Home #privacy，2026-12-07 新加；次词 privacy-friendly web analytics 作 H2）。 */
const Privacy = () => {
  const intl = useIntl();
  return (
    <PointsBand
      id="privacy"
      kicker={intl.formatMessage({ id: 'home.privacy.kicker' })}
      title={intl.formatMessage({ id: 'home.privacy.title' })}
      intro={
        <p className="m-0 text-base leading-relaxed">
          {intl.formatMessage(
            { id: 'home.privacy.intro' },
            { brand: SiteConfig.NAME, link: (chunks: React.ReactNode[]) => <Link to="/privacy">{chunks}</Link> },
          )}
        </p>
      }
      points={PrivacyPoints.KEYS.map((key) => ({ key, content: intl.formatMessage({ id: `home.privacy.point.${key}` }) }))}
    />
  );
};

export default Privacy;
