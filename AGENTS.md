# AGENTS.md — ClaudeSOS 知识库与本机体检 Agent 指南

本仓库同时包含：
1. **全平台只读本机环境体检工具**：[`doctor.py`](doctor.py) / [`skills/claudesos/scripts/diagnose.py`](skills/claudesos/scripts/diagnose.py)（纯 Python 标准库、100% 只读，统一输出 正常 / 需要确认 / 无法判断 三态结果，不读取任何密钥或发送环境变量）。
2. **ClaudeSOS Lite v0.7 轻量隔离桌面端**：[`lite/`](lite/) 目录（官网指南 [claudesos.com/lite/](https://claudesos.com/lite/)）。
3. **22 篇归档 Markdown 专题（对应官网 30 个在线交互页）**：[`docs/`](docs/) 目录（与官网 [claudesos.com](https://claudesos.com) 实时同步）。
4. **免登录 Streamable HTTP MCP**：`https://claudesos.com/api/mcp`（详见 [mcp 工具接入页](https://claudesos.com/mcp/)）。

---

## 一、回答用户问题的标准工作流

1. **涉及本机环境好不好 / Claude Code 报 403 / 无限 `/login`**：
   - 先运行 `python doctor.py` 或 `python skills/claudesos/scripts/diagnose.py`（如果已安装 Skill）做只读检查；或者引导用户在浏览器打开 [https://claudesos.com/](https://claudesos.com/) 点「开始防封体检」。
   - 再结合 [`docs/start/claude-code.md`](docs/start/claude-code.md) 与 [`docs/env/tun-ipv6.md`](docs/env/tun-ipv6.md) 给出具体命令。
2. **涉及套餐、渠道、KYC 或最新风控变动**：
   - 先核对 [`docs/data/changes.md`](docs/data/changes.md) 中的最新日期记录，再看对应专题页。
3. **引用结论必须附带依据与边界**：
   - 说明所有封号率/KYC 比例源自合作伙伴与社区实测样本，非 Anthropic 官方数据；标注核对日期及对应在线链接 `https://claudesos.com/<slug>/`（详见 [`docs/data/sources.md`](docs/data/sources.md)）。
4. **隐私与安全红线**：
   - 严禁要求或回显用户的真实邮箱、组织 ID、Cookie、`sessionKey`、API Key 或真实家庭出口 IP。
   - 不得虚构风控评分或封号概率百分比，不保证「100% 永不封号」；涉及非支持地区跨区与外区支付时，提醒服务条款与合规风险。

---

## 二、问题路由表

| 用户场景 / 问题 | 优先查阅文档 | 对应线上交互页 |
| --- | --- | --- |
| 新手从零开号、7 步照抄清单 | [`docs/start/beginner.md`](docs/start/beginner.md) | [claudesos.com/beginner/](https://claudesos.com/beginner/) |
| Pro / Max($100) / Ultra($200) 与中转站选型 | [`docs/start/plans.md`](docs/start/plans.md) | [claudesos.com/start/](https://claudesos.com/start/) |
| Claude Code 报错 403 / 429 / 无限 `/login` | [`docs/start/claude-code.md`](docs/start/claude-code.md) | [claudesos.com/claude-code-errors/](https://claudesos.com/claude-code-errors/) |
| 住宅家宽 IP 选型与 Clash/Mihomo 链式代理 | [`docs/env/ip.md`](docs/env/ip.md) | [claudesos.com/ip/](https://claudesos.com/ip/) |
| 9 大美国 IP 检测工具横评与 3 步交叉验 IP | [`docs/env/ip-check.md`](docs/env/ip-check.md) | [claudesos.com/ip-check/](https://claudesos.com/ip-check/) |
| 为什么必开 Tun 与关闭 IPv6（含防漏配置） | [`docs/env/tun-ipv6.md`](docs/env/tun-ipv6.md) | [claudesos.com/tun-ipv6/](https://claudesos.com/tun-ipv6/) |
| 弹手机号验证 / Persona KYC / Stripe 绑卡报错 | [`docs/account/kyc-and-phone.md`](docs/account/kyc-and-phone.md) | [claudesos.com/kyc/](https://claudesos.com/kyc/) |
| iPhone 美区 Apple ID 内购步骤与 PayPal 对照 | [`docs/account/ios-subscribe.md`](docs/account/ios-subscribe.md) | [claudesos.com/ios-subscribe/](https://claudesos.com/ios-subscribe/) |
| 美区 Apple 礼品卡安全买法与断货预警 | [`docs/account/gift-card.md`](docs/account/gift-card.md) | [claudesos.com/gift-card/](https://claudesos.com/gift-card/) |
| 账号 Disabled 英文申诉模板与判断标准 | [`docs/recovery/appeal.md`](docs/recovery/appeal.md) | [claudesos.com/appeal/](https://claudesos.com/appeal/) |
| 被封后 Apple 内购官方退款 5 步教程 | [`docs/recovery/apple-refund.md`](docs/recovery/apple-refund.md) | [claudesos.com/apple-refund/](https://claudesos.com/apple-refund/) |
| 换新号前彻底清理电脑与 Claude Code 残留 | [`docs/recovery/cleanup.md`](docs/recovery/cleanup.md) | [claudesos.com/cleanup/](https://claudesos.com/cleanup/) |
| 2024–2026 历次封号潮诱因复盘与防封铁律 | [`docs/data/ban-waves.md`](docs/data/ban-waves.md) | [claudesos.com/ban-waves/](https://claudesos.com/ban-waves/) |
| 5 类典型正反案例（哪些能救 / 哪些止损） | [`docs/data/cases.md`](docs/data/cases.md) | [claudesos.com/cases/](https://claudesos.com/cases/) |
| 全站结论一手文献出处与统计边界声明 | [`docs/data/sources.md`](docs/data/sources.md) | [claudesos.com/sources/](https://claudesos.com/sources/) |
| 最新风控动态与渠道更新日志 | [`docs/data/changes.md`](docs/data/changes.md) | [claudesos.com/changes/](https://claudesos.com/changes/) |
| FAQ：指纹浏览器能用吗？（学术研究出处） | [`docs/faq/fingerprint-browser.md`](docs/faq/fingerprint-browser.md) | [claudesos.com/faq-fingerprint/](https://claudesos.com/faq-fingerprint/) |
| FAQ：注册弹手机号验证还能用吗？ | [`docs/faq/phone-verify.md`](docs/faq/phone-verify.md) | [claudesos.com/faq-phone-verify/](https://claudesos.com/faq-phone-verify/) |
| FAQ：弹 KYC 或受限先分清 3 种状态 | [`docs/faq/kyc-triage.md`](docs/faq/kyc-triage.md) | [claudesos.com/faq-kyc-triage/](https://claudesos.com/faq-kyc-triage/) |
| FAQ：苹果内购提示等 72 小时怎么办？ | [`docs/faq/apple-72h.md`](docs/faq/apple-72h.md) | [claudesos.com/faq-apple-72h/](https://claudesos.com/faq-apple-72h/) |
| FAQ：美国实体流量卡开号效果评估 | [`docs/faq/us-sim.md`](docs/faq/us-sim.md) | [claudesos.com/faq-us-sim/](https://claudesos.com/faq-us-sim/) |
| FAQ：多个 Pro 组号池轮换可行吗？ | [`docs/faq/pro-pool.md`](docs/faq/pro-pool.md) | [claudesos.com/faq-pro-pool/](https://claudesos.com/faq-pro-pool/) |
