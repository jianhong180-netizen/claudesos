# 家宽 IP 怎么验真假？9 大美国 IP 检测工具天梯榜

很多人买完号称“原生住宅”的 IP，拿 Ping0 一测全绿就直接开 Claude，结果照样弹手机验证或 KYC。原因很简单：部分检测站容易被套壳机房刷出高分。下面按实战可靠度，把 9 个主流美国 IP 检测工具分成 4 个梯队。

> **在线交互版（含 3 秒浏览器自动体检与一键复制）：** [https://claudesos.com/ip-check/](https://claudesos.com/ip-check/)  
> **栏目：** 网络与环境 · **最后核对：** 2026-12-11 · **统计边界与依据：** [sources.md](../data/sources.md)

---

## 推荐：3 步黄金交叉验 IP 流程

1. **免费初筛套壳与代理标记：**先用 **IPPure** + **TrustIP** 看是否被识别为机房套壳或 VPN 代理。
2. **权威核查欺诈分与光纤住宅属性：**再用 **Scamalytics** + **IPQS** 确认低欺诈分、无爬虫黑历史。
3. **查底层泄漏：**最后打开 **BrowserLeaks** 确认 WebRTC、DNS 与 IPv6 无本地真实 IP 泄漏（详见 [Tun 与 IPv6 指南](tun-ipv6.md)）。

**关键认知：检测分数接近 ≠ 实际抗风控表现一样。** 实测中不同家宽或平价代理在检测站上同为 99 分或 100 分，在注册与付款阶段的 KYC 触发率依然可能差距明显。分数只是初筛门槛，最终要看真实原生 ISP 归属（如 AT&T 等）、是否独享及开号阶段尽量避免使用平价备选池（见 [家宽选型对比](ip.md)）。

## T0 · 权威必测（夯）

### IPQS ([ipqualityscore.com ↗](https://www.ipqualityscore.com/))

美国风控行业最具权威性的检测平台。能精准识别伪装住宅与套壳机房，区分真实在线光纤住宅 IP，并查看历史爬虫与滥用记录。

### Scamalytics ([scamalytics.com ↗](https://scamalytics.com/))

专攻欺诈风险分（Fraud Score）与匿名 VPN 识别，对判断出口 IP 的整体风控质量非常精准直观。

## T1 · 免费强推 & 底层侦查（顶级 / 人上人）

### IPPure ([ippure.com ↗](https://ippure.com/))

目前免费端极少未被商业化污染的严谨检测站，日常筛选家宽纯净度非常可靠；过超敏感风控业务可再叠加 IPQS 复核。

### TrustIP ([trustip.org ↗](https://trustip.org/))

免费查套壳与 VPN 标记能力极强，几乎能抗衡 IPQS，绝大多数伪装家宽在这里无所遁形（缺点是不提供直接评分，需要结合字段看）。

### BrowserLeaks ([browserleaks.com ↗](https://browserleaks.com/))

查浏览器与网络底层原始状态的终极工具（IPv4/IPv6、WebRTC、DNS、Canvas 指纹）。需要一定网络基础来读懂结果，但只要过得了它，泄漏隐患基本清零。

## T2 · 辅助参考（看个大概）

### Net.Coffee ([ip.net.coffee ↗](https://ip.net.coffee/))

市面上常见的 Claude 出口检测页，适合快速瞄一眼地区和基础状态，但较难分辨深层套壳机房。

### WHOER ([whoer.com ↗](https://whoer.com/))

早期查主机名和欺诈值很准，如今关键属性展示大幅缩水，偶尔还会把真实正常 IP 判成高欺诈，仅作辅助参考。

## T3 · 慎作唯一标准（易被包装）

### IPinfo ([ipinfo.io ↗](https://ipinfo.io/))

查基础地理和 ASN 方便，但因商业合作较多，部分套壳和机房 IP 也能包装出好看属性，不能单凭它断定纯净度。

### Ping0 ([ping0.cc ↗](https://ping0.cc/))

晒图最常见，但商业化痕迹重，不少机房 IP 在上面也能显示为“原生住宅全绿”，切忌只看 Ping0 就给主力 Claude 放号。

> **测完发现现在的 IP 满屏高危？** 建议直接切换为实测过关的「[DMIT ↗](https://www.dmit.io/aff.php?aff=31820) / [搬瓦工 ↗](https://bwh81.net/aff.php?aff=86537) 中转 + [NodeMach 住宅家宽 ↗](https://www.nodemach.com/welcome?vcd=2e10a430)」组合（预算紧可选 [CliProxy ↗](https://share.cliproxy.com/share/hnjxim7ot)）。

---

📎 **在线原文与工具：** [https://claudesos.com/ip-check/](https://claudesos.com/ip-check/) · **免登录 MCP：** `https://claudesos.com/api/mcp` · [返回文档总目录](../../README.md)
