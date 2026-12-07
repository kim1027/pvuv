import { Link } from '@tanstack/react-router';
import { SiteConfig } from '@/core/site/config';
import PointsBand from '@/pages/Home/sections/PointsBand';

/**
 * 隐私要点（与隐私政策同一套事实：边缘只留 IP 的哈希、五个是 / 否浏览器信号、insight.js 一个一方 cookie `_hm_vid`、24 个月删除）。
 * 不写 cookieless：insight.js 确实种一个一方 cookie（设计稿 01 的诚实规则）。
 */
class PrivacyPoints {
  static readonly POINTS: readonly string[] = [
    'IP addresses hashed at the edge — never stored',
    'Yes/no browser signals, never raw fingerprints',
    'One first-party cookie on your own site, nothing shared across sites',
    'Raw visits deleted after 24 months, on every plan',
  ];
}

/** 「Is it privacy-friendly web analytics?」（设计稿 01 Home #privacy，2026-12-07 新加；次词 privacy-friendly web analytics 作 H2）。 */
const Privacy = () => (
  <PointsBand
    id="privacy"
    kicker="Privacy"
    title="Is it privacy-friendly web analytics?"
    intro={
      <p className="m-0 text-base leading-relaxed">
        Yes, by design: {SiteConfig.NAME} keeps what it needs to count humans and nothing more. The <Link to="/privacy">Privacy Policy</Link>{' '}
        lists everything it keeps.
      </p>
    }
    points={PrivacyPoints.POINTS.map((point) => ({ key: point, content: point }))}
  />
);

export default Privacy;
