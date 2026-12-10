# ClaudeSOS — Claude 防封号与封号急救实战手册

[![Website](https://img.shields.io/badge/Live%20Site-claudesos.com-6366f1?style=flat-square)](https://claudesos.com/)
[![Status](https://img.shields.io/badge/Updated-2026--12--10-22d3ee?style=flat-square)](https://claudesos.com/)

**在线控制台与完整手册**：👉 **[https://claudesos.com](https://claudesos.com/)**

**ClaudeSOS** 是一套面向 Claude / Claude Code 用户的防封与封号急救工具站，汇总一线实测的住宅家宽选型、Tun / IPv6 防泄漏配置、Persona KYC 对策、官方英文申诉模板以及 Apple 内购退款流程。

---

## 核心功能

- **30 秒环境风控诊断**：根据出口 IP 类型、Tun/IPv6 防泄漏、付款方式、多号切换、邮箱权重与终端一致性即时打分，直接定位短板。
- **封号 4 步急救台**：判别封禁状态 → 英文申诉模板一键复制 → Apple 订阅退款 → macOS / Windows 清场命令。
- **实时渠道雷达**：持续核对家宽出口、中转线路、美区 PayPal 内购与礼品卡渠道最新可用状态。

---

## 8 篇常青专题指南直达

| 专题 | 内容摘要 | 线上直达 |
| :--- | :--- | :--- |
| **英文申诉模板** | 可直接修改发送的 Anthropic 误封复核英文模板与避坑建议 | [claudesos.com/appeal/](https://claudesos.com/appeal/) |
| **Apple 订阅退款** | iPhone 内购被封后 `reportaproblem.apple.com` 退款步骤与到账说明 | [claudesos.com/apple-refund/](https://claudesos.com/apple-refund/) |
| **KYC 与手机号验证** | 注册弹手机号、付款前后弹 Persona 身份核验的 4 大触发节点与对策 | [claudesos.com/kyc/](https://claudesos.com/kyc/) |
| **住宅家宽 IP 选型** | 中转（DMIT / 搬瓦工）+ 纯净家宽（NodeMach / CliProxy）实测对比 | [claudesos.com/ip/](https://claudesos.com/ip/) |
| **换号清场命令** | macOS / Linux / Windows 清理 Claude Code 与桌面端残留一键命令 | [claudesos.com/cleanup/](https://claudesos.com/cleanup/) |
| **美区礼品卡避坑** | 第三方断货后安全购买美区 Apple 礼品卡渠道与黑卡红线 | [claudesos.com/gift-card/](https://claudesos.com/gift-card/) |
| **Claude Code 报错** | 403 / 429 / 地区不支持与终端代理不一致排查速查手册 | [claudesos.com/claude-code-errors/](https://claudesos.com/claude-code-errors/) |
| **Tun 与 IPv6 原理** | 为什么使用 Claude 必须开启 Tun 模式并彻底关闭公网 IPv6 | [claudesos.com/tun-ipv6/](https://claudesos.com/tun-ipv6/) |

---

## 免费免登录 MCP 知识库接入（Claude Code / Cursor）

```bash
claude mcp add --transport http claudesos https://claudesos.com/api/mcp
```

- 接入说明与在线测试：[https://claudesos.com/mcp/](https://claudesos.com/mcp/)
- 标准 AI 索引：[https://claudesos.com/llms.txt](https://claudesos.com/llms.txt)

---

## 快速自检：核对终端与浏览器出口是否一致

```bash
curl -4 https://ipinfo.io/json
```

如终端返回的 IP / 国家与浏览器不一致，请立即开启代理软件的 **Tun 模式** 并关闭系统 **IPv6**（详见 [Tun 与 IPv6 指南](https://claudesos.com/tun-ipv6/)）。

---

## 现成方案与交流支持

- **在线工具站**：https://claudesos.com
- **官方发卡站（免折腾现成方案）**：https://86ai.net
- **Telegram 联系**：[@duoduo1684](https://t.me/duoduo1684)

> 免责声明：ClaudeSOS 为独立第三方知识站，与 Anthropic 无隶属或合作关系。
