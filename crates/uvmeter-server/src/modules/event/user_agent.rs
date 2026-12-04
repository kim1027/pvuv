use std::sync::Arc;

use anyhow::Context;
use uaparser::{Parser, UserAgentParser};

/// 从 UA 读出的浏览器与系统（报表 13.3）。版本只留主版本：报表按「Chrome 131」分，小版本只会把一行拆成几十行。
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct BrowserOs {
    pub browser: Option<String>,
    pub browser_version: Option<String>,
    pub os: Option<String>,
    pub os_version: Option<String>,
}

/// UA 解析（uaparser + uap-core 规则，ADR 0001：规则库大，放源站，不进边缘 wasm）。
///
/// 规则文件编进二进制（`assets/uap-core/regexes.yaml`，uap-core 0.15.0）：uaparser 包里带着这份文件但不导出，
/// 只能复制一份；升级时整份替换。构造要编译上千条正则（约一秒），所以进程里只建一次、克隆共享（内部 `Arc`）。
/// 关掉 Unicode 支持：uap-core 的正则本来就按 ASCII 写，开着 Unicode 每条正则的状态机大几倍、内存多几百 MB。
/// 不解析设备：设备类型按屏幕宽度判（`uvmeter_core::classify::device`），比 UA 可靠。
#[derive(Clone)]
pub struct UserAgentReader {
    parser: Arc<UserAgentParser>,
}

impl UserAgentReader {
    const REGEXES: &'static [u8] = include_bytes!("../../../assets/uap-core/regexes.yaml");
    /// uap-core 认不出时给的名字，落库为 NULL（报表里归 Unknown）。
    const UNKNOWN: &'static str = "Other";

    pub fn load() -> anyhow::Result<Self> {
        let parser = UserAgentParser::builder()
            .with_unicode_support(false)
            .with_device(false)
            .build_from_bytes(Self::REGEXES)
            .context("load uap-core user agent rules")?;
        Ok(Self { parser: Arc::new(parser) })
    }

    /// 没有 UA 时全是 `None`。
    pub fn read(&self, user_agent: Option<&str>) -> BrowserOs {
        let Some(ua) = user_agent.filter(|ua| !ua.is_empty()) else {
            return BrowserOs::default();
        };
        let browser = self.parser.parse_user_agent(ua);
        let os = self.parser.parse_os(ua);
        let known = |family: &str| (family != Self::UNKNOWN).then(|| family.to_owned());
        let browser_name = known(&browser.family);
        let os_name = known(&os.family);
        BrowserOs {
            browser_version: browser_name.as_ref().and(browser.major.map(|v| v.into_owned())),
            browser: browser_name,
            os_version: os_name.as_ref().and(os.major.map(|v| v.into_owned())),
            os: os_name,
        }
    }
}
