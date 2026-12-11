# Claude Code 常见报错（403 / 429 / 代理不一致）速查手册

很多程序员浏览器里开着家宽代理，但终端里的 Claude Code 却走的是系统直连或另一个机场节点——同一账号同时从两个国家 IP 请求，是开发者封号的头号诱因。

> **在线交互版（含 3 秒浏览器自动体检与一键复制）：** [https://claudesos.com/claude-code-errors/](https://claudesos.com/claude-code-errors/)  
> **栏目：** 快速开始 · **最后核对：** 2026-12-10 · **统计边界与依据：** [sources.md](../data/sources.md)

---

## 一、先分清原因：网页能用但终端报错，90% 不是被封号

很多刚用上 Claude Pro/Max 的开发者会遇到一个经典怪象：浏览器里 `claude.ai` 聊得飞起，一开命令行 Claude Code 就弹 `403`、`401` 或陷入无限 `/login` 循环。实测下来，这类问题九成以上与封号无关，而是本地环境变量残留、系统代理只管浏览器不管终端、或者 OAuth 回环回调（`localhost`）被代理劫持。

## 二、安装与首次 OAuth 登录避坑

### 1. 安装方式推荐

- **优先原生安装（推荐）：**macOS/Linux 用 `curl -fsSL https://claude.ai/install.sh | bash`，Windows PowerShell 用 `irm https://claude.ai/install.ps1 | iex`。原生单文件不依赖本地 Node.js 版本，升级干净。
- **注意清理多版本冲突：**如果之前用 `npm install -g @anthropic-ai/claude-code` 装过一版，又装了原生版，`which claude` / `where.exe claude` 可能会指回旧版二进制，建议卸载仅保留一套。

### 2. 必加：防止首次 `/login` 卡死的代理绕过白名单

在终端首次授权 Pro/Max 账号时，Claude Code 会在本机启动一个临时回调端口（如 `http://localhost:54321/callback`），等浏览器完成登录验证后把 Token 回传给终端。**如果你开了全局 Tun 代理但没绕过本地地址，浏览器回传请求会被送到海外节点，导致页面显示授权成功、终端却一直卡死或报超时。**

在你的代理客户端「Bypass / 绕过列表 / skip-proxy」里确认包含以下地址：

**Proxy Bypass Whitelist**

```text
localhost, 127.0.0.1, ::1, *.local
```

## 三、5 分钟终端全链路排查 4 步（按顺序排）

- 第 1 步 · 查官方状态 突然全员报 403 / 529 / 登录转圈时，第一反应不是折腾电脑，而是先看 `status.claude.com`，排除 Anthropic 认证节点或 Cloudflare 临时全局波动。
- 第 2 步 · 查环境变量走串 在 Claude Code 里输入 `/status`，如果里面出现自定义 API / Third-party 字样，或报 `Request Not Allowed`，说明你电脑以前配过第三方中转或旧 Key 变量，系统优先读取了它们而忽略 Pro/Max 订阅。用下方命令一键排查清除。
- 第 3 步 · 核对双栈真实出口 终端运行下方的 IPv4 + IPv6 检测命令，确保 IPv4 出口与浏览器里的美国纯净家宽完全一致，且 IPv6 返回超时/无法连接（不能走国内公网 IPv6 直连）。
- 第 4 步 · 验证干净新会话 如果只有跑 `claude --resume` 时报错，说明历史会话缓存了旧的认证上下文。直接新建一个空白目录测试运行 `claude` 看是否恢复。

### 常用排查与清变量命令（macOS / Linux & Windows）

**1. 查清环境变量与终端双栈出口 (macOS / Linux)**

```bash
env | grep -iE 'ANTHROPIC|HTTP_PROXY|HTTPS_PROXY'
unset ANTHROPIC_API_KEY ANTHROPIC_AUTH_TOKEN ANTHROPIC_BASE_URL
curl -4 -s https://ipinfo.io/json
curl -6 -m 5 https://ipinfo.io/json || echo "IPv6 已阻断(安全)"
```

**2. 查清环境变量与终端双栈出口 (Windows PowerShell)**

```powershell
Get-ChildItem Env: | Where-Object { $_.Name -match 'ANTHROPIC|PROXY' }
Remove-Item Env:ANTHROPIC_API_KEY, Env:ANTHROPIC_AUTH_TOKEN, Env:ANTHROPIC_BASE_URL -ErrorAction SilentlyContinue
curl.exe -4 -s https://ipinfo.io/json
curl.exe -6 -m 5 https://ipinfo.io/json
```

提示：上述 `unset` / `Remove-Item Env:` 仅对当前终端窗口生效。如果新开窗口变量又回来了，请检查 macOS/Linux 的 `~/.zshrc`、`~/.bashrc` 或 Windows 的「编辑系统环境变量」永久删除对应条目。

## 四、高频 HTTP 错误码与报错速查表（2026-12-11 更新）

| 错误表现 / 状态码 | 最常见根因 | 立即处理对策 |
| --- | --- | --- |
| `403 Attention Required` / Cloudflare 拦截页 | 机房 / 公共代理 IP 被 Cloudflare 拉黑，或官方节点临时故障 | 先看 `status.claude.com`；确认非平台故障后切换到纯净 [住宅家宽](../env/ip.md) |
| `403 Request Not Allowed` / 无法验证订阅 | 残留 `ANTHROPIC_API_KEY` 或 `ANTHROPIC_BASE_URL` 覆盖登录 | 按上文检查并清除环境变量，再执行 `/logout` 后重新 `/login` |
| `403 Forbidden / Region Not Supported` | 终端没走代理（未开 Tun），或公网 IPv6 绕过代理直连 | 按 [Tun + IPv6 防漏配置](../env/tun-ipv6.md) 打开虚拟网卡并关闭系统 IPv6 |
| `401 Unauthorized` / 无限循环 `/login` | `localhost` 回调被代理拦截、凭证损坏或 `--resume` 加载过期 Token | 将 `localhost, 127.0.0.1, ::1` 加入代理绕过列表，重开全新会话登录 |
| `429 Too Many Requests` | ① 5 小时滚动窗口额度用尽；② 共享代理 IP 被他人高频请求连带限流 | 共享 IP 换独享家宽；若属自身消耗过快，优化对话体积或升级 [Max 档位](plans.md) |
| `529 Overloaded` | Anthropic 高峰期算力临时过载 | 官方服务侧波动，与账号风控无关，稍等几分钟重试即可 |

## 五、防爆 5 小时额度：可复制的 `CLAUDE.md` 省流模板

Pro 档位跑代码之所以容易撞 5 小时上限，通常不是提问次数太多，而是每次发消息都附带了超大文件搜索或几十轮陈旧上下文。养成两个习惯可以显著延长续航：切换不同需求前果断跑 `/clear`，长任务中间适时 `/compact`，并在项目根目录放一个精简的 `CLAUDE.md` 约束读取范围：

**项目根目录 CLAUDE.md 省流参考模板**

```text
# Project Guardrails (Token Saving)
- Before reading large files, locate target functions via grep/rg first and read only necessary line ranges.
- Never inspect node_modules, dist, build, .next, .git, or lockfiles unless explicitly requested.
- Keep responses concise. When modifying code, edit only the relevant module and run targeted tests rather than full-repo scans.
```

---

📎 **在线原文与工具：** [https://claudesos.com/claude-code-errors/](https://claudesos.com/claude-code-errors/) · **免登录 MCP：** `https://claudesos.com/api/mcp` · [返回文档总目录](../../README.md)
