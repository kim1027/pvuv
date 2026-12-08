# 产品规则

> 从根目录 AGENTS.md（原 CLAUDE.md）「视觉语言与产品规则摘要」拆出，2026-12-07。视觉部分在 `docs/design.md`「视觉语言」。
> 文中「某节」形式的引用，到 AGENTS.md 的文档索引里找所在文件。

- 口径：所有数字只算 `verdict = clean` 的 pageview，被排除的单独展示。
- **订阅**（2026-12-03 用户定）：只按真人（clean）pageview 计月用量；Free 1 万 · Starter $9 10 万 · Growth $19 50 万 · Business $49 200 万，站点 2 / 10 / 30 / 100，年付 = 10 个月；
  80% / 100% 发邮件，到 200% 暂停该账号全部站点采集到下月 1 日（UTC），升级后 1 分钟内恢复；连续两个月超额请用户升级；
  Waffo Pancake 收款（升级立即生效并抵扣、降级与取消在当期结束生效，照 meme）；扣款失败发邮件、Waffo 重试结束仍失败回免费档；降级后站点数超限时已有站点照常采集、只禁新建。
- **数据保留**：所有套餐数据保留 24 个月（`modules/expiry` 的 `DataExpiry` 在消费进程里每天删一遍：本月 1 日往前 24 个月之前的整月分区 DROP、首访表按留下的访问重算、报表缓存一起删；
  这是「只软删」的例外，保留期到了必须硬删；手动跑 `uvmeter expire-data`）。
- **邮件**走 Cloudflare Email Service（2026-12-05 用户「不再使用 resend 发邮件，改用 cloudflare worker 的发邮件能力」，取代原定的 Resend；同日定「后端直接调 Cloudflare 发信接口」：
  backend 调 REST 接口，`uvmeter-infra` 的 `cloudflare::email_sending` + 源站 `infra/mailer.rs` 的 `Mailer`，没配 `UVMETER_EMAIL__*` 时信写进日志）。
- **不提供自托管**，公开页不写自托管。条款 / 隐私里写到的能力必须与公开页同版上线（清单见 `LegalScreen` 文件头的 ⚠）。
- **尚未实现**的能力（每日群体分析）在界面上标 SOON，不承诺版本。
- **AdSense / 广告防护在上线前完全不提**（2026-12-07 用户「AdSense 先不提，等我们把功能上了」）：公开页（首页、价格、文档、工具页）、`llms.txt`、
  控制台（14 的 Ad protection 卡）都不出现 AdSense、ad guard、invalid traffic protection；条款里的免责改成不带品牌名的「any ad network」。
  定位改为「只算真人的网站统计 + 转化追踪」（英文首页主词 web analytics and conversion tracking，中文 网站流量统计 + 自定义转化分析）。
  功能上线时再出设计稿、重新选词。产品内部（代码、系统设计）照常保留这项规划。
- 看板「Traffic quality」下方三栏（2026-12-03）：爬虫按名字（`uvmeter-core` 的 `CrawlerCatalog`）· 被判原因（`BotFlags` 各位）· 来源网络（ASN）；bot 不给名字。
  2026-12-08 起 14 的这张卡多一栏 Pages：判定为 bot 或 crawler 的浏览量按页面（suspect 不算），可按一个爬虫只看它的页面（卡片内筛选，不是全站筛选）；
  卡片上写明只看得到执行了脚本的 bot / 爬虫（口径与实现见 `docs/design/2026-12-04-site-reports.md` §19）。
