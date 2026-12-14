window.CLAUDESOS_DATA = {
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
      url: '/beginner/'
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
      url: '/start/'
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
      url: '/claude-code-errors/'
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
      url: '/beginner/'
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
      url: '/kyc/'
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
      url: '/ios-subscribe/'
    },
    'gift-card': {
      cat: '开号与订阅',
      title: '美区礼品卡怎么买',
      lead: '近期社区反馈成功率最高的是 Apple Store App + Apple Pay。',
      paragraphs: [
        '12 月 4 日起支付宝 Pockyt Shop、SEAGM、币安等第三方渠道集中断货。目前最稳妥的做法是在 Apple Store 官方 App 中通过 Apple Pay 购买，建议先小额试水。',
        '严禁在闲鱼、淘宝或低价代充处购买低于汇率的礼品卡，极易混入黑卡，轻则订阅失败，重则整个美区 Apple ID 被永久停用。'
      ],
      url: '/gift-card/'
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
      url: '/ip/'
    },
    'tun-ipv6': {
      cat: '环境与防封',
      title: 'Tun 必开、IPv6 必关',
      lead: '堵死终端直连和本地 IPv6 裸奔这两大头号泄漏源。',
      paragraphs: [
        '普通系统代理只接管浏览器流量，Claude Code 终端、桌面端 Electron 子进程和部分后台心跳包会绕过代理直接暴露真实 IP。开启 Tun 模式可以接管整机三层流量。',
        '许多家宽代理或中转线路未完整接管 IPv6，若本地宽带分配了公网 IPv6 地址，请求会直接走本地 IPv6 出海，瞬间触发异地风控。因此系统与代理内核必须关闭 IPv6。'
      ],
      url: '/tun-ipv6/'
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
      url: '/tun-ipv6/'
    },
    'providers': {
      cat: '环境与防封',
      title: '环境服务商名录',
      lead: '整理社区长期实测验证过的中转机房与家宽服务商。',
      paragraphs: [
        '中转线路：DMIT（首选）、搬瓦工 BandwagonHost（备用）。',
        '住宅家宽出口：NodeMach（低 KYC 率主力推荐）、Cliproxy（预算敏感备选）。'
      ],
      url: '/ip/'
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
      url: '/appeal/'
    },
    'appeal': {
      cat: '封号自救',
      title: '官方申诉与英文模板',
      lead: '简洁礼貌说明正常开发/学习用途，避免编造复杂借口。',
      paragraphs: [
        '如果账号没有明显违规内容，可以通过 Anthropic 官方申诉表单提交一次复核请求。下方提供可直接修改的参考模板：'
      ],
      code: 'Subject: Appeal for Disabled Claude Account\n\nHi Anthropic Trust & Safety Team,\n\nMy Claude account ([your-email@example.com]) was recently disabled. I use Claude strictly for legitimate software development and personal research, and I believe this flag may have been triggered in error.\n\nCould you please review my account status? I am happy to provide any additional information if needed.\n\nThank you for your time and help.',
      url: '/appeal/'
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
      url: '/apple-refund/'
    },
    'cleanup': {
      cat: '封号自救',
      title: '换号前清理本地残留',
      lead: '不清理直接登新号，极易把新号连带标记。',
      paragraphs: [
        '更换新号前，需清理浏览器 Cookie / LocalStorage / IndexedDB、Claude 桌面端缓存目录、Claude Code 本地配置以及系统钥匙串凭据。'
      ],
      code: '# macOS / Linux 清理 Claude Code 与桌面端残留示例\nrm -rf ~/.claude ~/.claude.json\nrm -rf ~/Library/Application\\ Support/Claude\nrm -rf ~/Library/Caches/com.anthropic.claudefordesktop',
      url: '/cleanup/'
    },
    'research': {
      cat: '数据与案例',
      title: '数据与案例总览',
      lead: '基于 2024–2026 历次封号潮复盘与公开正反案例轨迹整理。',
      paragraphs: [
        '站内所有结论均来自合作伙伴与社区真实交付记录，而非道听途说。按月持续复核各渠道可用性与风控松紧变化。'
      ],
      url: '/ban-waves/'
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
      url: '/ban-waves/'
    },
    'appeal-cases': {
      cat: '数据与案例',
      title: '18 条真实申诉案例',
      lead: '整理社区 18 例真实申诉结果与耗时统计。',
      paragraphs: [
        '干净环境下的误判账号有一定概率在 3–7 个工作日内解封；涉及高危机场 IP、黑卡或批量号池关联的账号申诉通过率极低，建议直接止损退款并换环境重开。'
      ],
      url: '/appeal/'
    },
    'cases': {
      cat: '数据与案例',
      title: '5 类典型正反案例模式复盘',
      lead: '分清假 403、干净家宽误封、机房连坐、头 48h 乱切与黑卡拒付的真实走向。',
      paragraphs: [
        '对比了机场出口、机房 VPS、Cliproxy 家宽与 NodeMach 家宽 4 组长期实测数据，验证了「DMIT/搬瓦工中转 + NodeMach 固定家宽 + 关 IPv6 + 开 Tun + iOS 内购」组合的稳定性。'
      ],
      url: '/ban-waves/'
    },
    'sources': {
      cat: '数据与案例',
      title: '结论来源与合作伙伴',
      lead: '所有建议均标注最近核对日期，透明可复核。',
      paragraphs: [
        'ClaudeSOS 为独立第三方知识站，与 Anthropic 无隶属或合作关系。所有实测状态均由站长团队与合作伙伴一线环境定期核对更新。'
      ],
      url: '/changes/'
    },
    'mcp': {
      cat: '开发者接入',
      title: '让 Claude Code / Codex / Cursor 直接查 ClaudeSOS',
      lead: '通过 MCP 或文档索引，在编辑器里直接检索最新防封指南与报错排查。',
      paragraphs: [
        '你可以将 ClaudeSOS 的文档源接入 MCP 工具或 AI 编程助手的自定义知识库，在遇到 Claude Code 报错或配置代理时直接让助手检索最新实测结论。'
      ],
      url: '/mcp/'
    },
    'faq-01': {
      cat: '热门问题',
      title: '注册时弹出手机号验证，这个号还能用吗',
      lead: '结论先行：注册第一步就弹手机号验证，说明当前环境已经进了风控灰名单，建议直接放弃这个号、整套换干净环境重开。',
      sections: [
        {
          h: '一、为什么弹手机号验证代表“底子已经坏了”？',
          body: [
            '现代反欺诈系统（Anthropic + Cloudflare + 支付风控）在注册阶段会给每一次请求打综合风险分，维度包括出口 ASN 纯净度、IPv6/WebRTC 是否泄漏、邮箱注册年限与信誉、浏览器底层指纹一致性。',
            '高权重老 Gmail + 纯净住宅家宽 + 零泄漏环境下，新号往往直接跳过手机号验证或顺利进入对话界面；一旦在注册门槛就触发强制 SMS 验证，本质上是风控系统已经把这次注册标为「高疑团 / 批量注册特征」。'
          ]
        },
        {
          h: '二、花钱接码过验证，后面会发生什么？',
          body: [
            '很多人图省事去买一次性接码把短信过了，表面上进去了，但账号底层的风险标签并不会消除。往往在首次绑卡、订阅 Pro/Max，或者高频跑 Claude Code 后的 24–72 小时内，直接触发 Persona 身份核验（KYC）或永久封号。',
            '更糟的是，廉价接码平台的虚拟号段（VoIP / 回收池）本身就在各大平台黑名单里，不仅救不了号，还会把你刚充进去的订阅费一起套牢。'
          ]
        },
        {
          h: '三、正确止损做法',
          body: [
            '立刻弃号，不要往里充一分钱；先按 3 步交叉验 IP（IPPure + TrustIP → Scamalytics + IPQS → BrowserLeaks），确认开 Tun、关 IPv6、彻底清理旧浏览器 Cookie 后，换干净住宅家宽 + 老 Gmail 重新开号。'
          ]
        }
      ],
      url: '/faq-phone-verify/'
    },
    'faq-02': {
      cat: '热门问题',
      title: '弹了身份验证（KYC）或被限制，先分清是哪种状态',
      lead: '别一看到报错就慌着弃号或重买：先把 Persona 身份核验、临时限流（429）和账号永久停用彻底分清楚。',
      sections: [
        {
          h: '一、三种常见受限状态快速分诊',
          body: [
            '1）临时限流 / 假 403：网页版正常，只有 Claude Code 终端报 403/429 或无限 /login。九成不是封号，先查 status.claude.com 与本地 ANTHROPIC_API_KEY / ANTHROPIC_BASE_URL 环境变量。',
            '2）Persona 身份核验（KYC）：界面明确要求上传证件与自拍。触发原因多为共享机场 IP、机房段直连、或短时间跨区跳变。',
            '3）账号已停用（Account Disabled）：登录直接跳转 claude.ai/restricted 或收到封禁邮件，此时第一时间抢救历史数据并走申诉/退款。'
          ]
        },
        {
          h: '二、弹了 KYC 之后的最优决策',
          body: [
            '如果账号刚开没多久、没有重要历史数据：最稳的做法是直接止损换干净环境重开，不要在脏 IP 下反复提交 KYC 导致设备/身份信息被关联。',
            '如果账号里已经付了 Max/Ultra 且不想放弃：先切到固定纯净美国住宅家宽、确保开 Tun 关 IPv6，静置 24 小时后再尝试；同时做好 Apple 内购退款保底。'
          ]
        }
      ],
      url: '/faq-kyc-triage/'
    },
    'faq-07': {
      cat: '热门问题',
      title: '苹果提示无法完成购买、要等 72 小时怎么办',
      lead: '这是 Apple App Store 针对新美区账号或礼品卡首次大额消费触发的自动风控拦截，千万别反复狂点购买。',
      sections: [
        {
          h: '一、为什么会被苹果拦住“无法完成购买”？',
          body: [
            '新注册的美区 Apple ID 刚充完 $20–$200 礼品卡就立刻买高价订阅，或者兑换时网络出口与账号注册地频繁切换，极易触发 Apple 的防盗刷/防洗钱风控（Your purchase could not be completed）。',
            '如果此时连续点击购买，系统会自动把冷却时间从 24 小时拉长到 72 小时甚至直接锁定账号余额。'
          ]
        },
        {
          h: '二、3 步稳妥解除方案',
          body: [
            '1）立刻停止重试，保持固定美国节点静置 24 小时，期间在 App Store 正常下载一两个免费美区应用养一下设备活跃度。',
            '2）打开 support.apple.com 联系美区英文在线文字客服（或中文客服转美区账单组），如实说明「I redeemed an Apple Gift Card and want to subscribe to Claude in the App Store, but got a purchase error」，客服核实后通常 5–15 分钟内就会手动刷新账号购买权限。',
            '3）以后新号首次充值，建议先用 $5–$10 小额试买或先买 Pro（$20）跑通首月，再升级 Max。'
          ]
        }
      ],
      url: '/faq-apple-72h/'
    },
    'faq-11': {
      cat: '热门问题',
      title: '用美国流量卡注册，开出来的号怎么样',
      lead: '实测结论：美国原生运营商流量卡（如 T-Mobile / AT&T 漫游）属于高质量移动蜂窝 IP 池，开号成功率与初始权重堪比纯住宅家宽。',
      sections: [
        {
          h: '一、为什么美国流量卡开号比机房 IP 稳得多？',
          body: [
            '移动蜂窝网络采用运营商级 CGNAT（多真实用户共享出口），在 IPQS、Scamalytics 和 Cloudflare 评分库里天然具备极低的欺诈分，且几乎不会被误判为数据中心代理或脚本机房。',
            '实测用美国原生流量卡热点 + 干净原生浏览器 + 老 Gmail 开号，极少在注册步弹出手机号验证或 Persona KYC。'
          ]
        },
        {
          h: '二、开完号之后怎么衔接日常使用？',
          body: [
            '漫游流量卡单 GB 成本较高，不适合天天拿来跑 Claude Code 大项目。开号成功并完成首笔 Apple 内购后，日常使用建议平滑过渡到「中转（DMIT/搬瓦工）+ 同州固定美国住宅家宽（NodeMach/CliProxy）」。',
            '注意切换时保持州/城市尽量接近（例如都在加州/洛杉矶），避免刚注册完就跨半个地球瞬移跳区。'
          ]
        }
      ],
      url: '/faq-us-sim/'
    },
    'faq-12': {
      cat: '热门问题',
      title: '多个 Pro 组号池轮换着用，可行吗',
      lead: '结论：技术上可行，但本质是“分摊停机风险”而非“防封”；一旦同机轮换没做好隔离，很容易一号出事、全池连坐。',
      sections: [
        {
          h: '一、同机切多个 Pro 为什么容易连坐？',
          body: [
            'Claude Desktop 与 Claude Code 会在本地目录（~/.claude、~/.claude.json、AppData/Claude 等）持久化设备标识、OAuth 令牌与会话状态。在同一台电脑、同一个浏览器或同一个出口 IP 下频繁 /logout 切号，会在风控侧留下高度重合的设备与行为图谱。',
            '一旦其中某个号因为异常行为或支付问题被封，同环境下的其他 Pro 号极容易在随后几天内被批量扫到。'
          ]
        },
        {
          h: '二、非要多号轮换怎么控风险？',
          body: [
            '1）重度写代码直接上官方 Max（$100/月，5x 额度）或 Ultra（$200/月，原 Max 20x，10x 周额度且验证号取消 5 小时上限，均带等额 API 额度）往往比养 3–5 个 Pro 更省心、连坐风险低得多。',
            '2）如果确实需要多号：不同账号尽量分设备或独立系统用户 + 各自独立固定家宽出口；只要号池里有一个号弹 KYC 或被封，立刻停掉同环境其他号并彻底清场。'
          ]
        }
      ],
      url: '/faq-pro-pool/'
    },
    'faq-13': {
      cat: '热门问题',
      title: '用指纹浏览器注册 Claude，行不行',
      lead: '结论先行：绝对误区！用指纹浏览器注册或养 Claude 不仅不能防封，反而在现代反欺诈引擎面前比真实电脑更显眼。',
      sections: [
        {
          h: '一、改出来的指纹，内部参数经常自己打架',
          body: [
            '真实电脑的硬件、显卡驱动、操作系统版本与字体集合只有有限的合法组合，强行拼凑的伪造指纹极易出现现实中不存在的矛盾组合。',
            '加州大学戴维斯分校（UC Davis）发表于 ACM IMC 的研究（arxiv.org/abs/2406.07647）采集了 20 家流量服务发来的约 50 万次请求，发现改写后的指纹属性之间普遍互相矛盾；仅靠这些矛盾写检测规则，两家反欺诈服务的漏网率就分别降低了 48.11% 和 44.95%。'
          ]
        },
        {
          h: '二、不只看得出“改过”，还能精确认出是哪款工具',
          body: [
            '石溪大学（Stony Brook University）等机构 DIMVA 2020 论文（link.springer.com/chapter/10.1007/978-3-030-52683-2_8）实测了 4 款主流防检测浏览器（包含 Multilogin 旗下的 Mimic），为每一款都提取出了唯一可识别的特征签名。',
            '风控厂商 Castle 在技术博客（castle.io/blog/when-canvas-lies-handling-randomized-fingerprints-in-fraud-detection）同样指出：原版 Chrome 默认不存在 Canvas/WebGL 随机噪声注入；检测到指纹随机化本身就是极强的“被动过手脚”信号。'
          ]
        },
        {
          h: '三、识别指纹浏览器已是风控厂商的现成标准功能',
          body: [
            '头部设备风控厂商 Fingerprint（fingerprint.com/blog/anti-detect-browser-detection/）公开说明其模型可直接识别防检测工具模式（如 AdsPower、Dolphin Anty、Octo Browser、GoLogin 等）；Arkose Labs 等反欺诈产品也把“篡改浏览器指纹”直接列为高危风险项。'
          ]
        },
        {
          h: '四、正确且最稳的做法是什么？',
          body: [
            '彻底放弃指纹浏览器！直接使用你真实系统上的原版 Chrome / Edge / Safari，配合干净的固定住宅家宽 + 开启 Tun 模式 + 关闭系统与代理 IPv6；如果需要彻底换新号，按清场指南清理 Cookie 与本地 ~/.claude 目录即可，真实且一致的普通用户特征才是最好的保护伞。'
          ]
        }
      ],
      url: '/faq-fingerprint/'
    },
    'antigravity-ineligible': {
      cat: '跨工具排查',
      title: 'Antigravity 提示账号不合格（Not Eligible）排查',
      lead: 'Antigravity 校验的是 Google 账号条款归属地、18+ 年龄确认与本地 Reset Onboarding 缓存，不只看节点 IP。',
      paragraphs: [
        '报错 Your current account is not eligible 或 LOCATION_NOT_ELIGIBLE / 403 Permission Denied 时，先去 policies.google.com/terms 确认关联国家，再用 country-association-form 与 payments.google.com 清理旧付款资料。',
        'Workspace 企业/教育号不支持个人版 Antigravity；改完后开启代理 TUN 模式并用命令面板运行 Antigravity: Reset Onboarding 重登。'
      ],
      points: [
        '使用个人 @gmail.com 并完成 myaccount.google.com/age-verification 年龄确认',
        '开代理 TUN 虚拟网卡，系统地区与时区对齐目标国家',
        '命令面板执行 Antigravity: Reset Onboarding 清除旧资格缓存'
      ],
      url: '/antigravity-ineligible/'
    },
    'gemini-region-error': {
      cat: '跨工具排查',
      title: 'Gemini 地区不支持 / Google AI Ultra 家庭组失效',
      lead: 'Ultra/Pro 家庭组成员无权益或报 ineligible，九成卡在子号 18+ 年龄认证、国家不匹配或家庭共享下发延迟。',
      paragraphs: [
        '家庭成员即便填了成年年份，也常被要求走 myaccount.google.com/age-verification 验证才能解锁共享 AI 权益；管理员可去 one.google.com/settings 关掉共享等 5 分钟再重开触发同步。',
        '注意 CLI 与外部开发集成常仅放行管理员主号，共享子号不一定能直接透传开发者权限。'
      ],
      points: [
        '子号补齐 18+ 年龄确认与条款归属地对齐',
        '管理员开关一次「与家人共享 Google One」刷新授权令牌',
        '开发工具/CLI 优先登管理员主号或单独使用 Gemini API Key'
      ],
      url: '/gemini-region-error/'
    },
    'chatgpt-unusual-activity': {
      cat: '跨工具排查',
      title: 'ChatGPT Unusual activity / Unable to verify / 封号排查',
      lead: '区分机房 IP 与插件拦截、验证冷却死循环，以及错过 Stripe 年龄核验停用的激活或申诉路径。',
      paragraphs: [
        '遇到 Unusual activity detected 时停用机房节点与 iCloud Private Relay，切无痕窗口和洁净住宅 IP 测试，避免强广告/脚本拦截器打断 Cloudflare 握手。',
        '卡在 Unable to verify 停手冷却 30-60 分钟并用桌面浏览器配合实体手机号；Account deactivated 先查邮箱区分 Stripe 年龄补交、30 天自删注销或 openai.com/form/appeal/ 官方申诉。'
      ],
      points: [
        '怀疑有人盗用提示立刻改密码 + 注销全设备 + 开 MFA',
        '验证报错勿连点重试，避免刷新冷却计时器',
        '付费 iOS 订阅申诉无果同样可走 Apple 内购退款止损'
      ],
      url: '/chatgpt-unusual-activity/'
    },
    'us-tax-free': {
      cat: '开号与订阅',
      title: '美区 5 大免税州税率测算与账单邮编自检',
      lead: '算清加州/纽约与 OR/DE/NH 每年消费税差额，匹配标准商业城市与 5 位 USPS 邮编并避开 AK 地方税坑。',
      paragraphs: [
        '订 $200/月旗舰档，填纽约等有税州一年会多花超 $200；而在 5 大免税州中，AK 阿拉斯加部分城市仍收地方税，OR、DE、NH 才是真双零首选。',
        '支持 5 位 USPS 邮编前缀格式校验与常见街道/中文误填纠错；提醒切勿用随机假身份去硬过信用卡 AVS 或 KYC。'
      ],
      points: [
        'OR (970–979)、DE (197–199)、NH (030–038) 消费税双零首选',
        'Alaska (AK) 虽然州税 0%，但部分市镇可能加收地方销售税',
        '城市与街道必须标准英文格式，不要带中文或 +86 电话'
      ],
      url: '/us-tax-free/'
    },
    'refund-risk': {
      cat: '封号自救',
      title: 'AI 订阅被封亏损与退款退路计算器',
      lead: '付款前算清虚拟卡、国内卡网页直付、礼品卡与美区 PayPal 内购被封后能追回多少现金。',
      paragraphs: [
        '网页直付或虚拟卡被封后，申诉大概率模板驳回，钱几乎难以拿回；美区 PayPal 绑 iOS 内购则可通过 reportaproblem.apple.com 申请原路退回。',
        '含 Stripe 常见报错（Unable to authenticate、card_velocity_exceeded）同卡最多试 2 次止损纪律。'
      ],
      points: [
        '优先美区 PayPal 绑 iOS 内购，保留资金原路退回通道',
        '网页刷卡遇频控最多试 2 次立刻停手，避免直接引爆 KYC',
        '切勿使用闲鱼低价黑卡代充，触发 Chargeback 会双号连坐'
      ],
      url: '/refund-risk/'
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
