# Claude 住宅家宽 IP 选型与中转配置（NodeMach / CliProxy / DMIT / 搬瓦工）

机房 IDC IP 与真实住宅家宽 IP 在 Anthropic 风控体系里的权重完全不在一个量级。把「优质中转」和「纯净家宽」拆开配合，才是长期稳用的核心。

> **在线交互版（含 3 秒浏览器自动体检与一键复制）：** [https://claudesos.com/ip/](https://claudesos.com/ip/)  
> **栏目：** 网络与环境 · **最后核对：** 2026-12-10 · **统计边界与依据：** [sources.md](../data/sources.md)

---

## 一、为什么必须用「中转 + 家宽」双层架构？

国内直连海外住宅家宽往往绕路严重、延迟高且频繁丢包；但反过来直接用普通机房 VPS（Datacenter ASN）作为最终出口访问 Anthropic，又极易在注册或刚订阅阶段触发手机验证与 Persona KYC。更稳妥的工程方案是拆成两层：**本地客户端 → 优质中转 VPS（仅加速）→ 固定住宅家宽（统一落地出口）→ Anthropic**。

这套方案的本质是把「传输速度」和「出口信誉」解耦：中转节点只负责把流量稳定、低丢包地送出国门，真正与 Claude 服务器握手、承担身份判断的永远是后端固定的纯净住宅 IP。

**口径与边界说明：**以下结论基于社区及合作伙伴多账号实战汇总整理，并非 Anthropic 官方承诺。住宅家宽能显著降低网络层触发风控的概率，但不能替代合规支付或豁免其他维度（如黑卡支付、违规内容）导致的封号。

## 二、3 档代理出口真实对比（别再只看检测分）

| 出口类型 | ASN 归属特征 | 开号阶段表现 | 日常使用表现 | 典型踩坑点 |
| --- | --- | --- | --- | --- |
| **共享机场 / 机房 VPS** | Hosting / DataCenter / CDN | 极易弹手机号验证或直接 KYC | 多人同 IP 并发易连坐 429 / 403 | IP 已进入风控库，开出半废号还以为账号本身有问题 |
| **高性价比备选家宽** 如 CliProxy | 住宅 / 家宽标签 | 仍有一定概率弹 KYC（**开号勿用**） | 预算有限且轻量用 Pro 可尝试 | 与主力家宽检测评分可能都显示 99–100，但实际开号风控率高一截 |
| **独享纯净住宅家宽** 如 NodeMach | 真实海外居民 ISP（如 AT&T / Comcast / Frontier 等） | 实测极少弹 KYC，**开号首选** | 适合 Pro / Max 主力长期固定使用 | 若自己乱开负载均衡或忘记关 IPv6，再好的家宽照样会因 IP 飘移失效 |

## 三、4 家实测服务商定位与直达（含推广返佣）

透明说明：以下服务商链接均含推广返佣（AFF），推荐排序仅基于实际稳定性与风控反馈，不接受无实测付费上榜。

- **主力住宅家宽出口（开号 + 主力首选）：**[NodeMach 住宅家宽 ↗](https://www.nodemach.com/welcome?vcd=2e10a430) — 实测开号阶段极少弹 KYC，推荐直接固定一条美国住宅出口作为主力，不再频繁更换。
- **高性价比备选家宽（仅日常 Pro 备用）：**[CliProxy 家宽 ↗](https://share.cliproxy.com/share/hnjxim7ot) — 价格更低，适合预算有限且只用 Pro 档位日常问答的用户。**明确边界：开号第一步请勿使用 CliProxy**，先用更稳的节点开出免 K 号并完成首月订阅。
- **前置中转加速首选：**[DMIT ↗](https://www.dmit.io/aff.php?aff=31820) — 专职做前置中转，不要直接用它作落地访问 Claude；美西 CN2 GIA / 优化线路晚高峰丢包极低。
- **前置中转加速备用：**[搬瓦工（BandwagonHost）↗](https://bwh81.net/aff.php?aff=86537) — 当 DMIT 对应套餐缺货时，首选搬瓦工 CN2 GIA 线路顶替，重要工作流建议两家中转留一条备用。

## 四、Clash Verge / Mihomo 链式代理配置实操

很多新手买了中转和家宽却不会串起来用，在代理配置文件中把中转作为前置（`dialer-proxy`），就能让本地流量安全穿过中转后再从家宽落地。核心配置结构如下（替换节点名为你自己的配置）：

**Clash / Mihomo 链式代理参考片段**

```yaml
proxies:
  - name: "前置中转-DMIT"
    type: vless # 按实际协议填写
    server: YOUR_TRANSIT_SERVER
    port: 443
    # ...你的中转节点参数

  - name: "落地家宽-NodeMach"
    type: socks5 # 或 http / trojan 按服务商提供协议填写
    server: YOUR_RESIDENTIAL_IP
    port: 1080
    username: "YOUR_USER"
    password: "YOUR_PASSWORD"
    dialer-proxy: "前置中转-DMIT" # 关键：强制所有家宽流量先走 DMIT 中转

proxy-groups:
  - name: "Claude-固定出口"
    type: select # 务必用 select 手动固定，不要用 url-test 自动切节点
    proxies:
      - "落地家宽-NodeMach"
```

## 五、买来家宽后的 4 步验收清单

- 第 1 步 · 查 ASN 用 [IPPure / TrustIP](ip-check.md) 核对目标 IP 的归属组织。**合格标准：**显示为住宅 ISP（Residential / ISP），而非 Hosting、DataCenter、CDN 或 Cloud。
- 第 2 步 · 查欺诈分 用 Scamalytics 和 IPQS 查历史滥用记录。**合格标准：**低风险绿标且无近期高频代理标记（记住高分只是门槛，不等于 0 风险）。
- 第 3 步 · 查防漏 在 [开启 Tun 且关闭系统 IPv6](tun-ipv6.md) 后打开 BrowserLeaks 查 WebRTC 与 DNS。**合格标准：**页面全程不出现本地真实公网 IP 或国内运营商 DNS。
- 第 4 步 · 核对终端 在终端运行 `curl -4 https://ipinfo.io/json` 与 `curl -6 -m 5 https://ipinfo.io/json`。**合格标准：**IPv4 返回的 IP、国家与浏览器查到的一致；IPv6 超时报错（说明裸连已被彻底堵死）。

## 六、3 个最常见的 IP 踩坑误区

1. **迷信检测跑分（99 分与 100 分未必同命）：**实测显示 CliProxy 与 NodeMach 在公开 IP 检测工具里都可以拿到 99–100 分，但同一批号开下去，后者明显比前者更少弹 KYC。公开检测网站只能查第三方黑名单库，测不出目标平台自身的风控权重。
2. **代理群组开「自动选最快节点 / 负载均衡」：**短时间内请求在洛杉矶、圣何塞、东京之间来回跳变，是最容易把正常账号送进风控队列的操作。固定一条、长期不换，比「每条都快几毫秒」重要得多。
3. **只开浏览器插件代理，不开 Tun：**网页能聊不代表 Claude Code 终端也走家宽。命令行不认浏览器代理开关，直接用本地宽带或 IPv6 发请求，往往一运行就收 `403 Region Not Supported`。

---

📎 **在线原文与工具：** [https://claudesos.com/ip/](https://claudesos.com/ip/) · **免登录 MCP：** `https://claudesos.com/api/mcp` · [返回文档总目录](../../README.md)
