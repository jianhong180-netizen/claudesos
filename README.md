<div align="center">

<img src="assets/favicon.svg" width="84" alt="ClaudeSOS">

# ClaudeSOS

### Claude & Claude Code 免费环境诊断与故障急救工具

**Claude 用不了？先查一下问题出在哪里。一键检测真实环境，生成可以直接交给 AI 和技术群友的脱敏排障报告。**<br>
官网 **[claudesos.com](https://claudesos.com)** 的 22+ 篇实操指南、免安装本机只读诊断命令（ClaudeSOS Doctor）与免登录 MCP 接口已全部同步开源。<br>
你可以直接在浏览器检测、在终端跑公开只读诊断命令，或把仓库装进 Claude Code / Codex / Cursor。

[![Website](https://img.shields.io/badge/官网-claudesos.com-0891b2)](https://claudesos.com)
[![Stars](https://img.shields.io/github/stars/jianhong180-netizen/claudesos?style=flat&color=111111)](https://github.com/jianhong180-netizen/claudesos/stargazers)
[![Docs](https://img.shields.io/badge/文档-22_篇-111111)](#全部文档目录)
[![MCP](https://img.shields.io/badge/MCP-免登录公开接口-16a34a)](https://claudesos.com/mcp/)
[![ClaudeSOS MCP connector](https://glama.ai/mcp/connectors/com.claudesos/claude-sos/badges/score.svg)](https://glama.ai/mcp/connectors/com.claudesos/claude-sos)
[![License](https://img.shields.io/badge/license-CC_BY--NC--SA_4.0_%2B_MIT-111111)](LICENSE)

**[小白照抄版](docs/start/beginner.md)** &nbsp;·&nbsp; **[网页 3 秒自动体检](https://claudesos.com/)** &nbsp;·&nbsp; **[全部文档目录](#全部文档目录)** &nbsp;·&nbsp; **[号被封了怎么办](docs/recovery/appeal.md)** &nbsp;·&nbsp; **[AGENTS.md](AGENTS.md)**

</div>

---

## 一、快速上手：先查清问题出在哪里（默认只读、绝不自动改写剪贴板）

### 方式 1：浏览器直接检测（无需安装）
打开 **[https://claudesos.com/](https://claudesos.com/)**，点击「开始在线检测」：
- 检查 Cloudflare 边缘出口 **ASN / 地区 / ISP 属性**、**WebRTC STUN**、系统时区与浏览器特征；
- 统一采用 **🟢 正常 / 🟡 需要确认 / ⚪ 未检测或无法判断** 三态标准呈现，绝不输出虚构风控分或免验证承诺；
- 一键生成 **`[复制给 AI]`** 结构化排障信息，或 **`[生成群聊求助报告]`**（无广告、已脱敏）。

### 方式 2：免安装终端只读命令（ClaudeSOS Doctor，公开源码）
专为遇到 **Claude Code 报 `403` / `429` / 无限 `/login` / 配置冲突** 的开发者准备（100% Python 标准库，源码公开在 [`doctor.py`](doctor.py) / [`lite/diagnose_core.py`](lite/diagnose_core.py)，默认只读，先展示结果再由用户主动选择是否复制）：

```bash
# 推荐先保存源码预览后再运行（Windows / macOS / Linux 通用）
curl -fsSL https://claudesos.com/doctor.py -o claudesos_doctor.py
python claudesos_doctor.py   # macOS/Linux 可用 python3

# 如需直接输出可复制的 AI / 群聊报告：
python claudesos_doctor.py --format ai
python claudesos_doctor.py --format group
```

**三态检查覆盖项（V2.0 统一口径）：**
- **外部服务与网络**：`status.claude.com` 官方故障状态、`claude.ai` / `api.anthropic.com` 连通性与延迟、IPv4 出口归属、IPv6 旁路防漏、Tun 虚拟网卡接管、`HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY` 本地回环与浏览器代理差异；
- **Claude Code 本机环境**：`claude` 安装与多路径/版本冲突、`~/.claude/settings.json` 与项目级配置覆盖（仅检查字段名，绝不读取密钥值）、`ANTHROPIC_*` 覆盖环境变量、本机配置目录；
- **明确标为 `⚪ 未检测或无法判断` 的边界**：账号封禁/KYC 状态、实际订阅/API 计费归属、出口 IP 的第三方历史欺诈分与并发共享人数。

**外部只读接口与隐私披露：**
- 仅走 **HTTPS** 访问 `status.claude.com`、`claude.ai`、`api.anthropic.com`、`ipinfo.io`、`claudesos.com/api/env-check` 与 `api64.ipify.org`，仅涉及当前出口网络探测，绝不读取、发送或保存任何 API Key、Token、Cookie、密码、邮箱或本地代码；导出报告自动脱敏用户名路径与完整 IP。

---

## 二、让你的 AI Agent 一键接入（免登录）

### 1. 直接丢给任何支持联网的 Agent（零配置）
把下面这段话发给你的 Claude Code / Cursor / Codex / Antigravity：

```text
请阅读 https://github.com/jianhong180-netizen/claudesos 里的 AGENTS.md，按指引查阅 docs/ 对应文档并附原文出处回答：
我的问题是：Claude Code 终端报 403 但网页版能用，应该怎么排查？
```

### 2. 安装为 Claude Code 插件或独立 Skill
**Claude Code 插件市场（推荐）：**

```text
/plugin marketplace add jianhong180-netizen/claudesos
/plugin install claudesos@claudesos
```

**Codex / Cursor / Claude Code 单文件安装 Skill：**

```bash
# Codex
mkdir -p ~/.agents/skills/claudesos && curl -sL https://raw.githubusercontent.com/jianhong180-netizen/claudesos/main/skills/claudesos/SKILL.md -o ~/.agents/skills/claudesos/SKILL.md

# Cursor（项目级）
mkdir -p .cursor/skills/claudesos && curl -sL https://raw.githubusercontent.com/jianhong180-netizen/claudesos/main/skills/claudesos/SKILL.md -o .cursor/skills/claudesos/SKILL.md

# Claude Code
mkdir -p ~/.claude/skills/claudesos && curl -sL https://raw.githubusercontent.com/jianhong180-netizen/claudesos/main/skills/claudesos/SKILL.md -o ~/.claude/skills/claudesos/SKILL.md
```

*(同时需要在本地跑 `diagnose.py` 的用户，可在 [claudesos.com](https://claudesos.com) 下载完整压缩包 `downloads/claudesos-skill.zip`。)*

### 方式 3：ClaudeSOS Lite 轻量隔离工作台（0 虚拟机 · Win / macOS / Linux）
专为需要 **独立 Cookie 沙盒 + Fail-Closed 代理端口 + 多号防串环境**、但不想装数百 MB Linux 虚拟机的用户准备（[详细说明与源码见 `lite/`](lite/README.md)）：
- **Windows 免装 `.exe` 版**：前往 [GitHub Releases](https://github.com/jianhong180-netizen/claudesos/releases) 下载 `ClaudeSOS_Lite_v0.6_OSS_win64.zip`（目录约 19.6 MB，含无黑框独立启动器）；
- **macOS / Linux / 源码直跑**（纯 Python 3.10+ 标准库）：`python3 lite/claudesos_lite.py`；
- **核心防漏机制**：节点不可变快照、独立 `mihomo` 端口（关闭主界面不掐断浏览器）、严格 Fail-Closed（绝不回退裸连）、`--disable-quic` + `--host-resolver-rules`、跨库交叉风控体检（`IPPure` + `ip-api` + `ipinfo` + Cloudflare Edge）与内置隔离浏览器 `/browser_verify` 真实 WebRTC/JS 时区自检页。

### 3. 免登录接入远程 MCP 知识库
实时按标题检索全站 22 篇最新攻略，无需注册或申请 Key（详见 [claudesos.com/mcp/](https://claudesos.com/mcp/)）：

```bash
claude mcp add --transport http claudesos https://claudesos.com/api/mcp
```

---

## 三、全部文档目录（22 篇实操与依据归档）

### 快速开始
| 文档 | 核心内容 | 在线交互版 |
| --- | --- | --- |
| [小白一步步照抄版](docs/start/beginner.md) | 从第 0 步清场、开号顺序到头 48 小时注意事项与 7 步清单 | [claudesos.com/beginner/](https://claudesos.com/beginner/) |
| [Pro / Max / Ultra 与中转选型](docs/start/plans.md) | 4 大官方入口对比、Max($100)/Ultra($200 无5小时限制+API额度)与中转验真 | [claudesos.com/start/](https://claudesos.com/start/) |
| [Claude Code 报错速查手册](docs/start/claude-code.md) | 403/429 假封号排查、`ANTHROPIC_*` 冲突、`localhost` 回调绕过与省流模板 | [claudesos.com/claude-code-errors/](https://claudesos.com/claude-code-errors/) |

### 网络与环境
| 文档 | 核心内容 | 在线交互版 |
| --- | --- | --- |
| [住宅家宽 IP 选型与链式代理](docs/env/ip.md) | 3 档出口对比（明确开号勿用 CliProxy）、Clash/Mihomo `dialer-proxy` 配置 | [claudesos.com/ip/](https://claudesos.com/ip/) |
| [9 大美国 IP 检测工具天梯榜](docs/env/ip-check.md) | IPPure/TrustIP/Scamalytics/IPQS/BrowserLeaks 横评与 3 步交叉验证 | [claudesos.com/ip-check/](https://claudesos.com/ip-check/) |
| [为什么必开 Tun 并关闭 IPv6](docs/env/tun-ipv6.md) | 网页与终端分流漏连原理、Win/Mac 关闭路径与双栈验收命令 | [claudesos.com/tun-ipv6/](https://claudesos.com/tun-ipv6/) |

### 开号与订阅
| 文档 | 核心内容 | 在线交互版 |
| --- | --- | --- |
| [手机号验证与 Persona KYC 对策](docs/account/kyc-and-phone.md) | 5 根风控天线、Stripe Radar 最多试 2 次止损与非支持地区证件警示 | [claudesos.com/kyc/](https://claudesos.com/kyc/) |
| [iPhone 美区 Apple ID 内购步骤](docs/account/ios-subscribe.md) | 美区 PayPal 最佳实践、5 大免税州邮编表与 72h 苹果解锁客服话术 | [claudesos.com/ios-subscribe/](https://claudesos.com/ios-subscribe/) |
| [美区 Apple 礼品卡安全购买渠道](docs/account/gift-card.md) | Apple Store App + Apple Pay 实操、断货预警与黑卡连坐封号机制 | [claudesos.com/gift-card/](https://claudesos.com/gift-card/) |

### 封号急救与清场
| 文档 | 核心内容 | 在线交互版 |
| --- | --- | --- |
| [账号被封英文申诉模板与分诊](docs/recovery/appeal.md) | 假 403 / KYC / Disabled 三态分诊、`claude.ai/restricted` 导出与申诉信模板 | [claudesos.com/appeal/](https://claudesos.com/appeal/) |
| [被封后 Apple 内购退款 5 步教程](docs/recovery/apple-refund.md) | `reportaproblem.apple.com` 退款全流程、PayPal/余额退款去向与二次复核 | [claudesos.com/apple-refund/](https://claudesos.com/apple-refund/) |
| [换新号前彻底清理本地残留命令](docs/recovery/cleanup.md) | 备份 `CLAUDE.md`/skills 后清理缓存与系统凭据（Win/macOS/Linux） | [claudesos.com/cleanup/](https://claudesos.com/cleanup/) |

### 数据、案例与统计边界
| 文档 | 核心内容 | 在线交互版 |
| --- | --- | --- |
| [一手依据、文献出处与统计边界](docs/data/sources.md) | 样本前提、Anthropic 官方条款、arXiv/DIMVA/Castle/Fingerprint 原文链接 | [claudesos.com/sources/](https://claudesos.com/sources/) |
| [5 类典型正反案例复盘](docs/data/cases.md) | 假 403 误判、干净家宽解封、机房复订连坐、头 48h 乱切与黑卡对照 | [claudesos.com/cases/](https://claudesos.com/cases/) |
| [2024–2026 历次封号潮复盘](docs/data/ban-waves.md) | 历次大规模封号共性诱因、4 条常见误区辟谣与 4 条防封铁律 | [claudesos.com/ban-waves/](https://claudesos.com/ban-waves/) |
| [最新风控变化与更新日志](docs/data/changes.md) | 持续同步支付渠道、报错现象、套餐档位与工具升级动态 | [claudesos.com/changes/](https://claudesos.com/changes/) |

### 热门问题深度拆解（FAQ）
- [用指纹浏览器注册 Claude 行不行？（附 UC Davis / Stony Brook / Castle 出处）](docs/faq/fingerprint-browser.md)
- [注册时弹出手机号验证还能用吗？](docs/faq/phone-verify.md)
- [弹了身份验证（KYC）或被限制，先分清 3 种状态](docs/faq/kyc-triage.md)
- [苹果提示无法完成购买、要等 72 小时怎么办？](docs/faq/apple-72h.md)
- [用美国流量卡注册开出来的号怎么样？](docs/faq/us-sim.md)
- [多个 Pro 组号池轮换着用可行吗？](docs/faq/pro-pool.md)

---

## 四、仓库结构

```text
claudesos/
├── AGENTS.md                 给 AI Agent 看的检索路由表与安全红线
├── .claude-plugin/           Claude Code 插件市场配置（marketplace.json / plugin.json）
├── lite/                     ClaudeSOS Lite 零虚拟机防泄漏工作台（Win/macOS/Linux）
├── skills/claudesos/         Skill 定义（SKILL.md）与 3 秒只读体检脚本（scripts/diagnose.py）
├── docs/                     22 篇与官网实时同步的纯 Markdown 专题与 FAQ
│   ├── start/                入门、套餐与 Claude Code 排障
│   ├── env/                  家宽选型、IP 检测天梯榜、Tun 与 IPv6
│   ├── account/              KYC 分诊、iPhone 内购与礼品卡
│   ├── recovery/             英文申诉、Apple 退款与本地清场
│   ├── data/                 封号潮、正反案例、文献出处与更新日志
│   └── faq/                  6 篇高频问题拆解
├── functions/api/            Cloudflare Pages Functions（/api/env-check 与免登录 /api/mcp）
├── assets/                   前端样式、交互体检逻辑与离线数据
├── NOTICE.md                 推广返佣（AFF）透明披露、第三方商标与边界声明
└── LICENSE                   文档 CC BY-NC-SA 4.0 + 诊断脚本 MIT
```

---

## 五、边界声明与许可

- **不保证 100% 不封号：** 文档中的封号率统计源自合作伙伴与社区实测样本，非 Anthropic 官方数据。中国大陆与香港目前不在 [Anthropic 官方支持地区列表](https://www.anthropic.com/legal/supported-regions) 中，跨区使用与外区支付存在合规与政策收紧风险，详情与边界见 [`docs/data/sources.md`](docs/data/sources.md) 与 [`NOTICE.md`](NOTICE.md)。
- **提交反馈：** 如发现教程过期或报错变化，欢迎提 [GitHub Issue](https://github.com/jianhong180-netizen/claudesos/issues)（请勿贴出真实邮箱、组织 ID、Cookie 或个人出口 IP）。
- **许可协议：** 文档内容采用 [CC BY-NC-SA 4.0](LICENSE) 开源（转载或改写需注明出处 [claudesos.com](https://claudesos.com)）；`skills/claudesos/scripts/diagnose.py` 与 `lite/` 代码采用 MIT 协议。
