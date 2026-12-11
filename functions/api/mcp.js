const GUIDES = [
  {
    slug: "appeal",
    title: "Claude 账号被封英文申诉模板与实测建议",
    category: "封号自救",
    updated: "2026-12-11",
    url: "https://claudesos.com/appeal/",
    keywords: ["申诉", "appeal", "封号", "disabled", "restricted", "导出数据"],
    summary: "提供可直接修改的英文申诉模板；账号受限后可先登录 claude.ai/restricted 导出历史聊天记录，干净环境误封建议只提交一次简明复核。",
    content: `## Claude 账号被封英文申诉模板（2026 实测）
- **先导出数据**：账号被禁用后通常仍可登录 https://claude.ai/restricted 导出历史对话记录，再通过页面申诉入口提交复核。
- **是否值得申诉**：固定住宅家宽、单机单号正常使用被误杀的账号值得申诉（约 3-7 个工作日）；公共机场/黑卡代充导致的封禁通过率极低，建议直接走 Apple 退款并清场重开。
- **英文申诉模板**：
Subject: Appeal for Disabled Claude Account

Hi Anthropic Trust & Safety Team,

My Claude account ([your-email@example.com]) was recently disabled. I use Claude strictly for legitimate software development, learning, and personal productivity, and I believe this flag may have been triggered in error.

Could you please review my account status? I am happy to verify my identity or provide any additional information if needed.

Thank you for your time and assistance.

来源：https://claudesos.com/appeal/`
  },
  {
    slug: "apple-refund",
    title: "Claude 被封号后 Apple 内购订阅费退款教程",
    category: "封号自救",
    updated: "2026-12-10",
    url: "https://claudesos.com/apple-refund/",
    keywords: ["退款", "apple", "refund", "内购", "paypal", "礼品卡"],
    summary: "通过 reportaproblem.apple.com 申请退款；美区 PayPal 付款原路退回，礼品卡付款退回 Apple ID 余额。",
    content: `## Apple 内购订阅退款步骤
1. 打开 https://reportaproblem.apple.com 并登录订阅用的美区 Apple ID。
2. 选择「请求退款（Request a refund）」，原因选「App 或内容未按预期工作」，勾选 Claude 订单提交。
3. 24-48 小时出结果：美区 PayPal 付款直接退回 PayPal；美区礼品卡付款退回 Apple ID 余额。

来源：https://claudesos.com/apple-refund/`
  },
  {
    slug: "kyc",
    title: "Claude 弹出手机号验证或 Persona KYC 怎么处理",
    category: "开号与订阅",
    updated: "2026-12-11",
    url: "https://claudesos.com/kyc/",
    keywords: ["kyc", "persona", "手机", "手机号", "验证", "指纹浏览器", "身份核验"],
    summary: "注册弹手机号说明环境不干净建议直接弃号；弹 KYC 建议换号换家宽，或更换干净家宽静置 24 小时后再认证；不要用指纹浏览器。",
    content: `## 手机号验证与 Persona KYC 处理策略
- **注册时弹手机号验证**：说明当前 IP 或设备环境已被标记，直接弃号换干净环境重开，不要强行接码。
- **弹出 Persona KYC**：最稳方案是清场换号、改用纯净住宅家宽 + 老 Google 号重开免 K 号；不想换号则先换干净家宽 IP 静置 24 小时后再试。
- **避坑**：不要用指纹浏览器注册 Claude，其伪造特征比真实电脑更明显。

来源：https://claudesos.com/kyc/`
  },
  {
    slug: "ip",
    title: "Claude 住宅家宽 IP 选型与中转配置",
    category: "环境与防封",
    updated: "2026-12-10",
    url: "https://claudesos.com/ip/",
    keywords: ["家宽", "ip", "中转", "nodemach", "cliproxy", "dmit", "搬瓦工", "vps"],
    summary: "推荐「DMIT / 搬瓦工中转 + NodeMach 住宅家宽固定出口」双层架构，预算紧可选 CliProxy。",
    content: `## 住宅家宽与中转推荐架构
- **拓扑**：国内 → 优质中转 VPS（只做加速，不当出口）→ 固定住宅家宽出口 → Anthropic。
- **主力家宽**：NodeMach（极少弹 KYC，开号与长期主力首选）：https://www.nodemach.com/welcome?vcd=2e10a430
- **备选家宽**：CliProxy（价格更低，预算紧仅用 Pro 可试）：https://share.cliproxy.com/share/hnjxim7ot
- **中转线路**：首选 DMIT（https://www.dmit.io/aff.php?aff=31820），备选搬瓦工（https://bwh81.net/aff.php?aff=86537）。

来源：https://claudesos.com/ip/`
  },
  {
    slug: "cleanup",
    title: "Claude 换新号前彻底清理电脑与 Claude Code 本地残留命令",
    category: "封号自救",
    updated: "2026-12-10",
    url: "https://claudesos.com/cleanup/",
    keywords: ["清理", "cleanup", "残留", "换号", "缓存", "mac", "windows"],
    summary: "提供 macOS / Linux 与 Windows PowerShell 一键清理 Claude Code、桌面端缓存与系统凭据命令，防止新号连坐。",
    content: `## 换号前清场命令
### macOS / Linux
rm -rf ~/.claude ~/.claude.json
rm -rf ~/Library/Application\\ Support/Claude
rm -rf ~/Library/Caches/com.anthropic.claudefordesktop
rm -rf ~/Library/Preferences/com.anthropic.claudefordesktop.plist

### Windows PowerShell
Remove-Item -Recurse -Force "$env:USERPROFILE\\.claude" -ErrorAction SilentlyContinue
Remove-Item -Force "$env:USERPROFILE\\.claude.json" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:APPDATA\\Claude" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:LOCALAPPDATA\\AnthropicClaude" -ErrorAction SilentlyContinue

同时清理浏览器 claude.ai / anthropic.com Cookie 与系统钥匙串/凭据管理器旧条目。

来源：https://claudesos.com/cleanup/`
  },
  {
    slug: "gift-card",
    title: "美区 Apple 礼品卡安全购买渠道与黑卡避坑",
    category: "开号与订阅",
    updated: "2026-12-10",
    url: "https://claudesos.com/gift-card/",
    keywords: ["礼品卡", "gift card", "美区", "黑卡", "apple pay", "72小时"],
    summary: "第三方平台集中断货，当前推荐 Apple Store App + Apple Pay 小额试买，严禁闲鱼/低价代充黑卡。",
    content: `## 美区 Apple 礼品卡渠道实测
- **推荐**：官方 Apple Store App + Apple Pay 购买（先小额试水）。
- **断货预警**：Pockyt Shop、SEAGM、币安等第三方渠道自 12 月 4 日起集中断货。
- **严禁**：闲鱼、淘宝低于汇率的低价卡/代充（易混黑卡导致整个美区 Apple ID 停用）。
- **72 小时限制**：不要连续重复点购买，等待 24-72 小时或联系美区 Apple 客服解除。

来源：https://claudesos.com/gift-card/`
  },
  {
    slug: "claude-code-errors",
    title: "Claude Code 常见报错（403 / 429 / 代理不一致）速查手册",
    category: "开发者手册",
    updated: "2026-12-11",
    url: "https://claudesos.com/claude-code-errors/",
    keywords: ["claude code", "403", "429", "报错", "login", "resume", "anthropic_api_key"],
    summary: "排查 403 / 429 / 无限 /login：核对 status.claude.com、检查 ANTHROPIC_API_KEY 环境变量覆盖、避免 --resume 旧令牌，并用 curl -4 ipinfo.io 核对出口。",
    content: `## Claude Code 403 / 429 / 登录死循环排查
1. **先查是否为平台故障**：访问 https://status.claude.com 确认无 Cloudflare 403 全局波动。
2. **检查环境变量覆盖**：CLI 内输入 /status，若存在旧的 ANTHROPIC_API_KEY 会覆盖 Pro/Max 登录导致 403，执行 unset ANTHROPIC_API_KEY（PowerShell 用 Remove-Item Env:ANTHROPIC_API_KEY）后 /logout 重登。
3. **避免 --resume 过期令牌**：新开干净会话测试 OAuth 是否正常。
4. **核对终端出口 IP**：执行 curl -4 https://ipinfo.io/json 确认与浏览器出口一致，不一致请开启 Tun 模式并关闭 IPv6。

来源：https://claudesos.com/claude-code-errors/`
  },
  {
    slug: "tun-ipv6",
    title: "为什么使用 Claude 必须开启 Tun 模式并关闭 IPv6",
    category: "环境与防封",
    updated: "2026-12-10",
    url: "https://claudesos.com/tun-ipv6/",
    keywords: ["tun", "ipv6", "泄漏", "webrtc", "dns", "代理"],
    summary: "开启 Tun 接管终端与桌面端三层流量；关闭系统与代理内核 IPv6 防止本地公网 IPv6 绕过代理直连触发风控。",
    content: `## Tun 必开、IPv6 必关原因
- **Tun 模式**：普通系统代理只管浏览器，Claude Code 终端和 Electron 桌面端常绕过代理直连。开 Tun 才能保证整机流量走同一固定家宽出口。
- **关闭 IPv6**：国内宽带默认分配公网 IPv6，若代理只接管 IPv4，访问 claude.ai 时会走本地 IPv6 裸奔出海，瞬间触发跨区风控。

来源：https://claudesos.com/tun-ipv6/`
  },
  {
    slug: "beginner",
    title: "Claude 小白一步步照抄版与 7 步防封自检清单",
    category: "入门",
    updated: "2026-12-11",
    url: "https://claudesos.com/beginner/",
    keywords: ["小白", "入门", "照抄", "自检", "清单", "checklist", "7步"],
    summary: "单机单号 + 固定纯净家宽 + 开 Tun 关 IPv6 + 老 Google 号 + iPhone 内购保底，附可打勾保存进度的 7 步清单。",
    content: `## Claude 7 步防封照抄清单与头 48 小时禁忌
1. 曾被封号的设备先彻底清场（~/.claude、桌面端缓存、浏览器 Cookie、钥匙串）。
2. 配好「中转（DMIT/搬瓦工）+ 固定住宅家宽（开号阶段优先用 NodeMach，勿在开号阶段使用 CliProxy）」双层出口。
3. 代理软件开启全局 Tun 模式。
4. 系统与代理内核均关闭 IPv6。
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
    keywords: ["套餐", "pro", "max", "ultra", "中转", "api", "选型", "降智"],
    summary: "对比 Pro ($20) 与 Max ($100/$200) 额度，解析中转站降智/隐私隐患与多 Pro 号池风险。",
    content: `## Claude 套餐与中转站选型
- **Pro ($20/月)**：日常问答与轻度编码，重度跑 Claude Code 易撞 5 小时窗口限额。
- **Max ($100/$200/月)**：重度 Claude Code 主力档位（5x / 20x 额度）。
- **中转 API 坑点**：按 Token 计费重度使用并不便宜，存在模型掺假/降智风险且代码明文经过第三方服务器。
- **现成省心方案**：懒得折腾外区支付可看合作商店 https://86ai.net 。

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
    keywords: ["ios", "iphone", "apple id", "内购", "美区", "免税州", "72小时", "paypal"],
    summary: "免税州美区 Apple ID + 美区 PayPal（或正规礼品卡）在 iPhone 内购订阅，保留 Apple 退款退路；遇 72 小时风控切勿反复重试。",
    content: `## iPhone 美区 Apple ID 内购订阅步骤
1. 准备免税州（Oregon / Delaware / Montana）美区 Apple ID，仅在 App Store 切换登录，无需退出 iCloud。
2. 付款首选美区 PayPal（退款原路退回），其次官方 Apple Store App + Apple Pay 买小额礼品卡。
3. 开启固定美国住宅家宽，打开 Claude iOS App 完成 Upgrade 内购，网页端与 Claude Code 自动同步额度。
4. 若提示「无法完成购买 / 等 72 小时」，不要连续重试，静等 24-72 小时或联系美区 Apple 客服解除。

来源：https://claudesos.com/ios-subscribe/`
  },
  {
    slug: "ban-waves",
    title: "Claude 历次封号潮复盘与常见诱因档案（2024–2026）",
    category: "数据与案例",
    updated: "2026-12-11",
    url: "https://claudesos.com/ban-waves/",
    keywords: ["封号潮", "ban wave", "大规模封号", "诱因", "历史", "复盘"],
    summary: "复盘 4 大共性诱因：机场/机房 IP 段清洗、高拒付虚拟卡与黑卡连坐、WebRTC/IPv6 泄漏、2026 Persona KYC 强校验升级。",
    content: `## Claude 历次封号潮 4 大共性诱因
1. 共享机场与廉价 IDC 机房 IP 段集中清洗。
2. 高拒付率虚拟卡 BIN 段与低价黑卡礼品卡连坐停用。
3. 未开 Tun / 未关 IPv6 导致终端与浏览器跨区 IP 泄漏。
4. 2026 年 Persona KYC 强校验升级，提交非支持地区证件或高危 IP 重试极易秒封。

来源：https://claudesos.com/ban-waves/`
  },
  {
    slug: "changes",
    title: "Claude 风控变化与更新日志（2026 持续追踪）",
    category: "数据与案例",
    updated: "2026-12-11",
    url: "https://claudesos.com/changes/",
    keywords: ["更新", "变化", "最新", "日志", "changelog", "动态"],
    summary: "持续追踪 2026-12 最新动态：Claude Code 假封号 403 排查、Persona 认证秒封与 claude.ai/restricted 数据导出、免 K 两步法与礼品卡断货预警。",
    content: `## ClaudeSOS 最新风控更新日志
- 2026-12-11：Claude Code 403 / 无限 /login 排查（status.claude.com、ANTHROPIC_API_KEY 覆盖、--resume 过期令牌）。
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
    content: '同机频繁 /logout 切换多个 Pro 会在 ~/.claude 等目录与风控侧留下高度重合的设备行为图谱，一号被封极易连坐。重度写代码建议直接升级官方 Max（$100/$200，5x/20x 额度）。非要多号轮换必须做到独立设备/独立系统用户 + 独立固定家宽，且一号出事立刻熔断停用并彻底清场。'
  }
];

const TOOLS = [
  {
    name: "list_guides",
    description: "列出 ClaudeSOS（claudesos.com）全部 Claude 防封、开号、家宽、KYC、申诉与 Claude Code 排查专题目录。",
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
          description: "专题标识：appeal, apple-refund, kyc, ip, cleanup, gift-card, claude-code-errors, tun-ipv6"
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

export async function onRequestGet() {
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
    { status: 200, headers: CORS_HEADERS }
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
          content: [{ type: "text", text: `未找到与「${args.query}」直接匹配的专题。可调用 list_guides 查看全部 8 篇指南，或访问 https://claudesos.com/` }]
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
