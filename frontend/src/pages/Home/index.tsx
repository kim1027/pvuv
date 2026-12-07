import { useIntl } from 'react-intl';
import PublicLayout from '@/layouts/PublicLayout';
import ClosingBand from '@/layouts/PublicLayout/ClosingBand';
import Campaigns from '@/pages/Home/sections/Campaigns';
import Conversions from '@/pages/Home/sections/Conversions';
import Detection from '@/pages/Home/sections/Detection';
import Faq from '@/pages/Home/sections/Faq';
import Hero from '@/pages/Home/sections/Hero';
import HowItWorks from '@/pages/Home/sections/HowItWorks';
import PricingStrip from '@/pages/Home/sections/PricingStrip';
import Privacy from '@/pages/Home/sections/Privacy';
import Reports from '@/pages/Home/sections/Reports';

/**
 * 公开落地页（设计稿 01 Home，Flow v2；2026-12-07 改版为「只算真人的网站统计 + 转化追踪」）：
 * 首屏（唯一的 H1 + 两句直接回答）· 怎么用 · 机器人怎么挡在数字外 · 有哪些报表 · 转化与收入 · 隐私 · UTM 打标 · 价格栏 · FAQ · 收尾。
 * 各节 H2 按人会问的顺序写成问题（设计稿 01 文件头）。页头页脚与身份确认在 `PublicLayout`。构建时预渲染成静态 HTML（访客视角，不发请求）。
 *
 * 2026-12-07：用户「AdSense 先不提，等我们把功能上了」，广告防护的步骤、SOON 卡与 FAQ 全部去掉（不是挪到别处）；
 * v2（2026-12-03）的「不做自托管」「FAQ 之前加价格栏」仍然成立。
 */
const Home = () => {
  const intl = useIntl();
  return (
    <PublicLayout current="home" dotted>
      <main id="top" className="flex-auto">
        <Hero />
        <HowItWorks />
        <Detection />
        <Reports />
        <Conversions />
        <Privacy />
        <Campaigns />
        <PricingStrip />
        <Faq />
        {/* 收尾与 T1 工具页共用 `ClosingBand`（原 `sections/Closing` 与它一模一样，2026-12-07 合并去重）。
            登录多了邮箱 + 密码（2026-12-05），文案带上 email */}
        <div className="mx-auto max-w-[1200px] px-6 pb-[72px]">
          <ClosingBand
            title={intl.formatMessage({ id: 'home.closing.title' })}
            text={intl.formatMessage({ id: 'home.closing.text' })}
            action={intl.formatMessage({ id: 'home.startFree' })}
          />
        </div>
      </main>
    </PublicLayout>
  );
};

export default Home;
