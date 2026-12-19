const GUIDES = [
  {
    slug: "appeal",
    title: "Claude 账号被封英文申诉模板与实测建议",
    category: "封号自救",
    updated: "2026-12-11",
    url: "https://claudesos.com/appeal/",
    keywords: ["申诉", "appeal", "封号", "disabled", "restricted", "导出数据", "假封号"],
    summary: "先 1 分钟区分假封号（403/429）/ 灰名单 KYC / Disabled 永久停用；确认 Disabled 后先登 claude.ai/restricted 导出对话，仅干净环境误封建议提交一次英文复核，3-5 天无果立即走 Apple 退款止损。",
    content: `## Claude 账号被封先分诊再申诉（2026 实测）
- **先排除假封号**：仅 Claude Code 报 403/429/无限 /login 但网页还能聊，不是封号，查环境变量与 Tun；仅弹 SMS/KYC 未 Disabled 走 KYC 分诊。
- **先导出数据**：账号显示 Disabled 后通常仍可登录 https://claude.ai/restricted 导出历史对话记录。
- **是否值得申诉**：固定纯净家宽、单机单号正常使用被误杀值得提交一次（部分案例 3-7 个工作日恢复）；共享机场/机房复订/高拒付虚拟卡/黑卡代充几乎必驳回，建议只投 1 次不刷工单，3-5 天无果直接转 Apple 退款（https://claudesos.com/apple-refund/）并清场重开。
- **英文申诉模板**：
Subject: Appeal for Disabled Claude Account

Hi Anthropic Trust & Safety Team,

My Claude account ([your-email@example.com]) was recently disabled. I use Claude strictly for legitimate software development, technical research, and personal productivity, and I believe this flag may have been triggered in error.

Could you please conduct a manual review of my account? I am happy to provide any additional verification if required.

Thank you for your time and assistance.

来源：https://claudesos.com/appeal/`
  },
  {
    slug: "apple-refund",
    title: "Claude 被封号后 Apple 内购订阅费退款教程",
    category: "封号自救",
    updated: "2026-12-11",
    url: "https://claudesos.com/apple-refund/",
    keywords: ["退款", "apple", "refund", "内购", "paypal", "礼品卡", "reportaproblem"],
    summary: "申诉 3-5 天无果立即通过 reportaproblem.apple.com 退款；选「此 App 或内容未按预期工作」，24-48 小时出结果，美区 PayPal 原路退回，礼品卡退回 Apple ID 余额。",
    content: `## Apple 内购订阅退款 5 步实操
1. 申诉提交后 3-5 个工作日仍未解封或直接维持封禁，立刻走 Apple 退款并顺手在 iPhone 设置里取消 Claude 自动续费。
2. 打开 https://reportaproblem.apple.com 并登录订阅用的那一个美区 Apple ID。
3. 在「我想…」中选择「请求退款（Request a refund）」，原因选「此 App 或内容未按预期工作（It doesn't work as expected）」，勾选对应 Claude 订单提交。
4. 通常 24-48 小时在页面「查看申请状态」或邮箱出结果；若自动拒单可查看页面是否提供 Appeal 补充说明入口。
5. 退款去向：美区 PayPal 付款原路退回 PayPal 余额；美区礼品卡付款退回该美区 Apple ID 余额。注意勿同号高频批量退款，重开前务必彻底清场（https://claudesos.com/cleanup/）。

来源：https://claudesos.com/apple-refund/`
  },
  {
    slug: "kyc",
    title: "Claude 弹出手机号验证或 Persona KYC 怎么处理",
    category: "开号与订阅",
    updated: "2026-12-11",
    url: "https://claudesos.com/kyc/",
    keywords: ["kyc", "persona", "手机", "手机号", "验证", "指纹浏览器", "身份核验", "stripe", "unable to authenticate", "card_velocity_exceeded"],
    summary: "详述 5 根风控天线、开号比养号更重要原因、Stripe 3DS/频控最多试 2 次止损纪律、非支持地区证件过 KYC 风险，及 4 种状态分诊对策。",
    content: `## 5 根风控天线与 Persona KYC 处理策略
- **5 根核心天线**：账号出身（老 Google vs 新空白邮箱）、出口 ASN（住宅家宽 vs 机房/机场）、注册 SMS 验证、设备指纹与残留、首付渠道（iOS 内购 vs Stripe 网页扣款）。
- **开号质量 > 养号**：用干净家宽 + 老 Google 号开出的初始免 K 号无需特意“养号”即可直接订阅；接码硬过的残次号即使晾一周，付款时仍极易弹 KYC。
- **Stripe 网页付费报错纪律**：Unable to authenticate 多因去广告插件拦截 3DS 验证窗口；card_velocity_exceeded 代表刷卡频控，同卡最多试 2 次失败立刻停手，连刷极易直接引爆账号 KYC。
- **证件合规警告**：Anthropic Supported Regions（anthropic.com/legal/supported-regions）不含中国大陆，用非支持地区证件硬过 Persona KYC 极易拒批甚至直接 Disabled。
- **处理原则**：注册弹 SMS 直接弃号；已弹 KYC 最稳是清场换 NodeMach 家宽 + 老 Google 重开，勿用指纹浏览器。

来源：https://claudesos.com/kyc/`
  },
  {
    slug: "ip",
    title: "Claude 住宅家宽 IP 选型与中转配置",
    category: "环境与防封",
    updated: "2026-12-11",
    url: "https://claudesos.com/ip/",
    keywords: ["家宽", "ip", "中转", "nodemach", "cliproxy", "dmit", "搬瓦工", "vps", "dialer-proxy", "链式代理"],
    summary: "推荐「DMIT / 搬瓦工前置中转 + NodeMach 住宅家宽固定出口」双层链式代理（附 Clash/Mihomo dialer-proxy 配置片段与 4 步验收），并明确开号勿用 CliProxy。",
    content: `## 住宅家宽与中转推荐架构（附配置与验收）
- **双层拓扑**：国内 → 前置中转 VPS（只做加速不当出口）→ 固定住宅家宽（统一落地）→ Anthropic。
- **三档出口对比**：共享机场/机房极易弹 SMS/KYC；CliProxy（https://share.cliproxy.com/share/hnjxim7ot）检测分虽可高达 99-100 但实测开号 KYC 率仍较高，开号第一步勿用，仅预算紧日常用 Pro 备选；NodeMach（https://www.nodemach.com/welcome?vcd=2e10a430）为开号及主力长期首选。
- **中转路线**：首选 DMIT（https://www.dmit.io/aff.php?aff=31820），备选搬瓦工（https://bwh81.net/aff.php?aff=86537）（以上链接含 AFF）。
- **配置与验收**：Clash/Mihomo 使用 dialer-proxy 串联前置中转与落地家宽，代理组用 select 固定单一节点禁用负载均衡；按 IPPure/TrustIP → Scamalytics/IPQS → BrowserLeaks → curl -4/-6 ipinfo.io 完成 4 步验收。

来源：https://claudesos.com/ip/`
  },
  {
    slug: "cleanup",
    title: "Claude 换新号前彻底清理电脑与 Claude Code 本地残留命令",
    category: "封号自救",
    updated: "2026-12-11",
    url: "https://claudesos.com/cleanup/",
    keywords: ["清理", "cleanup", "残留", "换号", "缓存", "mac", "windows", "claude.md", "凭据管理器"],
    summary: "先备份 ~/.claude/CLAUDE.md、skills、commands 与 mcp 配置，再清删登录授权缓存、环境变量、Chrome 站点存储及系统钥匙串/凭据管理器，并验收冷启动。",
    content: `## 换号前清场步骤（先备份再清删）
- **先备份个人配置**：清理前复制备份 ~/.claude/CLAUDE.md、~/.claude/commands/、~/.claude/skills/ 及无敏感 token 的 mcpServers 配置，切勿误删。
### macOS / Linux
pkill -f "Claude" 2>/dev/null || true
rm -rf ~/.claude ~/.claude.json
rm -rf ~/Library/Application\\ Support/Claude
rm -rf ~/Library/Caches/com.anthropic.claudefordesktop
rm -rf ~/Library/Preferences/com.anthropic.claudefordesktop.plist

### Windows PowerShell
Get-Process | Where-Object { $_.ProcessName -match 'Claude' } | Stop-Process -Force -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:USERPROFILE\\.claude" -ErrorAction SilentlyContinue
Remove-Item -Force "$env:USERPROFILE\\.claude.json" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:APPDATA\\Claude" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:LOCALAPPDATA\\AnthropicClaude" -ErrorAction SilentlyContinue
Get-ChildItem Env: | Where-Object { $_.Name -match 'ANTHROPIC' }

- **浏览器与系统凭据**：Chrome 删除 claude.ai / anthropic.com 的 Cookie/LocalStorage/IndexedDB 或直接新建独立 Chrome Profile；Windows 在凭据管理器、macOS 在钥匙串访问中清除旧条目；换新纯净家宽后再验冷启动授权。

来源：https://claudesos.com/cleanup/`
  },
  {
    slug: "gift-card",
    title: "美区 Apple 礼品卡安全购买渠道与黑卡避坑",
    category: "开号与订阅",
    updated: "2026-12-11",
    url: "https://claudesos.com/gift-card/",
    keywords: ["礼品卡", "gift card", "美区", "黑卡", "apple pay", "72小时", "pockyt", "seagm", "chargeback"],
    summary: "优先美区 PayPal，礼品卡作为备选；推荐官方 Apple Store App（白色购物袋）+ Apple Pay $10-$20 小额试水，12/4 起 Pockyt/SEAGM/Binance 集中断货，严禁低价黑卡防 Chargeback 连坐封停 Apple ID。",
    content: `## 美区 Apple 礼品卡渠道实测（2026-12）
- **优先级**：有美区 PayPal 优先 PayPal（退款回原钱包）；无 PayPal 再选礼品卡（退款回 Apple ID 余额）。
- **主力可行渠道**：打开 iPhone 官方 Apple Store App（白色袋子图标，切换 US 站）搜 Apple Gift Card → Email 电子卡 → 先买 $10–$20 小额 → 用支持外币扣款的卡通过 Apple Pay 支付。
- **断货现状**：2026-12-04 起支付宝 Pockyt Shop、SEAGM、币安礼品卡区集中断货，暂不建议反复试错；Amazon US / Target 仅限真实美卡用户。
- **黑卡连坐机制**：闲鱼/淘宝/微信群明显低于官方汇率的礼品卡常混入盗刷黑卡，原卡主 Chargeback 拒付会顺兑换链条永久封停你的整个美区 Apple ID。
- **72 小时冷静期**：充卡后买订阅报错切勿连点，静置 24–72 小时或联系美区 Apple 客服解锁。

来源：https://claudesos.com/gift-card/`
  },
  {
    slug: "claude-code-errors",
    title: "Claude Code 常见报错（403 / 429 / 代理不一致）速查手册",
    category: "开发者手册",
    updated: "2026-12-11",
    url: "https://claudesos.com/claude-code-errors/",
    keywords: ["claude code", "403", "429", "401", "529", "报错", "login", "resume", "anthropic_api_key", "localhost", "claude.md"],
    summary: "安装与 OAuth 防卡死必加 localhost 绕过列表，排查 status.claude.com、ANTHROPIC_* 变量、--resume、双栈 curl -4/-6 校验，附 6 类 HTTP 状态码速查与 CLAUDE.md 省流模板。",
    content: `## Claude Code 全链路排查与省流（2026-12-11）
1. **防首次 /login 卡死**：在代理软件绕过列表加入 localhost, 127.0.0.1, ::1, *.local，防止 OAuth 回调被送到海外节点。避免 npm 与原生安装包混装冲突。
2. **先查平台状态**：访问 https://status.claude.com 排除 Anthropic / Cloudflare 临时故障（如 529 Overloaded 或全员 403）。
3. **查环境变量覆盖**：CLI 输 /status 检查是否走串。Mac/Linux 跑 env | grep -iE 'ANTHROPIC|PROXY' 与 unset；PowerShell 跑 Get-ChildItem Env: 与 Remove-Item Env:ANTHROPIC_API_KEY, Env:ANTHROPIC_AUTH_TOKEN, Env:ANTHROPIC_BASE_URL，再到系统环境变量永久删除。
4. **双栈出口校验**：跑 curl -4 -s https://ipinfo.io/json 与 curl -6 -m 5 https://ipinfo.io/json（IPv6 应阻断超时），避免 403 Region Not Supported；遇 401/无限 /login 勿用 --resume，开新目录重跑。
5. **防爆 5 小时窗口**：任务切换多用 /clear 与 /compact，并在根目录配置 CLAUDE.md 忽略 node_modules/dist/lockfiles 与大文件全量扫描。

来源：https://claudesos.com/claude-code-errors/`
  },
  {
    slug: "tun-ipv6",
    title: "为什么使用 Claude 必须开启 Tun 模式并关闭 IPv6",
    category: "环境与防封",
    updated: "2026-12-11",
    url: "https://claudesos.com/tun-ipv6/",
    keywords: ["tun", "ipv6", "泄漏", "webrtc", "dns", "代理", "mihomo", "clash", "kill switch"],
    summary: "详解系统代理与 Tun 三层接管差异、公网 IPv6 双栈优先裸连漏洞、Windows/macOS 关 IPv6 路径、Clash/Mihomo 防漏 YAML 核心配置与 Kill Switch 断网保护。",
    content: `## Tun 必开、IPv6 必关配置实操
- **三层防漏原理**：系统代理仅管浏览器，Claude Code CLI 与 Electron 子进程常直连；开 Tun 在三层接管整机流量。国内宽带默认公网 IPv6 会按 Happy Eyeballs 绕过仅代理 IPv4 的节点直连 Anthropic。
- **关闭 IPv6 路径**：Windows 运行 ncpa.cpl → 网卡属性取消勾选 TCP/IPv6；macOS 网络设置 TCP/IP 改「仅本地链接」或运行 networksetup -setv6off "Wi-Fi"。
- **Mihomo / Clash Verge 核心 YAML**：设 ipv6: false；tun.enable: true, strict-route: true, auto-route: true；dns.ipv6: false；代理绕过列表保留 localhost, 127.0.0.1, ::1。
- **Kill Switch 与验收**：节点掉线立即暂停会话不裸切直连；浏览器 BrowserLeaks 查 WebRTC/DNS 无泄漏，终端跑 curl -4 与 curl -6 -m 5 验证 IPv6 已被彻底阻断。

来源：https://claudesos.com/tun-ipv6/`
  },
  {
    slug: "beginner",
    title: "Claude 小白一步步照抄版与 7 步防封自检清单",
    category: "入门",
    updated: "2026-12-11",
    url: "https://claudesos.com/beginner/",
    keywords: ["小白", "入门", "照抄", "自检", "清单", "checklist", "7步", "48小时"],
    summary: "单机单号 + 固定纯净家宽 + 开 Tun 关 IPv6 + 老 Google 号 + iPhone 内购保底，含第 0 步清场 Prompt、每步「做什么/算对标准/排错」与头 48 小时注意事项。",
    content: `## Claude 7 步防封照抄清单与头 48 小时禁忌
- **先看全貌 3 样东西**：老 Google 账号 + 纯净住宅家宽 + 美区 Apple ID 内购渠道。
1. 曾被封号的设备先执行第 0 步彻底清场（~/.claude、桌面端缓存、浏览器 Cookie、钥匙串，可复制页面 AI 清场提示词）。
2. 配好「中转（DMIT/搬瓦工）+ 固定住宅家宽（开号阶段优先用 NodeMach，勿在开号阶段使用 CliProxy）」双层出口。
3. 代理软件开启全局 Tun 模式，确认绕过 localhost。
4. 系统与代理内核均关闭 IPv6，终端验证 curl -6 超时阻断。
5. 使用长期正常使用的老 Google 账号注册。
6. 注册全程不弹手机验证与 KYC（弹手机验证直接弃号换环境）。
7. 使用 iPhone 美区 Apple ID 内购订阅（首选美区 PayPal，其次正规礼品卡）。

### 新号开通后头 48 小时注意事项
- 固定同一条出口绝对不要跨州/跨国乱切节点；
- 先正常轻度对话，不要立刻高频批量跑脚本或急着领测试额度；
- 注：非支持地区使用涉及 Anthropic 服务条款与政策风险，无 100% 不封保证，请自行评估。

来源：https://claudesos.com/beginner/`
  },
  {
    slug: "start",
    title: "Claude Pro / Max / Ultra 套餐与中转站避坑选型",
    category: "入门",
    updated: "2026-12-11",
    url: "https://claudesos.com/start/",
    keywords: ["套餐", "pro", "max", "ultra", "中转", "api", "选型", "降智", "claude code", "5小时"],
    summary: "覆盖 4 大官方入口对比、Pro ($20) / Max ($100, 原5x + $100 API额度) / Ultra ($200, 原20x, 周10x且取消5小时限制 + $200 API额度) 权益与价格、3 分钟中转 API 验真及预算决策树。",
    content: `## Claude 入口、Pro / Max / Ultra 套餐与中转 API 选型
- **4 大官方入口**：claude.ai 网页（通用对话）、桌面端 Desktop（本地文件/MCP 交互）、Claude Code CLI（终端代码主力）、Console API（按 Token 计费）。
- **档位对比**：
  • Pro ($20/月，年付折 $17/月)：1x 基准额度，适合日常与轻度编码，重度写代码易撞 5 小时上限；
  • Max ($100/月，原 Max 5x)：5x 额度（5 小时与周窗口）+ 每月 $100 Claude Platform API 额度；
  • Ultra ($200/月，原 Max 20x)：10x 周额度、已验证账号取消 5 小时滚动窗口限制（连续全天跑任务不中途断档）+ 每月 $200 官方 API 额度。
  （不建议同机轮换多 Pro 号池防连坐，详见 https://claudesos.com/faq-pro-pool/）
- **3 分钟中转 API 验真与避坑**：部分低价中转存在模型掺假/降智、缓存命中虚标与代码明文经过第三方服务器风险，可通过同一段复杂代码边界排查题与响应结构交叉核查，敏感生产代码尽量走官方直连订阅。

来源：https://claudesos.com/start/`
  },
  {
    slug: "ip-check",
    title: "家宽 IP 怎么验真假？9 大美国 IP 检测工具天梯榜",
    category: "环境与防封",
    updated: "2026-12-11",
    url: "https://claudesos.com/ip-check/",
    keywords: ["验ip", "ip检测", "ipqs", "scamalytics", "ippure", "trustip", "browserleaks", "ping0", "whoer", "ipinfo", "天梯"],
    summary: "不要只信 Ping0 全绿！推荐 3 步黄金交叉验 IP：IPPure + TrustIP 初筛 → Scamalytics + IPQS 核查欺诈分 → BrowserLeaks 查底层泄漏。",
    content: `## 9 大美国 IP 纯净度检测工具天梯榜
- **T0 权威必测（夯）**：IPQS (ipqualityscore.com)、Scamalytics (scamalytics.com) — 精准识别套壳机房、真实光纤住宅与历史滥用。
- **T1 免费强推 & 底层侦查**：IPPure (ippure.com)、TrustIP (trustip.org)、BrowserLeaks (browserleaks.com 查 WebRTC/DNS/IPv6 泄漏)。
- **T2 辅助参考**：Net.Coffee (ip.net.coffee)、WHOER (whoer.com)。
- **T3 慎作唯一标准**：IPinfo (ipinfo.io)、Ping0 (ping0.cc) — 商业化重，部分套壳机房也能刷出全绿，切忌单凭 Ping0 放号。
- **关键认知**：检测分数接近（例如 99 vs 100）不代表实际抗风控表现一致，仍看原生 ISP 归属与池子纯净度；开号阶段勿用 CliProxy，优先 NodeMach。

来源：https://claudesos.com/ip-check/`
  },
  {
    slug: "ios-subscribe",
    title: "iPhone 美区 Apple ID 内购订阅 Claude 保姆级步骤",
    category: "开号与订阅",
    updated: "2026-12-11",
    url: "https://claudesos.com/ios-subscribe/",
    keywords: ["ios", "iphone", "apple id", "内购", "美区", "免税州", "72小时", "paypal", "oregon", "delaware"],
    summary: "扣款前 6 项核对、5 大免税州邮编参考（OR/DE/MT/NH/AK）、美区 PayPal vs 礼品卡详细对比、5 步内购操作，以及 72 小时提示无法完成购买的 Apple Support 解锁英文话术。",
    content: `## iPhone 美区 Apple ID 内购订阅详细实操
- **扣款前 6 项对齐**：初始免 K 号能正常对话、手机电脑走同一纯净家宽、旧设备已清场、独立免税州美区 Apple ID、支付方式就位、开 Tun 关 IPv6。
- **免税州参考**：Oregon (97201)、Delaware (19701)、Montana (59001)、New Hampshire (03031)、Alaska (99501)，避免扣 6%-10% 数字消费税。
- **支付方式对比**：美区 PayPal 绑美区 Apple ID 是最佳实践（退款原路回 PayPal 余额）；官方礼品卡为备选（退款回 Apple ID 余额）；网页端虚拟卡极易被 Stripe 拦截并连坐 KYC。
- **5 步实操**：仅在 App Store 切换美区 ID（不退系统主 iCloud）→ 下载官方 Claude by Anthropic → 手机挂同款美国干净家宽 → 内购 Upgrade → 刷新网页端和 CLI 验证额度同步。
- **卡 72 小时限制解决**：切忌连点重试！静等 24-72 小时或去 getsupport.apple.com 选 United States → Billing & Subscriptions → Unable to complete purchase 联系 Chat 客服说明自用个人消费请求解除限制。

来源：https://claudesos.com/ios-subscribe/`
  },
  {
    slug: "ban-waves",
    title: "Claude 历次封号潮复盘与常见诱因档案（2024–2026）",
    category: "数据与案例",
    updated: "2026-12-11",
    url: "https://claudesos.com/ban-waves/",
    keywords: ["封号潮", "ban wave", "大规模封号", "诱因", "历史", "复盘", "送鸡蛋", "免费额度", "中文", "养号"],
    summary: "复盘 4 大共性诱因、2026「官方免费送额度」活动连坐陷阱，并逐条澄清中文对话/系统时区/强制养号/同机多号等 4 大玄学误解。",
    content: `## Claude 历次封号潮复盘与误区澄清（2024-2026）
- **4 大共性诱因**：1）共享机场/IDC 机房段集中清洗；2）高拒付虚拟卡与黑卡礼品卡 Chargeback 连坐；3）终端未开 Tun / 宽带 IPv6 泄漏导致跨区连接；4）2026 年 Persona KYC 升级，订阅高阶或参加「官方免费送额度（送鸡蛋）」福利活动后诱发二次核验与非支持地区证件秒封。
- **4 条玄学误解澄清**：1）用中文提问不是封号主因；2）系统语言/时区改不改美国不是决定因素；3）干净环境开出的初始免 K 号无需硬养 3-7 天即可订阅；4）同机并非绝对不能碰第二号，但一号出事未清场继续切号极易连坐。
- **4 条铁律**：DMIT/搬瓦工中转 + NodeMach 家宽、开 Tun 关 IPv6、美区 Apple 内购留退款退路、出事导数据 + 清场重开。

来源：https://claudesos.com/ban-waves/`
  },
  {
    slug: "changes",
    title: "Claude 风控变化与更新日志（2026 持续追踪）",
    category: "数据与案例",
    updated: "2026-12-11",
    url: "https://claudesos.com/changes/",
    keywords: ["更新", "变化", "最新", "日志", "changelog", "动态"],
    summary: "持续追踪 2026-12 最新动态：Pro / Max ($100) / Ultra ($200 无 5 小时限制 + 赠 API 额度) 官方拆档口径、12 大核心专题深度补全、Claude Code 假封号排查与礼品卡断货预警。",
    content: `## ClaudeSOS 最新风控更新日志
- 2026-12-11：全站同步 Anthropic 最新个人套餐拆分口径——Pro ($20)、Max ($100，原 5x + $100 API 额度)、Ultra ($200，原 20x，验证号取消 5 小时限制 + $200 API 额度)。
- 2026-12-11：深度重构全站 12 大专题指南（新增 Clash 链式代理 YAML、Stripe Radar 报错止损、5 大免税州邮编、Apple 客服解锁话术、Tun/IPv6 与双栈检验命令），并同步升级 Skill 压缩包与 MCP 检索。
- 2026-12-11：Claude Code 403 / 无限 /login 排查（status.claude.com、ANTHROPIC_API_KEY 覆盖、localhost 代理绕过、--resume 过期令牌）。
- 2026-12-11：Persona KYC 后秒封反馈增加，受限号可先登录 claude.ai/restricted 导出对话数据。
- 2026-12-10：纯家宽 + 老号开出初始免 K 号无需养号直订 Max/Ultra；指纹浏览器注册更易触发风控。
- 2026-12-08：Apple Store App + Apple Pay 买美区礼品卡成功率最高；12-04 起第三方平台集中断货。

来源：https://claudesos.com/changes/`
  },
  {
    slug: 'faq-fingerprint',
    title: '用指纹浏览器注册 Claude，行不行？（学术与风控实证拆解）',
    category: '热门问题',
    updated: '2026-12-11',
    url: 'https://claudesos.com/faq-fingerprint/',
    keywords: ['指纹浏览器', 'adspower', 'multilogin', 'gologin', '防检测', 'fingerprint'],
    summary: '绝对误区：AdsPower/Multilogin/GoLogin 等指纹浏览器在 UC Davis (arXiv:2406.07647)、Stony Brook (DIMVA 2020)、Castle、Fingerprint 实证面前比真实电脑更显眼。',
    content: '结论：走不通。UC Davis (https://arxiv.org/abs/2406.07647) 采集约 50 万次伪造流量请求发现改写指纹内部属性普遍矛盾；Stony Brook 2020 (https://link.springer.com/chapter/10.1007/978-3-030-52683-2_8) 论文对 4 款防检测浏览器提取出唯一识别特征；Castle (https://castle.io/blog/when-canvas-lies-handling-randomized-fingerprints-in-fraud-detection) 指出原版 Chrome 出现随机噪声本身就是篡改信号；Fingerprint (https://fingerprint.com/blog/anti-detect-browser-detection/) 与 Arkose Labs 已直接用机器学习识别 AdsPower/Dolphin Anty/Octo/GoLogin。正确做法：用真实系统原生 Chrome/Edge/Safari + 固定纯净住宅家宽 + 开 Tun 关 IPv6。'
  },
  {
    slug: 'faq-phone-verify',
    title: '注册时弹出手机号验证，这个号还能用吗？',
    category: '热门问题',
    updated: '2026-12-11',
    url: 'https://claudesos.com/faq-phone-verify/',
    keywords: ['手机号', '手机验证', 'sms', '接码', '注册验证'],
    summary: '注册第一步就弹手机号验证说明环境已进灰名单，直接弃号换干净环境重开，不要买接码硬过。',
    content: '注册步触发 SMS 验证代表初始风险分已超标。买一次性接码硬过只是推迟出事时间，往往在绑卡订阅或高频用 Claude Code 后 24-72 小时内触发 Persona KYC 或封号。正确做法：立刻弃号不充钱，先交叉验 IP（IPPure+TrustIP→Scamalytics+IPQS），确认开 Tun 关 IPv6 后换干净住宅家宽 + 老 Gmail 重开。'
  },
  {
    slug: 'faq-kyc-triage',
    title: '弹了身份验证（KYC）或被限制，先分清是哪种状态',
    category: '热门问题',
    updated: '2026-12-11',
    url: 'https://claudesos.com/faq-kyc-triage/',
    keywords: ['kyc', 'persona', '身份验证', '受限', '分诊', '状态'],
    summary: '30 秒分清终端假 403/429、Persona 身份核验与账号永久停用三种状态及对应止损路线。',
    content: '1）网页正常仅 Claude Code 报 403/429/无限 /login：九成是假封号，查 status.claude.com、ANTHROPIC_API_KEY/BASE_URL 环境变量与 Tun；2）Persona KYC：新号直接换干净环境重开，已付 Max/Ultra 先切纯净家宽静置 24 小时再试；3）已停用：立刻登 claude.ai/restricted 导数据 → 写定制英文申诉信 → Apple 内购退款 → 清场换号。'
  },
  {
    slug: 'faq-apple-72h',
    title: '苹果提示无法完成购买、要等 72 小时怎么办？',
    category: '热门问题',
    updated: '2026-12-11',
    url: 'https://claudesos.com/faq-apple-72h/',
    keywords: ['72小时', '无法完成购买', '苹果', 'apple', '礼品卡', '风控拦截'],
    summary: '新美区 Apple ID 充礼品卡大额消费触发的防盗刷拦截：立刻停手别狂点，联系 support.apple.com 美区在线客服 5-15 分钟即可刷新权限。',
    content: '新美区号充完礼品卡立刻买高价订阅易触发 Your purchase could not be completed。切忌反复狂点（会延长冷却至 72 小时或锁余额）。正确做法：静置 24 小时并在固定美区节点下 1-2 个免费 App，或直接联系 support.apple.com 美区账单在线客服说明使用正规 Apple Gift Card 订阅 Claude，客服核实后通常 5-15 分钟内解除限制。'
  },
  {
    slug: 'faq-us-sim',
    title: '用美国流量卡注册，开出来的号怎么样？',
    category: '热门问题',
    updated: '2026-12-11',
    url: 'https://claudesos.com/faq-us-sim/',
    keywords: ['流量卡', '美国流量卡', 'sim', '移动网络', '蜂窝', 't-mobile'],
    summary: '美国原生运营商移动蜂窝网络属于高质量 CGNAT 住宅/移动 IP 池，开号初始权重极高，日常再衔接同州固定住宅家宽。',
    content: 'T-Mobile/AT&T 等美国原生流量卡的移动蜂窝 IP 欺诈分极低，开号极少弹手机验证与 KYC。开号并完成首笔 iOS 内购后，日常跑 Claude Code 建议平滑过渡到同州（如美西洛杉矶）中转 + 固定住宅家宽，避免高昂漫游流量费与跨区跳变。'
  },
  {
    slug: 'faq-pro-pool',
    title: '多个 Pro 组号池轮换着用，可行吗？',
    category: '热门问题',
    updated: '2026-12-11',
    url: 'https://claudesos.com/faq-pro-pool/',
    keywords: ['号池', '多号', '轮换', 'pro', '连坐', '同机多号'],
    summary: '可行但只是分摊风险而非防封；同机轮换极易通过本地缓存与设备指纹交叉连坐，重度用户优先直接上 Max。',
    content: '同机频繁 /logout 切换多个 Pro 会在 ~/.claude 等目录与风控侧留下高度重合的设备行为图谱，一号被封极易连坐。重度写代码建议直接升级官方 Max（$100/月，5x 额度 + $100 API 额度）或 Ultra（$200/月，原 Max 20x，周 10x 且已验证号取消 5 小时上限 + $200 API 额度）。非要多号轮换必须做到独立设备/独立系统用户 + 独立固定家宽，且一号出事立刻熔断停用并彻底清场。'
  },
  {
    slug: 'sources',
    title: '结论依据、文献出处与统计边界说明',
    category: '数据与案例',
    updated: '2026-12-11',
    url: 'https://claudesos.com/sources/',
    keywords: ['出处', '依据', '来源', '边界', '论文', '条款', 'sources'],
    summary: '透明披露站内样本统计前提（非官方数据、不保 100% 不封），集中提供 Anthropic 地区政策、Consumer Terms、arXiv/DIMVA/Castle/Fingerprint 文献链接与 AFF 原则。',
    content: '## 统计边界与一手依据\n1. 本站内容汇总自工程排障实测与社区公开病例复盘，不代表 Anthropic 官方规则，也不做任何封号率担保；\n2. 非支持地区使用始终存在条款边界风险（anthropic.com/legal/supported-regions 与 consumer-terms）；\n3. 文献出处：UC Davis arXiv:2406.07647、Stony Brook DIMVA 2020、Castle canvas research、Fingerprint anti-detect detection；\n4. 4 家服务商链接含 AFF 返佣，排序只看实测稳定性（开号勿用 CliProxy）。\n\n来源：https://claudesos.com/sources/'
  },
  {
    slug: 'cases',
    title: 'Claude 封号与申诉正反案例模式复盘（2026 实测）',
    category: '数据与案例',
    updated: '2026-12-11',
    url: 'https://claudesos.com/cases/',
    keywords: ['案例', '正反案例', '申诉成功', '失败', '连坐', 'cases'],
    summary: '拆解 5 类典型正反路径：假 403（1-5 分钟自救）、干净家宽误伤（3-7 天申诉有机会恢复）、机房复订连坐/头 48h 乱切/黑卡拒付（几乎不可挽回，建议直接退款清场）。',
    content: '## 5 类常见正反路径复盘\n1. 终端假 403/无限 /login：清环境变量与开 Tun 关 IPv6 即可恢复；\n2. 干净住宅家宽 + 老号正常编写代码误封：claude.ai/restricted 导数据后交 1 次英文申诉，3-7 个工作日具备恢复机会；\n3. 机房 VPS 开号/复订连坐：恢复极低，建议直接走 Apple 退款并清场换 NodeMach 重开；\n4. 头 48 小时跨州乱切/领福利或非支持证件硬过 KYC：极易维持封禁；\n5. 接码硬过+虚拟卡连刷/黑卡拒付：几乎不可逆，须隔离设备重来。\n\n来源：https://claudesos.com/cases/'
  }
];

const TOOLS = [
  {
    name: "list_guides",
    description: "列出 ClaudeSOS（claudesos.com）全部 Claude 与 Claude Code 环境诊断、排障、开号、KYC、申诉与退款专题目录。",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }
  },
  {
    name: "search_guides",
    description: "按关键词检索 ClaudeSOS 知识库（如 KYC、403、申诉、Apple 退款、家宽、Tun、IPv6、清理命令、礼品卡）。",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "搜索关键词或问题描述" }
      },
      required: ["query"]
    }
  },
  {
    name: "read_guide",
    description: "按专题 slug 读取 ClaudeSOS 对应指南的完整实战内容与出处链接。",
    inputSchema: {
      type: "object",
      properties: {
        slug: {
          type: "string",
          description: "专题标识：beginner, start, ip, ip-check, ios-subscribe, gift-card, claude-code-errors, kyc, tun-ipv6, apple-refund, cleanup, ban-waves, appeal, changes, sources, cases, faq-fingerprint, faq-phone-verify, faq-kyc-triage, faq-apple-72h, faq-us-sim, faq-pro-pool"
        }
      },
      required: ["slug"]
    }
  }
];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id",
  "Content-Type": "application/json; charset=utf-8"
};

function jsonRpcResult(id, result) {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id, result }), {
    status: 200,
    headers: CORS_HEADERS
  });
}

function jsonRpcError(id, code, message) {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id: id ?? null, error: { code, message } }), {
    status: 200,
    headers: CORS_HEADERS
  });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const req = context?.request;
  const accept = (req?.headers?.get("accept") || "").toLowerCase();
  const ua = req?.headers?.get("user-agent") || "";

  // MCP Streamable HTTP clients open GET for an optional SSE notification stream.
  // Stateless servers without GET SSE must return 405 Method Not Allowed so clients
  // do not reconnect in a tight loop after a short-lived 200 JSON response.
  if (accept.includes("text/event-stream") || /claude-code|agent-sdk/i.test(ua)) {
    return new Response(
      JSON.stringify({
        error: "Method Not Allowed",
        message: "Stateless Streamable HTTP MCP endpoint; send JSON-RPC 2.0 POST requests to /api/mcp."
      }),
      {
        status: 405,
        headers: {
          ...CORS_HEADERS,
          Allow: "POST, OPTIONS",
          "Cache-Control": "no-store"
        }
      }
    );
  }

  return new Response(
    JSON.stringify({
      name: "ClaudeSOS MCP Server",
      version: "1.0.0",
      transport: "Streamable HTTP (JSON-RPC 2.0 POST)",
      endpoint: "https://claudesos.com/api/mcp",
      docs: "https://claudesos.com/mcp/",
      llms_txt: "https://claudesos.com/llms.txt",
      tools: TOOLS.map((t) => t.name)
    }, null, 2),
    {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        "Cache-Control": "public, max-age=300"
      }
    }
  );
}

export async function onRequestPost(context) {
  let body;
  try {
    body = await context.request.json();
  } catch {
    return jsonRpcError(null, -32700, "Invalid JSON");
  }

  const { id, method, params } = body || {};

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return new Response(null, { status: 202, headers: CORS_HEADERS });
  }

  if (method === "initialize") {
    return jsonRpcResult(id, {
      protocolVersion: "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: "claudesos-mcp", version: "1.0.0" }
    });
  }

  if (method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: TOOLS });
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};

    if (toolName === "list_guides") {
      const text = GUIDES.map(
        (g) => `- [${g.slug}] ${g.title}（${g.category} · 更新于 ${g.updated}）\n  摘要：${g.summary}\n  链接：${g.url}`
      ).join("\n\n");
      return jsonRpcResult(id, { content: [{ type: "text", text }] });
    }

    if (toolName === "search_guides") {
      const q = String(args.query || "").trim().toLowerCase();
      const tokens = q.split(/\s+/).filter(Boolean);
      const scored = GUIDES.map((g) => {
        const hay = `${g.slug} ${g.title} ${g.category} ${g.summary} ${(g.keywords || []).join(" ")} ${g.content}`.toLowerCase();
        let score = 0;
        for (const tk of tokens) {
          if (hay.includes(tk)) score += 1;
          if (g.title.toLowerCase().includes(tk) || g.keywords.some((k) => k.includes(tk))) score += 2;
        }
        return { g, score };
      }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);

      if (!scored.length) {
        return jsonRpcResult(id, {
          content: [{ type: "text", text: `未找到与「${args.query}」直接匹配的专题。可调用 list_guides 查看全部 ${GUIDES.length} 篇指南，或访问 https://claudesos.com/` }]
        });
      }

      const text = scored.slice(0, 4).map(({ g }) => g.content).join("\n\n---\n\n");
      return jsonRpcResult(id, { content: [{ type: "text", text }] });
    }

    if (toolName === "read_guide") {
      const slug = String(args.slug || "").trim().toLowerCase();
      const g = GUIDES.find((x) => x.slug === slug);
      if (!g) {
        return jsonRpcResult(id, {
          isError: true,
          content: [{ type: "text", text: `未找到 slug="${slug}"。可用值：${GUIDES.map((x) => x.slug).join(", ")}` }]
        });
      }
      return jsonRpcResult(id, { content: [{ type: "text", text: g.content }] });
    }

    return jsonRpcError(id, -32601, `Unknown tool: ${toolName}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
