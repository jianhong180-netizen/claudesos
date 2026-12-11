# Claude 风控变化与更新日志

持续追踪 X、Reddit（r/ClaudeAI）、GitHub（claude-code）与一线实测环境中的风控收紧、报错变动和渠道状态。

> **在线交互版（含 3 秒浏览器自动体检与一键复制）：** [https://claudesos.com/changes/](https://claudesos.com/changes/)  
> **栏目：** 数据与依据 · **最后核对：** 2026-12-11 · **统计边界与依据：** [sources.md](sources.md)

---

### [2026-12-11] 工具与透明升级 · 新增「网页 3 秒自动环境体检」、依据边界页（/sources/）与正反案例复盘（/cases/）

首页控制台现已接入 `/api/env-check`（Cloudflare 边缘 ASN 归属、IPv6 协议直连检测）与浏览器端 WebRTC STUN、时区对比及 `navigator.webdriver`/WebGL 检测，并支持一键复制脱敏报告；同步上线 [一手依据与统计边界页](sources.md) 及 [5 类正反案例复盘页](cases.md)。

### [2026-12-11] 档位与权益同步 · 同步官方 Pro / Max（$100）/ Ultra（$200）最新拆档与权益说明

明确官方已将原 Max 5x / Max 20x 正式拆分为 **Max（$100/月，5x 额度 + $100 API 额度）** 与 **Ultra（$200/月，10x 周额度 + 已验证号取消 5 小时窗口限制 + $200 API 额度）**，全站套餐对比、内购指南与 MCP/Skill 同步更新。详见 [Pro / Max / Ultra 选型指南](../start/plans.md)。

### [2026-12-11] 全站扩写 · 12 大核心专题全面补全工程实操与排障细则

补齐 Clash/Mihomo 链式代理 YAML 片段、5 大免税州邮编表、72 小时内购英文客服解锁模板、Stripe Radar（3DS 冲突 / `card_velocity_exceeded` 最多试 2 次）止损、`localhost` OAuth 绕过白名单、`CLAUDE.md` 省流模板及双栈防漏验证命令。

### [2026-12-11] 新排查 · Claude Code 403 / 无限 /login 多数并非真封号

社区高频踩坑定位为 3 类原因：① 环境变量残留旧 `ANTHROPIC_API_KEY` 覆盖订阅登录（用 `/status` 可查）；② `--resume` 恢复旧会话加载了过期 OAuth 令牌；③ Cloudflare 平台级波动（先看 `status.claude.com`）。详见 [报错速查手册](../start/claude-code.md)。

### [2026-12-11] 风控提醒 · Persona KYC 认证后“秒封”反馈增加，受限号可先导出数据

Reddit 与 X 大量反馈提交非支持地区证件过 Persona 后数分钟内停号。账号受限后通常仍可访问 `claude.ai/restricted` 导出历史对话记录，再使用 [定制申诉生成器](../recovery/appeal.md) 提交复核。

### [2026-12-10] 实测有效 · 纯家宽 + 老号两步法开出初始免 K 号，无需养号直订 Max / Ultra

使用 [NodeMach 住宅家宽 ↗](https://www.nodemach.com/welcome?vcd=2e10a430) 配合长期正常使用的老 Google 号，注册不弹手机与 Persona 即可直接走 iPhone 内购升级。详见 [小白照抄版](../start/beginner.md)。

### [2026-12-10] 误区辟谣 · 指纹浏览器注册 Claude 反而更容易触发风控

实测表明指纹浏览器的伪造特征在现代风控引擎下比真实电脑更明显，建议直接使用干净原生浏览器 Profile + 住宅家宽。详见 [KYC 与风控对策](../account/kyc-and-phone.md)。

### [2026-12-08] 渠道可用 · Apple Store App + Apple Pay 买美区礼品卡成功率最高

在第三方礼品卡集中断货期间，官方 Apple Store App 小额购买仍是备选方案；有条件仍优先美区 PayPal 绑内购。详见 [美区礼品卡指南](../account/gift-card.md)。

### [2026-12-04] 断货预警 · Pockyt Shop、SEAGM、币安等第三方美区礼品卡集中断货

切勿转向闲鱼/淘宝低于汇率的低价黑卡，极易连带封停整个美区 Apple ID。

---

📎 **在线原文与工具：** [https://claudesos.com/changes/](https://claudesos.com/changes/) · **免登录 MCP：** `https://claudesos.com/api/mcp` · [返回文档总目录](../../README.md)
