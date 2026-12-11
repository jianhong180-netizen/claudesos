# ClaudeSOS — Claude 防封号与封号急救实战手册

[![Website](https://img.shields.io/badge/Live%20Site-claudesos.com-6366f1?style=flat-square)](https://claudesos.com/)
[![Status](https://img.shields.io/badge/Updated-2026--12--11-22d3ee?style=flat-square)](https://claudesos.com/changes/)
[![MCP](https://img.shields.io/badge/MCP-Free%20%26%20No%20Auth-34d399?style=flat-square)](https://claudesos.com/mcp/)

**在线控制台与完整手册**：👉 **[https://claudesos.com](https://claudesos.com/)**

**ClaudeSOS** 是一套面向 Claude / Claude Code 用户的开源防封与封号急救工具站，汇总一线实测的住宅家宽选型、Tun / IPv6 防泄漏配置、Persona KYC 对策、官方 **Pro / Max / Ultra** 订阅选型、英文申诉模板以及 Apple 内购退款流程。

---

## 核心功能

- **网页 3 秒自动环境体检 + 30 秒风险诊断**：通过 `/api/env-check` 自动读取 Cloudflare 边缘 ASN 归属与协议栈，结合浏览器 WebRTC STUN 公网泄漏探测、时区对比与 `navigator.webdriver`/WebGL 检查，联动风控指数打分并支持一键复制脱敏报告。
- **3 秒只读本机体检 Skill（`skl_claudesos`）**：本地纯只读脚本（[`scripts/diagnose.py`](skills/claudesos/scripts/diagnose.py)），自动核对网络出口 ASN、IPv6 防漏、Tun 虚拟网卡、环境变量走串与旧号残留，输出与网站同口径的参考风控指数。
- **封号 4 步急救台**：区分假 403 / 灰名单 KYC / Disabled → 导出历史对话 → 英文申诉模板定制 → Apple 订阅退款 → macOS / Windows 清场命令。
- **免登录公开 MCP 知识库**：直接接入 Claude Code、Cursor、Codex、Antigravity 等客户端，按需检索 22 篇防封、依据边界与正反案例专题。

---

## 16 篇核心专题 + 6 篇深度 FAQ（共 22 篇指南）

| 专题分类 | 核心内容与适用场景 | 线上直达 |
| :--- | :--- | :--- |
| **小白 7 步照抄版** | 第 0 步清场 Prompt、3 步验 IP、开 Tun 关 IPv6、头 48 小时禁忌与可保存进度清单 | [claudesos.com/beginner/](https://claudesos.com/beginner/) |
| **Pro / Max / Ultra 选型** | 4 大官方入口对比、Pro(\$20)/Max(\$100+赠\$100 API)/Ultra(\$200 无 5h 上限+赠\$200 API)、中转站 3 分钟验真 | [claudesos.com/start/](https://claudesos.com/start/) |
| **住宅家宽与中转架构** | 3 档出口对比（明确开号勿用 CliProxy）、Clash/Mihomo `dialer-proxy` 链式配置与 4 步验收 | [claudesos.com/ip/](https://claudesos.com/ip/) |
| **9 大美国 IP 检测天梯榜** | IPQS、Scamalytics、IPPure、TrustIP、BrowserLeaks 等横评与 3 步交叉验真流程 | [claudesos.com/ip-check/](https://claudesos.com/ip-check/) |
| **Tun 必开与 IPv6 必关** | 系统代理 vs Tun 三层接管、Windows/macOS 关 IPv6 路径、Mihomo 防漏 YAML 与双栈检验 | [claudesos.com/tun-ipv6/](https://claudesos.com/tun-ipv6/) |
| **iPhone 美区 Apple 内购** | 5 大免税州邮编、美区 PayPal vs 礼品卡详细对比、5 步内购与 72 小时客服英文解锁话术 | [claudesos.com/ios-subscribe/](https://claudesos.com/ios-subscribe/) |
| **美区礼品卡避坑指南** | 官方 Apple Store App + Apple Pay 小额试水实操、第三方断货动态与黑卡 Chargeback 风险 | [claudesos.com/gift-card/](https://claudesos.com/gift-card/) |
| **KYC 与手机号验证对策** | 5 根风控天线、Stripe Radar 报错止损纪律（最多试 2 次）、非支持地区证件风险与 4 态分诊 | [claudesos.com/kyc/](https://claudesos.com/kyc/) |
| **Claude Code 报错速查** | `localhost` OAuth 回调绕过、`ANTHROPIC_*` 变量清除、6 类 HTTP 状态码对照与 `CLAUDE.md` 省流模板 | [claudesos.com/claude-code-errors/](https://claudesos.com/claude-code-errors/) |
| **换号前本地清场命令** | 备份 `CLAUDE.md`/skills/mcp 后一键清理 macOS / Linux / Windows 授权缓存与系统凭据 | [claudesos.com/cleanup/](https://claudesos.com/cleanup/) |
| **英文申诉模板生成器** | 假封号/KYC/Disabled 三态分诊、`claude.ai/restricted` 导出与交互式定制申诉信 | [claudesos.com/appeal/](https://claudesos.com/appeal/) |
| **Apple 官方退款教程** | `reportaproblem.apple.com` 5 步提交、PayPal/礼品卡到账去向、Appeal 说明与频率红线 | [claudesos.com/apple-refund/](https://claudesos.com/apple-refund/) |
| **历次封号潮复盘档案** | 2024–2026 四大共性诱因、官方免费送额度（"送鸡蛋"）陷阱与 4 条玄学误解澄清 | [claudesos.com/ban-waves/](https://claudesos.com/ban-waves/) |
| **依据与统计边界说明** | 明确实测样本前提边界，集中提供 Anthropic 条款、arXiv/DIMVA/Castle/Fingerprint 出处 | [claudesos.com/sources/](https://claudesos.com/sources/) |
| **正反封号案例模式复盘** | 5 类常见路径对照：哪些误封与假 403 可恢复，哪些机房/黑卡/48h 场景直接止损 | [claudesos.com/cases/](https://claudesos.com/cases/) |
| **风控变化与更新日志** | 持续追踪最新平台波动、KYC 变化、报错排查与渠道状态 | [claudesos.com/changes/](https://claudesos.com/changes/) |
| **6 篇热门深度 FAQ** | 指纹浏览器论文实证 / 手机验证弃号 / KYC 3 态分诊 / Apple 72h / 美卡流量卡 / Pro 号池连坐 | [claudesos.com/#knowledge](https://claudesos.com/#knowledge) |

---

## 免费免登录 MCP & 开源体检 Skill

```bash
# 1. Claude Code 一键接入免登录 MCP 知识库
claude mcp add --transport http claudesos https://claudesos.com/api/mcp
```

- **MCP 接入与 12 客户端配置指南**：[https://claudesos.com/mcp/](https://claudesos.com/mcp/)
- **开源 Skill 压缩包下载**：[`downloads/claudesos-skill.zip`](downloads/claudesos-skill.zip)（含 [`SKILL.md`](skills/claudesos/SKILL.md) 与纯只读脚本 [`scripts/diagnose.py`](skills/claudesos/scripts/diagnose.py)）
- **标准 AI 索引**：[https://claudesos.com/llms.txt](https://claudesos.com/llms.txt)

---

## 快速自检：核对终端双栈真实出口

```bash
curl -4 -s https://ipinfo.io/json
curl -6 -m 5 https://ipinfo.io/json || echo "IPv6 已阻断(安全)"
```

如 IPv4 出口与浏览器不一致，或 IPv6 未阻断返回了本地地址，请立即开启代理软件的 **Tun 模式** 并关闭系统 **IPv6**（详见 [Tun 与 IPv6 指南](https://claudesos.com/tun-ipv6/)）。

---

## 交流与支持

- **在线工具站**：[https://claudesos.com](https://claudesos.com/)
- **Telegram 交流群**：[加入 TG 交流群](https://t.me/+yzhnVUBsHeRlNGIx)
- **一对一联系**：Telegram [@duoduo1684](https://t.me/duoduo1684)
- **现成方案参考**：[86ai.net](https://86ai.net/?utm_source=claudesos&utm_medium=github_readme)

> 免责声明：ClaudeSOS 为独立第三方开源知识站，与 Anthropic 无隶属或合作关系。非支持地区使用涉及服务条款与政策边界，请结合自身情况评估。
