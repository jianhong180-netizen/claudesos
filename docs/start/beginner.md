# Claude 小白一步步照抄版

不想研究复杂的风控原理？直接按下面 7 步逐项打勾（进度会自动保存在你本机浏览器里）。全部打满再注册和付款，实测封号率不到 1%。

> **在线交互版（含 3 秒浏览器自动体检与一键复制）：** [https://claudesos.com/beginner/](https://claudesos.com/beginner/)  
> **栏目：** 快速开始 · **最后核对：** 2026-12-11 · **统计边界与依据：** [sources.md](../data/sources.md)

---

## 一、先看全貌：稳用 Claude 必须准备的 3 样东西（顺序不能反）

第一次用 Claude、不想花几周试错的，严格按这一页从上往下执行。下面每一步都只讲三件事：**做什么、算对的标准、卡住了看哪里**。

- **第 1 样**：**一个固定且干净的美国网络出口**（推荐「优质中转 + 固定住宅家宽」，不能用共享机场裸奔或机房 VPS 直出）。
- **第 2 样**：**一个在干净出口下开出的高权重 Claude 账号**（老 Gmail + 无手机验证弹窗即为初始免 K 号）。
- **第 3 样**：**一份可退款兜底的 iPhone 美区订阅**（优先美区 PayPal 绑美区 Apple ID，其次正规美区礼品卡）。

> **注意顺序别搞反：**千万不要先买完会员或者在脏环境里注册完账号，回头再去买好 IP。账号底子是在注册那一刻定下来的；如果之前这台电脑登过被封号，**下面的第 0 步必须先做**。

## 第 0 步：曾被封过号的电脑，先把环境彻底清一遍

- **做什么**：退出 Claude 桌面端与 CLI，备份后删除本地 `~/.claude`、桌面端缓存、系统凭据，以及浏览器里 `claude.ai` / `anthropic.com` 的全部站点数据。
- **算对的标准**：打开新浏览器窗口访问 `claude.ai` 处于完全未登录状态，终端里不再残留旧号 OAuth 令牌与冲突的 `ANTHROPIC_*` 变量。
- **卡住了看哪里**：懒得手动敲命令，直接把下面这段提示词复制发给你电脑上的 AI 助手，它会先列出目录大小并等你确认后再清理，完整命令见 [清理本地残留指南](../recovery/cleanup.md)。

**发给本地 AI 助手的一键安全清场提示词**

```text
请帮我清理本机上旧版 Claude 与 Claude Code 的本地账号残留，准备切换全新账号：
1. 先把 ~/.claude/CLAUDE.md、skills 和 mcp 配置备份到桌面 claude-backup 文件夹（跳过凭证文件）；
2. 提醒我彻底退出 Claude Desktop 桌面端和所有运行中的 claude 终端进程；
3. 列出 ~/.claude、~/.claude.json、Desktop 数据目录（macOS ~/Library/Application Support/Claude；Windows %APPDATA%\Claude 与 %LOCALAPPDATA%\AnthropicClaude）的具体大小，经我明确确认后再删除；
4. 检查并列出当前系统环境变量中的 ANTHROPIC_API_KEY / ANTHROPIC_AUTH_TOKEN / ANTHROPIC_BASE_URL（不要打印密钥值）；
5. 最后提醒我去浏览器站点设置里手动清除 claude.ai、claude.com、anthropic.com 的 Cookie，以及系统钥匙串/凭据管理器里的旧记录。
```

## 第 1 步：配好「优质中转 + 固定住宅家宽」双层网络

- **做什么**：用一条晚高峰不炸的中转线路（首选 [DMIT ↗](https://www.dmit.io/aff.php?aff=31820)，缺货选 [搬瓦工 ↗](https://bwh81.net/aff.php?aff=86537)），在代理软件里通过链式代理落地到一个固定美国住宅家宽（开号阶段务必用 [NodeMach ↗](https://www.nodemach.com/welcome?vcd=2e10a430)；[CliProxy ↗](https://share.cliproxy.com/share/hnjxim7ot) 仅作预算有限且日常跑 Pro 时再选。以上含推广返佣）。
- **算对的标准**：关闭负载均衡与自动测速切节点，整台电脑只认这一个美国出口 IP，延迟稳定不频繁掉线。
- **卡住了看哪里**：不知道中转和家宽怎么在 Clash Verge / Mihomo 里串起来、或不确定手里的 IP 是不是真家宽，看 [家宽选型与链式代理教程](../env/ip.md) 与 [9 大 IP 检测工具天梯榜](../env/ip-check.md)。

## 第 2 步：电脑上两项绝不能省的防漏设置

- **做什么**：① 在代理客户端里**开启 Tun 模式**（虚拟网卡全局接管）；② 在电脑网卡属性与代理内核配置里**关闭 IPv6**（Windows 取消勾选 TCP/IPv6；macOS 改为仅本地链路）。
- **算对的标准**：终端运行 `curl -4 https://ipinfo.io/json` 返回美国住宅家宽城市与运营商，运行 `curl -6 https://api64.ipify.org` 无任何公网 IPv6 地址返回。
- **卡住了看哪里**：为什么只开系统代理会导致网页正常但终端报错？直接看 [Tun 必开、IPv6 必关底层拆解](../env/tun-ipv6.md)。

## 第 3 步：动手开号前，花 2 分钟交叉验收

- **做什么**：用原生 Chrome / Edge / Safari（**绝对不要用指纹浏览器**）依次打开 `ippure.com` + `trustip.org` 排套壳机房 → `scamalytics.com` + `ipqualityscore.com` 查欺诈分 → `browserleaks.com` 核对 DNS 与 WebRTC 没有泄露本地真实 IP；再用首页 [30 秒风控诊断台](https://claudesos.com/#console) 打一次分确认低于 25。
- **算对的标准**：浏览器出口 IP、国家、DNS、WebRTC 与终端查到的美国住宅出口完全一致，无国内 DNS 或本地内网之外的真实 IP 暴露。
- **卡住了看哪里**：发现 Ping0 全绿但 IPQS / TrustIP 标红，先换节点再动手，详情看 [IP 检测工具评测](../env/ip-check.md) 与 [为什么指纹浏览器走不通](../faq/fingerprint-browser.md)。

## 第 4 步：开出高权重白号 + iPhone 美区 Apple ID 内购订阅

- **做什么**：用长期正常使用的老 Gmail 在上述干净出口下注册 Claude（**一旦第一步就弹手机号验证直接放弃该号，千万别买接码硬过**）；拿到不弹手机、不弹 KYC 的高权重白号后，在已连同款美国住宅家宽的 iPhone 上登录美区 App Store 账号下载 Claude App，优先绑 **美区 PayPal**（备选官方 Apple Store App + Apple Pay 买的美区礼品卡）完成内购订阅。
- **算对的标准**：注册全程零 SMS 弹窗、零 Persona KYC 弹窗；App Store 内购扣款成功后网页端立刻显示 Pro / Max 身份，且不需要任何“先养号两周”动作。
- **卡住了看哪里**：遇苹果提示「无法完成购买 / 等 72 小时」看 [72h 拦截客服解除教程](../faq/apple-72h.md)；注册弹 KYC 看 [5 根风控天线详解](../account/kyc-and-phone.md)；iPhone 订阅明细看 [美区内购保姆流程](../account/ios-subscribe.md)。

## 第 5 步：回到电脑登录，接通网页与 Claude Code

- **做什么**：在确认过 Tun + 关 IPv6 的原版浏览器登录 `claude.ai`；要用 Claude Code 时先检查本机未设置旧的 `ANTHROPIC_API_KEY` / `ANTHROPIC_BASE_URL`，运行 `claude` 后输入 `/status` 核对认证方式。
- **算对的标准**：网页端与 Claude Code 的流量 100% 走同一美国住宅出口，`/status` 明确显示你的 Pro / Max 官方订阅账号，未误走第三方网关。
- **卡住了看哪里**：如果网页正常但终端报 403、地区不支持或无限 `/login`，照着 [Claude Code 报错与代理隔离手册](claude-code.md) 一分钟排查。

## 第 6 步：新号开通后头 48 小时注意事项

1. **稳住同一出口，绝对不要乱切节点：**新号刚落地前两天最敏感，哪怕短暂切换州属/国家或从家宽切回机场，都极易直接触发 Persona 二次核验。
2. **先正常轻度对话，别急着领测试额度：**2026 年实测刚注册完就高频批量跑脚本，或领取来路不明/官方赠送测试额度后，触发 KYC 的概率明显升高。
3. **单端先跑通再接 Claude Code：**先在浏览器稳用一段再登录 Claude Code，避免同一天内在多台设备、多个网络间来回登录。

## 小白最常问的 4 个问题

### 1. 一定要买服务器和住宅家宽吗？

如果只是偶尔问几个问题、对封号无所谓，或者只是临时试用中转 API，不一定非要搭整套；但只要你想拿官方 Pro / Max 当日常主力、或者不想写项目到一半突然账号消失导致代码会话丢失，固定纯净美区家宽是目前唯一能让封号率压下来的底座。

### 2. 能不能直接图便宜用中转站或三方套壳客户端？

中转 API 只适合临时应急：重度写代码按 Token 计费其实并不比官方包月便宜，且有高峰期掺假降智、上下文截断以及源码明文过第三方服务器的风险。详见 [套餐与中转选型对比](plans.md)。

### 3. 没有 iPhone 能稳定订阅吗？

能，网页端可以直接走 Stripe 付款，但 Stripe 审核（卡段 BIN、发卡行国家与 IP 一致性、3DS 验证）比 Apple App Store 严格得多，一旦被误封订阅费极难追回；如果有条件借一台或备一台旧 iPhone 专门跑美区 Apple ID 内购，容错率高出一截，详见 [网页绑卡与 Apple 内购风险对比](../account/kyc-and-phone.md)。

### 4. 照着全部做完，就保证 100% 不会被封吗？

**没有任何个人或服务商能拍胸脯保证 100% 不封。** 本页面提到的「实测封号率不到 1%」源自社区与合作环境统计样本（非 Anthropic 官方数据）。根据 [Anthropic 官方支持地区说明 ↗](https://www.anthropic.com/legal/supported-regions) 与 [服务条款 ↗](https://www.anthropic.com/legal/consumer-terms)，非支持地区跨区使用与外区支付存在合规及余额风险。我们能做到的是把可控环境做到最稳，并用 iPhone 美区内购保留官方退款退路（见 [Apple 退款流程](../recovery/apple-refund.md)）。

## 7 步登录前交互式环境自检清单（可本机保存进度）

- [ ] **01. 曾被封号的设备先彻底清场**清理浏览器 Cookie/存储、Claude 桌面端缓存与 `~/.claude`，见 [一键清理命令与 AI 提示词](../recovery/cleanup.md)。
- [ ] **02. 准备好「中转 + 固定住宅家宽」双层出口**首选 [DMIT ↗](https://www.dmit.io/aff.php?aff=31820) 或 [搬瓦工 ↗](https://bwh81.net/aff.php?aff=86537) 做中转，后面套 [NodeMach 住宅家宽 ↗](https://www.nodemach.com/welcome?vcd=2e10a430)（注意：开号阶段不要用 CliProxy，[CliProxy ↗](https://share.cliproxy.com/share/hnjxim7ot) 仅作日常预算紧张备选；以上链接含推广返佣）。
- [ ] **03. 代理软件开启全局 Tun 模式**确保浏览器、桌面端、Claude Code 终端 100% 走同一条家宽出口，不走直连。
- [ ] **04. 系统与代理内核均已关闭 IPv6**防止国内宽带公网 IPv6 绕过代理直连出海触发异地风控，详见 [Tun 与 IPv6 指南](../env/tun-ipv6.md)。
- [ ] **05. 准备长期正常使用的老 Google 账号**避免使用刚注册的空白号或临时接码邮箱，老号配合纯家宽极易开出初始免 K 号。
- [ ] **06. 注册过程无手机号验证与 KYC 弹窗**若注册时就弹手机号验证，说明环境不干净——直接放弃该号换环境重来，不要强行接码。
- [ ] **07. 使用 iPhone 美区 Apple ID 内购订阅**首选绑美区 PayPal（被封可找 [Apple 退款](../recovery/apple-refund.md)原路退回），其次用 [Apple Store App + Apple Pay](../account/gift-card.md) 买正规礼品卡。

---

📎 **在线原文与工具：** [https://claudesos.com/beginner/](https://claudesos.com/beginner/) · **免登录 MCP：** `https://claudesos.com/api/mcp` · [返回文档总目录](../../README.md)
