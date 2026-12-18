<div align="center">

<img src="assets/favicon.svg" width="84" alt="ClaudeSOS Logo" />

# ClaudeSOS

### 登录 Claude 前，先检查使用环境。

**Free, open-source pre-login environment diagnostics and troubleshooting toolkit for Claude & Claude Code.**<br />
**免费开源的 Claude 防封环境体检与故障急救工具**：排查出口 IP 归属、IPv6 / WebRTC 防泄漏、时区差异与 Claude Code 本机配置冲突；统一三态实测，**绝不输出虚构评分**，一键生成可直接交给 AI 或技术群友的脱敏排障报告。

<p>
  <a href="https://claudesos.com/?utm_source=github&utm_medium=referral">
    <img src="https://img.shields.io/badge/在线免费体检-claudesos.com-b8421c?style=for-the-badge" alt="在线免费体检 claudesos.com" />
  </a>
  <a href="https://github.com/jianhong180-netizen/claudesos/releases/latest">
    <img src="https://img.shields.io/badge/桌面端_Lite-v0.7.0-233436?style=for-the-badge" alt="ClaudeSOS Lite v0.7.0" />
  </a>
  <a href="https://claudesos.com/mcp/?utm_source=github&utm_medium=referral">
    <img src="https://img.shields.io/badge/MCP-免登录公开接口-16a34a?style=for-the-badge" alt="免登录公开 MCP" />
  </a>
</p>

[![Website](https://img.shields.io/badge/官网-claudesos.com-b8421c)](https://claudesos.com/?utm_source=github&utm_medium=referral)
[![Stars](https://img.shields.io/github/stars/jianhong180-netizen/claudesos?style=flat&color=20292a)](https://github.com/jianhong180-netizen/claudesos/stargazers)
[![Docs](https://img.shields.io/badge/全站专题-30_篇指南-20292a)](#六全部文档目录22-篇实操与依据归档)
[![ClaudeSOS MCP connector](https://glama.ai/mcp/connectors/com.claudesos/claude-sos/badges/score.svg)](https://glama.ai/mcp/connectors/com.claudesos/claude-sos)
[![License](https://img.shields.io/badge/license-CC_BY--NC--SA_4.0_%2B_MIT-20292a)](LICENSE)

**[立即在线防封体检](https://claudesos.com/?utm_source=github&utm_medium=referral)** &nbsp;·&nbsp; **[下载 Lite 桌面端 v0.7](https://claudesos.com/lite/?utm_source=github&utm_medium=referral)** &nbsp;·&nbsp; **[住宅网络对比](https://claudesos.com/ip/?utm_source=github&utm_medium=referral)** &nbsp;·&nbsp; **[账号被封申诉](https://claudesos.com/appeal/?utm_source=github&utm_medium=referral)** &nbsp;·&nbsp; **[AGENTS.md](AGENTS.md)**

<br />

<img src="assets/demo-v2.gif" width="840" alt="ClaudeSOS 在线防封体检、生成脱敏 AI 报告与本机检测实操演示" />

*▲ 真实浏览器录屏演示：点击「开始防封体检」→ 实时三态核对（出口 IP / 防泄漏 / 时区 / 官方状态）→ 一键预览并复制脱敏 AI 排障报告 → 本机 `doctor.py` 检测命令。*

</div>

---

## 一、为什么需要 ClaudeSOS？（定位与互补关系）

Claude 与 Claude Code 开发者通常已经装了不少实用工具，它们各自解决不同的问题：

| 工具 | 核心解决的问题 | 与 ClaudeSOS 的关系 |
| --- | --- | --- |
| **Claude-Cage** | 沙盒 / 环境隔离 | 适合需要强隔离浏览与运行的场景；**ClaudeSOS** 在其前后负责体检出口 IP、防泄漏与配置现状 |
| **CC Switch** | 多 API / 多配置切换 | 切完配置遇到 403 / 无限 `/login`？用 **ClaudeSOS** 检查是不是环境变量或 `settings.json` 发生覆盖 |
| **Claude Code Router** | 多模型路由转发 | 排查本地路由后代理端口、`NO_PROXY` 本地回环与 `ANTHROPIC_BASE_URL` 冲突 |
| **ClaudeSOS（本项目）** | **查清问题究竟出在哪里** | **登录前防封环境自查 + 报错原因分诊 + 生成可直接贴进 AI / 技术群的脱敏排障报告** |

> 我们的核心判断原则：**检测到什么就展示什么，无法从外部判断的一律诚实标为「未知 / 无法判断」，绝不输出“综合安全分 85 分”或虚假的“百分百免封承诺”。**

---

## 二、三种使用方式（Windows / macOS / Linux 全平台通用）

### 方式 1：浏览器直接体检（无需安装，3 秒出结论）
打开 **[https://claudesos.com/](https://claudesos.com/?utm_source=github&utm_medium=referral)**，点击 **「开始防封体检」**：
- 检查 Cloudflare 边缘 **出口地区 / ASN 组织归属**（区分宽带 ISP 与云主机/机房），附 Scamalytics / IPPure 免费复核入口；
- 探测 **IPv6 旁路连接** 与 **浏览器 WebRTC STUN 公网候选暴露**；
- 核对 **系统时区与出口时区一致性**、自动化指纹特征；
- 同步核对 Anthropic 官方状态（`status.claude.com`）与节点响应耗时；
- 先预览、由你确认后才写入剪贴板，一键生成 **「复制给 AI」** 或 **「群聊求助报告」**。

### 方式 2：免安装终端只读命令（`doctor.py` · 源码公开）
专为遇到 **网页能用、终端 Claude Code 却报 `403` / `429` / 无限 `/login` / 配置冲突** 的开发者准备（100% Python 标准库，零第三方依赖，源码见 [`doctor.py`](doctor.py)）：

**Windows (PowerShell)：**
```powershell
curl.exe -fsSL https://claudesos.com/doctor.py -o $env:TEMP\claudesos_doctor.py; python $env:TEMP\claudesos_doctor.py
```

**macOS / Linux (Terminal)：**
```bash
curl -fsSL https://claudesos.com/doctor.py -o /tmp/claudesos_doctor.py && python3 /tmp/claudesos_doctor.py
```

也可以直接用参数导出纯文本报告：
```bash
python claudesos_doctor.py --format ai     # macOS/Linux 可用 python3
python claudesos_doctor.py --format group
```

**本机 12 项三态检查覆盖范围：**
- **网络与服务**：`status.claude.com` 官方故障状态、`claude.ai` / `api.anthropic.com` 连通与延迟、IPv4 出口归属、IPv6 旁路防漏、Tun 虚拟网卡、系统环境变量 `HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY` 与浏览器代理差异；
- **Claude Code 本机防冲突**：`claude` 安装与多版本路径冲突、`~/.claude/settings.json` 与项目级配置覆写（仅核对键名，绝不读取密钥值）、`ANTHROPIC_*` 覆盖变量、`CLAUDE_CONFIG_DIR` 隔离目录状态；
- **明确诚实标注为 `⚪ 无法判断` 的边界**：账号历史权重、是否触发 KYC 验证、官方实际订阅/API 计费归属、出口 IP 的多人并发共享人数。

### 方式 3：ClaudeSOS Lite v0.7 桌面端（0 虚拟机隔离工作台）
需要为不同账号建立 **独立 Cookie 沙盒 + 独立 `mihomo` 代理端口（严格 Fail-Closed 绝不回退裸连）+ 内置 `/browser_verify` 防漏实测 + 12 项体检面板** 的用户，详见 [`lite/README.md`](lite/README.md)：
- **Windows 免装便携版（`.exe`，无需装 Python）**：[GitHub Releases v0.7.0](https://github.com/jianhong180-netizen/claudesos/releases/tag/v0.7.0) 下载 `ClaudeSOS_Lite_v0.7_OSS_win64.zip`（8.98 MB）；
- **macOS / Linux / 源码直跑**（Python 3.10+ 标准库）：`python3 lite/claudesos_lite.py`。

---

## 三、脱敏诊断报告示例

检查完成后，先弹窗预览确认无误后再复制，默认自动打码邮箱、路径用户名、IP 及敏感前缀：

```text
请根据以下 ClaudeSOS 在线检测结果，帮我排查 Claude / Claude Code 问题：

【检测汇总】
- 检测方式：浏览器在线检测（未执行本机终端命令）
- 检查结果：3 项正常 / 1 项需确认 / 2 项无法在网页判断

【分项事实（敏感信息已过滤）】
- [正常] 网络出口与 IP 属性（正常）：US · Los Angeles 出口在支持范围，ASN 属常见宽带运营商。
- [正常] 防泄漏 (IPv6 / WebRTC)（无明显泄漏）：未检出 IPv6 绕过与 WebRTC 公网地址暴露。
- [需确认] 时区与浏览器特征（时区不一致）：系统时区与出口时区存在跨区差异，新开号建议保持一致。
- [正常] 官方状态与连通性（218ms）：Anthropic 官方运行正常，节点延迟 218ms。
- [未知] Claude Code 本机防冲突（需本机检测）：网页无法读取本机终端变量与 settings.json。
- [未知] 账号风控与边界说明（无法判断）：需登录 claude.ai 或在终端 /status 亲自核对。

【排查要求】
1. 基于上述已确认事实和待确认项分析最可能原因。
2. 优先给出只读检查步骤，修改配置前说明影响与恢复方法。
3. 不要索要我的 API Key、Token、Cookie、密码或验证码。
```

---

## 四、让你的 AI Agent 直接调用（Skill & 免登录 MCP）

### 1. 接入远程公开 MCP 知识库（免申请 Key）
实时按症状或关键词检索全站排障方案（接口说明见 [claudesos.com/mcp/](https://claudesos.com/mcp/?utm_source=github&utm_medium=referral)）：

```bash
claude mcp add --transport http claudesos https://claudesos.com/api/mcp
```

### 2. 安装为 Claude Code 插件或单文件 Skill
**Claude Code 插件市场：**
```text
/plugin marketplace add jianhong180-netizen/claudesos
/plugin install claudesos@claudesos
```

**Codex / Cursor / Claude Code 单文件安装：**
```bash
# Codex
mkdir -p ~/.agents/skills/claudesos && curl -sL https://raw.githubusercontent.com/jianhong180-netizen/claudesos/main/skills/claudesos/SKILL.md -o ~/.agents/skills/claudesos/SKILL.md

# Cursor（项目级）
mkdir -p .cursor/skills/claudesos && curl -sL https://raw.githubusercontent.com/jianhong180-netizen/claudesos/main/skills/claudesos/SKILL.md -o .cursor/skills/claudesos/SKILL.md

# Claude Code
mkdir -p ~/.claude/skills/claudesos && curl -sL https://raw.githubusercontent.com/jianhong180-netizen/claudesos/main/skills/claudesos/SKILL.md -o ~/.claude/skills/claudesos/SKILL.md
```

---

## 五、数据隐私与边界说明

1. **纯只读检测、零敏感数据收集**：网页端与本机 `doctor.py` / Lite 脚本只读取出口网络特征、服务延迟与本机环境变量/配置**键名**是否冲突，**绝不读取、打印、上传或存储**任何 API Key、Token、Cookie、登录密码、邮箱地址或本地电脑用户名。
2. **绝不自动改写剪贴板**：所有报告均在弹窗或终端明确展示，由用户确认并主动选择后才写入剪贴板。
3. **透明统计与商业披露**：站点行为统计仅记录脱敏后的功能点击事件与匿名渠道 `utm_*` 参数；站内部分线路与服务测评页面包含透明披露的合作返佣（AFF）链接，但任何商业合作均不参与、不改变体检结论（详情见 [`NOTICE.md`](NOTICE.md)）。
4. **免责边界**：环境体检正常 ≠ 免触发 KYC 或绝对免封号。Anthropic 官方未支持地区的跨区访问与支付本身存在政策与风控边界，所有依据与样本前提详见 [`docs/data/sources.md`](docs/data/sources.md)。

---

## 六、全部文档目录（22 篇实操与依据归档）

### 快速开始与选型
| 文档 | 核心内容 | 在线交互版 |
| --- | --- | --- |
| [小白一步步照抄版](docs/start/beginner.md) | 第 0 步清场、开号顺序、头 48 小时避坑与 7 步清单 | [claudesos.com/beginner/](https://claudesos.com/beginner/?utm_source=github&utm_medium=referral) |
| [Pro / Max / Ultra 与中转选型](docs/start/plans.md) | 4 大官方入口对比、订阅档位与合作方案透明对比 | [claudesos.com/start/](https://claudesos.com/start/?utm_source=github&utm_medium=referral) |
| [Claude Code 报错速查手册](docs/start/claude-code.md) | 403 / 429 假封号排查、`ANTHROPIC_*` 冲突、`localhost` 回调 | [claudesos.com/claude-code-errors/](https://claudesos.com/claude-code-errors/?utm_source=github&utm_medium=referral) |

### 网络与防泄漏
| 文档 | 核心内容 | 在线交互版 |
| --- | --- | --- |
| [住宅家宽 IP 选型与链式代理](docs/env/ip.md) | 3 档出口对比与 Clash/Mihomo `dialer-proxy` 双层配置 | [claudesos.com/ip/](https://claudesos.com/ip/?utm_source=github&utm_medium=referral) |
| [9 大美国 IP 检测工具天梯榜](docs/env/ip-check.md) | IPPure / TrustIP / Scamalytics / IPQS / BrowserLeaks 实测横评 | [claudesos.com/ip-check/](https://claudesos.com/ip-check/?utm_source=github&utm_medium=referral) |
| [为什么必开 Tun 并关闭 IPv6](docs/env/tun-ipv6.md) | 网页与终端分流漏连原理、Win/Mac 关闭路径与双栈验收 | [claudesos.com/tun-ipv6/](https://claudesos.com/tun-ipv6/?utm_source=github&utm_medium=referral) |

### 开号与订阅
| 文档 | 核心内容 | 在线交互版 |
| --- | --- | --- |
| [手机号验证与 Persona KYC 对策](docs/account/kyc-and-phone.md) | Stripe Radar 止损次数、非支持地区证件与触发核验区分 | [claudesos.com/kyc/](https://claudesos.com/kyc/?utm_source=github&utm_medium=referral) |
| [iPhone 美区 Apple ID 内购步骤](docs/account/ios-subscribe.md) | 美区账号内购最佳实践、免税州与 72h 苹果解锁排查 | [claudesos.com/ios-subscribe/](https://claudesos.com/ios-subscribe/?utm_source=github&utm_medium=referral) |
| [美区 Apple 礼品卡安全购买渠道](docs/account/gift-card.md) | 官方 Apple Store + Apple Pay 实操与黑卡连坐警示 | [claudesos.com/gift-card/](https://claudesos.com/gift-card/?utm_source=github&utm_medium=referral) |

### 封号急救与清场
| 文档 | 核心内容 | 在线交互版 |
| --- | --- | --- |
| [账号被封英文申诉模板与分诊](docs/recovery/appeal.md) | 假 403 / KYC / Disabled 分诊、`claude.ai/restricted` 数据导出 | [claudesos.com/appeal/](https://claudesos.com/appeal/?utm_source=github&utm_medium=referral) |
| [被封后 Apple 内购退款 5 步教程](docs/recovery/apple-refund.md) | `reportaproblem.apple.com` 退款步骤与资金退路参考 | [claudesos.com/apple-refund/](https://claudesos.com/apple-refund/?utm_source=github&utm_medium=referral) |
| [换新号前彻底清理本地残留命令](docs/recovery/cleanup.md) | 备份 `CLAUDE.md` / skills 后清理缓存与系统凭据 | [claudesos.com/cleanup/](https://claudesos.com/cleanup/?utm_source=github&utm_medium=referral) |

### 数据、案例与 FAQ
| 文档 | 核心内容 | 在线交互版 |
| --- | --- | --- |
| [一手依据、文献出处与统计边界](docs/data/sources.md) | Anthropic 官方条款、学术研究原文与样本边界说明 | [claudesos.com/sources/](https://claudesos.com/sources/?utm_source=github&utm_medium=referral) |
| [5 类典型正反案例复盘](docs/data/cases.md) | 假 403 误判、家宽解封、机房连坐与头 48h 乱切复盘 | [claudesos.com/cases/](https://claudesos.com/cases/?utm_source=github&utm_medium=referral) |
| [2024–2026 历次封号潮复盘](docs/data/ban-waves.md) | 历次大规模风控变化共性与 4 大常见误区辟谣 | [claudesos.com/ban-waves/](https://claudesos.com/ban-waves/?utm_source=github&utm_medium=referral) |
| [最新风控变化与更新日志](docs/data/changes.md) | 持续同步支付渠道、报错现象与工具升级动态 | [claudesos.com/changes/](https://claudesos.com/changes/?utm_source=github&utm_medium=referral) |

**热门问题（FAQ）：** [指纹浏览器风险实证](docs/faq/fingerprint-browser.md) · [注册弹手机验证处理](docs/faq/phone-verify.md) · [弹 KYC 与受限三态区分](docs/faq/kyc-triage.md) · [苹果 72 小时购买限制](docs/faq/apple-72h.md) · [美国流量卡特征](docs/faq/us-sim.md) · [多 Pro 轮换风险](docs/faq/pro-pool.md)

---

## 七、仓库结构

```text
claudesos/
├── doctor.py                 全平台只读本机诊断脚本（Win/macOS/Linux 零依赖）
├── lite/                     ClaudeSOS Lite v0.7 零虚拟机防泄漏桌面工作台
├── skills/claudesos/         Skill 定义（SKILL.md）与只读脚本（scripts/diagnose.py）
├── functions/api/            Cloudflare Pages Functions（/api/env-check · /api/mcp · /api/track）
├── assets/                   前端暖纸色样式（v21.css / editorial.css）、app.js、demo-v2.gif
├── docs/                     22 篇与官网同步的纯 Markdown 专题与 FAQ
├── AGENTS.md                 给 AI Agent 使用的检索路由表与安全红线
├── NOTICE.md                 推广返佣（AFF）透明披露与独立第三方声明
└── LICENSE                   文档 CC BY-NC-SA 4.0 + 工具脚本 MIT
```

---

## 八、反馈与开源协议

- **提交反馈**：如遇到报错变化或工具异常，请点击网站上的 **「复制给 AI / 群聊求助报告」** 脱敏后提 [GitHub Issue](https://github.com/jianhong180-netizen/claudesos/issues)（切勿贴出真实邮箱、API Key、Cookie 或完整公网 IP）。
- **开源协议**：文档采用 [CC BY-NC-SA 4.0](LICENSE) 开源（转载请注明出处 [claudesos.com](https://claudesos.com/)）；`doctor.py`、`lite/` 与 `skills/` 诊断代码采用 **MIT** 协议开源。
