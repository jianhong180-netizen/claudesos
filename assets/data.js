window.CLAUDEASY_DATA = {
  articles: {
    'beginner': {
      cat: '入门',
      title: '小白照抄版（推荐先看）',
      lead: '按顺序照抄 6 步，直接跳过绝大多数坑。',
      paragraphs: [
        '先准备一个干净的固定家宽出口（推荐 NodeMach）+ 中转节点（DMIT 或搬瓦工），本地开启 Tun 模式并关闭 IPv6。',
        '用长期正常使用的老 Google 账号注册，不弹手机验证直接进入下一步；随后在 iPhone 上用美区 Apple ID（绑美区 PayPal 或正规礼品卡）完成内购订阅。'
      ],
      points: [
        '第一步：如果电脑之前登过被封号，先清掉本地缓存与凭据',
        '第二步：配置中转 + 家宽链式代理，关闭系统 IPv6 并打开 Tun',
        '第三步：纯净家宽下注册，弹手机验证直接放弃该号换环境',
        '第四步：iPhone 美区 Apple ID 内购订阅，保留退款退路'
      ],
      url: 'https://claudeasy.com/beginner'
    },
    'start': {
      cat: '入门',
      title: '套餐与中转站选型',
      lead: 'Pro、Max 与 Ultra 怎么选，以及为什么不主推中转站。',
      paragraphs: [
        '轻度对话与偶尔写代码选 Pro；重度使用 Claude Code 推荐直接上 Max 或 Ultra，避免频繁撞限额。',
        '中转站常见坑点：价格并不比官方套餐便宜，部分渠道存在模型掺假或暗中降智，且所有代码与对话请求都会明文经过对方服务器。'
      ],
      points: [
        '自己开号订阅：原版功能完整，隐私直连 Anthropic',
        '中转 API：适合临时应急，不建议作为主力代码环境'
      ],
      url: 'https://claudeasy.com/start'
    },
    'claude-code': {
      cat: '入门',
      title: 'Claude Code 开发者手册',
      lead: '确保终端代理与浏览器走同一条家宽出口，是防封核心。',
      paragraphs: [
        '很多开发者浏览器开了代理，但终端没走 Tun 或环境变量指向了另一个机场节点，导致同一账号同时从两个地区 IP 发起请求，极易触发风控。'
      ],
      points: [
        '开启系统级 Tun 模式，让终端与桌面端全流量统一出口',
        '避免在多台不同地区 IP 的设备上同时跑 Claude Code',
        '遇到 403 / 429 报错先查出口 IP 是否发生漂移或泄露'
      ],
      url: 'https://claudeasy.com/claude-code'
    },
    'open-account': {
      cat: '开号与订阅',
      title: '开号与订阅总览（两步法）',
      lead: '纯家宽 + 老号开出初始免 K 号，无需养号可直接订 Max / Ultra。',
      paragraphs: [
        '最新实测表明，只要注册时的家宽 IP 够纯净且使用有历史权重的老 Google 账号，注册全程不会弹出手机号验证与 Persona 身份核验。',
        '拿到初始免 K 号后，无需漫长养号，直接走 iPhone 美区 Apple ID 内购即可稳定升级到 Max 或 Ultra。'
      ],
      points: [
        '开号全程保持固定家宽出口，不切换节点',
        '付款首选美区 PayPal 绑美区 Apple ID，其次为正规渠道美区礼品卡',
        '若注册中弹出手机验证，说明当前环境已被标记，直接弃号重来'
      ],
      url: 'https://claudeasy.com/open-account'
    },
    'signup-risk': {
      cat: '开号与订阅',
      title: '注册要过的 5 道风控',
      lead: '注册、未订阅、付款前、付款后任意一步弹验证，都是明确的风险信号。',
      paragraphs: [
        'Anthropic 的风控贯穿 IP 纯净度、浏览器/设备环境、邮箱权重、手机号触发与 Persona KYC 核验五个环节。',
        '弹了 KYC 最建议直接换号、换环境；如果不想换，先更换干净的家宽 IP 并静置 24 小时后再尝试认证。'
      ],
      points: [
        '注册时弹手机号验证：说明环境不干净，号直接扔',
        'KYC 状态自查只能看当前状态，不能预测后续是否会弹',
        '指纹浏览器特征比真实电脑更明显，不建议用来注册 Claude'
      ],
      url: 'https://claudeasy.com/signup-risk'
    },
    'ios-subscribe': {
      cat: '开号与订阅',
      title: 'iPhone 内购订阅步骤',
      lead: '最佳实践是美区 PayPal 绑美区 Apple ID 内购。',
      paragraphs: [
        '相比网页端直绑外币卡或虚拟卡，通过 iPhone App Store 内购订阅风控更温和，而且一旦账号不幸被封，还可以向 Apple 申请订阅退款。',
        '如果实在注册不了美区 PayPal，可以使用正规美区礼品卡充值，但需注意礼品卡退款只会退回 Apple ID 余额。'
      ],
      points: [
        '准备独立美区 Apple ID（地址填免税州）',
        '优先绑定美区 PayPal，退款可原路退回',
        '下载官方 Claude iOS App 登录后发起内购'
      ],
      url: 'https://claudeasy.com/ios-subscribe'
    },
    'gift-card': {
      cat: '开号与订阅',
      title: '美区礼品卡怎么买',
      lead: '近期社区反馈成功率最高的是 Apple Store App + Apple Pay。',
      paragraphs: [
        '12 月 4 日起支付宝 Pockyt Shop、SEAGM、币安等第三方渠道集中断货。目前最稳妥的做法是在 Apple Store 官方 App 中通过 Apple Pay 购买，建议先小额试水。',
        '严禁在闲鱼、淘宝或低价代充处购买低于汇率的礼品卡，极易混入黑卡，轻则订阅失败，重则整个美区 Apple ID 被永久停用。'
      ],
      url: 'https://claudeasy.com/gift-card'
    },
    'ip': {
      cat: '环境与防封',
      title: '家宽 IP 评测与配置',
      lead: 'DMIT / 搬瓦工只做中转，NodeMach / Cliproxy 家宽套在后面当固定出口。',
      paragraphs: [
        '机房 IDC IP 与真实住宅家宽 IP 的风控权重不在一个量级。我们实测中，NodeMach 基本很少弹 KYC，预算充足建议直接一步到位；Cliproxy 价格更低，仍有一定弹 KYC 概率，预算紧且只用 Pro 可尝试。'
      ],
      points: [
        '中转节点：优先 DMIT，无货再选搬瓦工',
        '落地出口：固定住宅家宽 IP，不要频繁更换地区',
        '验 IP：核查 ASN 类型、欺诈分与黑名单记录'
      ],
      url: 'https://claudeasy.com/ip'
    },
    'tun-ipv6': {
      cat: '环境与防封',
      title: 'Tun 必开、IPv6 必关',
      lead: '堵死终端直连和本地 IPv6 裸奔这两大头号泄漏源。',
      paragraphs: [
        '普通系统代理只接管浏览器流量，Claude Code 终端、桌面端 Electron 子进程和部分后台心跳包会绕过代理直接暴露真实 IP。开启 Tun 模式可以接管整机三层流量。',
        '许多家宽代理或中转线路未完整接管 IPv6，若本地宽带分配了公网 IPv6 地址，请求会直接走本地 IPv6 出海，瞬间触发异地风控。因此系统与代理内核必须关闭 IPv6。'
      ],
      url: 'https://claudeasy.com/tun-ipv6'
    },
    'risk-control': {
      cat: '环境与防封',
      title: '风控原理与 7 步自检清单',
      lead: '登录付费账号前，花 2 分钟逐项核对，避免无谓损失。',
      points: [
        '1. 确认代理已开启 Tun 模式且出口固定为目标家宽 IP',
        '2. 确认系统与代理软件均已关闭 IPv6',
        '3. 浏览器检测 WebRTC 与 DNS 无本地泄漏',
        '4. 确认系统时区、语言与出口地区逻辑合理',
        '5. 确认浏览器与终端走同一条出口链路',
        '6. 若此前封过号，已完成本地缓存与凭据彻底清理',
        '7. 单机单号使用，不混登高危关联号'
      ],
      url: 'https://claudeasy.com/risk-control'
    },
    'providers': {
      cat: '环境与防封',
      title: '环境服务商名录',
      lead: '整理社区长期实测验证过的中转机房与家宽服务商。',
      paragraphs: [
        '中转线路：DMIT（首选）、搬瓦工 BandwagonHost（备用）。',
        '住宅家宽出口：NodeMach（低 KYC 率主力推荐）、Cliproxy（预算敏感备选）。'
      ],
      url: 'https://claudeasy.com/providers'
    },
    'ban-recovery': {
      cat: '封号自救',
      title: '封号自救总览',
      lead: '被封之后先判别状态，再按顺序走申诉、退款、清场、重开。',
      points: [
        '先分清是临时限制、触发 KYC 还是永久封禁',
        '确定误封可提交一次简明英文申诉，不要反复刷工单',
        'iOS 内购订阅被封后，及时在 reportaproblem.apple.com 申请退款',
        '准备换新号前务必先清掉电脑上的旧登录凭据与残留文件'
      ],
      url: 'https://claudeasy.com/ban-recovery'
    },
    'appeal': {
      cat: '封号自救',
      title: '官方申诉与英文模板',
      lead: '简洁礼貌说明正常开发/学习用途，避免编造复杂借口。',
      paragraphs: [
        '如果账号没有明显违规内容，可以通过 Anthropic 官方申诉表单提交一次复核请求。下方提供可直接修改的参考模板：'
      ],
      code: 'Subject: Appeal for Disabled Claude Account\n\nHi Anthropic Trust & Safety Team,\n\nMy Claude account ([your-email@example.com]) was recently disabled. I use Claude strictly for legitimate software development and personal research, and I believe this flag may have been triggered in error.\n\nCould you please review my account status? I am happy to provide any additional information if needed.\n\nThank you for your time and help.',
      url: 'https://claudeasy.com/appeal'
    },
    'apple-refund': {
      cat: '封号自救',
      title: 'Apple 订阅退款',
      lead: 'iPhone 内购被封后，通过 Apple 官方页面申请退款保底。',
      points: [
        '打开 reportaproblem.apple.com 并登录订阅用的美区 Apple ID',
        '选择「请求退款」，原因选择「App 无法按预期工作」或对应订阅问题',
        '美区 PayPal 付款会退回 PayPal；礼品卡付款会退回 Apple ID 余额'
      ],
      url: 'https://claudeasy.com/apple-refund'
    },
    'cleanup': {
      cat: '封号自救',
      title: '换号前清理本地残留',
      lead: '不清理直接登新号，极易把新号连带标记。',
      paragraphs: [
        '更换新号前，需清理浏览器 Cookie / LocalStorage / IndexedDB、Claude 桌面端缓存目录、Claude Code 本地配置以及系统钥匙串凭据。'
      ],
      code: '# macOS / Linux 清理 Claude Code 与桌面端残留示例\nrm -rf ~/.claude ~/.claude.json\nrm -rf ~/Library/Application\\ Support/Claude\nrm -rf ~/Library/Caches/com.anthropic.claudefordesktop',
      url: 'https://claudeasy.com/cleanup'
    },
    'research': {
      cat: '数据与案例',
      title: '数据与案例总览',
      lead: '基于 1000+ Ultra 账号实测与 2024–2026 历次封号潮追踪。',
      paragraphs: [
        '站内所有结论均来自合作伙伴与社区真实交付记录，而非道听途说。按月持续复核各渠道可用性与风控松紧变化。'
      ],
      url: 'https://claudeasy.com/research'
    },
    'ban-waves': {
      cat: '数据与案例',
      title: '封号潮记录（2024–2026）',
      lead: '梳理历次大规模封号潮的共同触发特征。',
      points: [
        '共享机场节点与廉价机房 IP 段集中清洗',
        '虚拟卡批量开卡段（高拒付 BIN）关联封禁',
        'WebRTC / IPv6 泄漏导致账号频繁跨区跳变'
      ],
      url: 'https://claudeasy.com/ban-waves'
    },
    'appeal-cases': {
      cat: '数据与案例',
      title: '18 条真实申诉案例',
      lead: '整理社区 18 例真实申诉结果与耗时统计。',
      paragraphs: [
        '干净环境下的误判账号有一定概率在 3–7 个工作日内解封；涉及高危机场 IP、黑卡或批量号池关联的账号申诉通过率极低，建议直接止损退款并换环境重开。'
      ],
      url: 'https://claudeasy.com/appeal-cases'
    },
    'cases': {
      cat: '数据与案例',
      title: '4 组自有账号实测案例',
      lead: '1000+ Ultra 号稳定运行一个月，封号率 <1%，KYC <5%。',
      paragraphs: [
        '对比了机场出口、机房 VPS、Cliproxy 家宽与 NodeMach 家宽 4 组长期实测数据，验证了「DMIT/搬瓦工中转 + NodeMach 固定家宽 + 关 IPv6 + 开 Tun + iOS 内购」组合的稳定性。'
      ],
      url: 'https://claudeasy.com/cases'
    },
    'sources': {
      cat: '数据与案例',
      title: '结论来源与合作伙伴',
      lead: '所有建议均标注最近核对日期，透明可复核。',
      paragraphs: [
        'ClaudeSOS 为独立第三方知识站，与 Anthropic 无隶属或合作关系。所有实测状态均由站长团队与合作伙伴一线环境定期核对更新。'
      ],
      url: 'https://claudesos.com/'
    },
    'mcp': {
      cat: '开发者接入',
      title: '让 Claude Code / Codex / Cursor 直接查 ClaudeSOS',
      lead: '通过 MCP 或文档索引，在编辑器里直接检索最新防封指南与报错排查。',
      paragraphs: [
        '你可以将 ClaudeSOS 的文档源接入 MCP 工具或 AI 编程助手的自定义知识库，在遇到 Claude Code 报错或配置代理时直接让助手检索最新实测结论。'
      ],
      url: 'https://claudesos.com/'
    },
    'faq-01': {
      cat: '热门问题',
      title: '注册时弹出手机号验证，这个号还能用吗',
      lead: '注册时就要求验证手机号：这个号直接扔。',
      paragraphs: [
        '注册的时候如果被要求验证手机号，说明环境不干净。这个号直接扔，环境整套换新的，重新来。',
        '不要想着找个号码把验证过了接着用：能弹出这一步，说明这次注册在风控那里已经被记了一笔，号的底子是坏的，验证过去也只是把出事的时间往后推。'
      ],
      url: 'https://claudeasy.com/signup-risk#c-phone'
    },
    'faq-02': {
      cat: '热门问题',
      title: '弹了身份验证（KYC）或被限制，先分清是哪种状态',
      lead: 'KYC 状态自查只能看当前状态，不能预测以后会不会弹。',
      paragraphs: [
        '遇到弹窗先区分是 Persona 身份核验（KYC）、限流提示还是账号已被永久停用。',
        '如果已经弹了 KYC，最建议直接换号、换环境；实在不想换的，先更换干净的家宽 IP，等待 24 小时后再尝试认证。'
      ],
      url: 'https://claudeasy.com/ban-recovery#triage'
    },
    'faq-07': {
      cat: '热门问题',
      title: '苹果提示无法完成购买、要等 72 小时怎么办',
      lead: '这是 Apple 针对新美区账号或礼品卡首次大额消费的风控拦截。',
      paragraphs: [
        '不要反复连续点击购买，否则会延长风控冷却。等待 24–72 小时或联系 Apple 美区在线客服核实账号购买权限即可解除；首次充值建议先小额试买。'
      ],
      url: 'https://claudeasy.com/ios-subscribe#a4'
    },
    'faq-11': {
      cat: '热门问题',
      title: '用美国流量卡注册，开出来的号怎么样',
      lead: '实测能用：美国流量卡的移动网络开出来的号等同于家宽，初始权重高。',
      paragraphs: [
        '美国原生运营商移动蜂窝网络属于高质量住宅/移动 IP 池，注册时不易弹手机验证与 Persona。开号成功后日常使用仍需衔接固定美国住宅家宽。'
      ],
      url: 'https://claudeasy.com/signup-risk#c-sim'
    },
    'faq-12': {
      cat: '热门问题',
      title: '多个 Pro 组号池轮换着用，可行吗',
      lead: '有风险：可行，但只是分摊风险；一个号出事要马上停掉其他号。',
      paragraphs: [
        '同一台设备频繁切换多个 Pro 账号极易产生设备指纹与本地缓存交叉关联。若其中一个号被封，同环境下的其他号面临连坐风险，需立即停用并彻底清场。'
      ],
      url: 'https://claudeasy.com/risk-control#pro-pool'
    },
    'faq-13': {
      cat: '热门问题',
      title: '用指纹浏览器注册 Claude，行不行',
      lead: '误区：用指纹浏览器注册 Claude 走不通。',
      paragraphs: [
        '指纹浏览器的底层伪造特征（Canvas/WebGL/字体/驱动一致性异常）在现代反欺诈引擎面前比真实电脑还明显，反而更容易直接触发手机号验证或 KYC。使用真实系统与干净的原生浏览器即可。'
      ],
      url: 'https://claudeasy.com/signup-risk#fp-browser'
    }
  },

  diagIssues: {
    ip: {
      airport: {
        strong: '公共机场/多人共享节点',
        text: '是头号封号诱因：出口 IP 已被高频标记，且节点频繁切换。',
        linkText: '看家宽 IP 怎么挑 →',
        qa: 'ip'
      },
      vps: {
        strong: '机房 VPS（IDC IP）直出',
        text: '数据中心 ASN 权重远低于住宅家宽，容易触发 KYC 或注册弹手机验证。',
        linkText: '看家宽 IP 怎么挑 →',
        qa: 'ip'
      }
    },
    leak: {
      none: {
        strong: '未做 WebRTC / DNS 防泄漏与断网保护：',
        text: '代理瞬间断连时本地真实 IP 会直接裸奔上报。',
        linkText: '按清单自查泄漏 →',
        qa: 'risk-control'
      },
      partial: {
        strong: '缺少断网保护与 Tun 接管：',
        text: '网络抖动或终端直连时仍可能泄露真实出口。',
        linkText: '看 Tun 与 IPv6 设置 →',
        qa: 'tun-ipv6'
      }
    },
    pay: {
      vcc: {
        strong: '虚拟信用卡 / 第三方代充',
        text: '卡段拒付率高，极易连坐封号且被封后无法追回费用。',
        linkText: '为什么推荐 iOS 订阅 →',
        qa: 'ios-subscribe'
      },
      card: {
        strong: '国内卡/外币卡网页直付',
        text: '风控严格，一旦被封难以追回当月订阅费。',
        linkText: '为什么推荐 iOS 订阅 →',
        qa: 'ios-subscribe'
      }
    },
    multi: {
      pool: {
        strong: '同机轮换多个账号：',
        text: '本地残留与设备指纹交叉关联，一号出事容易连带波及其他号。',
        linkText: '换号前怎么彻底清场 →',
        qa: 'cleanup'
      }
    },
    email: {
      fresh: {
        strong: '新注册空白邮箱 / 接码注册号',
        text: '初始信任权重低，更容易在早期弹出身份验证。',
        linkText: '账号权重准备指南 →',
        qa: 'open-account'
      }
    },
    client: {
      mixed: {
        strong: '网页版 + Claude Code 混用',
        text: '时，务必确保终端代理与浏览器走同一条洁净出口。',
        linkText: '终端代理一致性配置 →',
        qa: 'claude-code'
      }
    }
  }
};
