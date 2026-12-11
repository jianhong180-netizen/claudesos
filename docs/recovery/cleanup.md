# Claude 换新号前，如何彻底清理电脑与 Claude Code 本地残留？

旧号被封后如果不清场直接在同一台电脑登新号，本地缓存的会话凭据与设备标识极易把新号连带标记。换号前请按下面 3 步彻底清场。

> **在线交互版（含 3 秒浏览器自动体检与一键复制）：** [https://claudesos.com/cleanup/](https://claudesos.com/cleanup/)  
> **栏目：** 封号急救 · **最后核对：** 2026-12-10 · **统计边界与依据：** [sources.md](../data/sources.md)

---

## 零、最省事：发给 AI 助手自动帮你清环境（推荐小白）

不想自己一条条翻隐藏文件夹？把下面这段提示词直接发给 Codex / Cursor / Antigravity 等本地 AI 助手，它会先盘点待清理路径、帮你留出个人提示词/技能备份清单并征得你确认后执行清场：

**AI Auto-Cleanup Prompt**

```text
请帮我彻底清理本机上旧 Claude 账号的本地登录残留，防止我切换新账号时触发关联风控。
请按当前操作系统（macOS / Windows / Linux）执行以下步骤：
1. 检查并提醒我先完全退出 Claude 桌面端与所有正在运行的 Claude Code 终端进程；
2. 清删前先询问并备份我自定义的 CLAUDE.md、skills、commands 与 mcp 配置（不要把我自己写的提示词删丢）；
3. 定位并清理 Claude Code 授权与历史缓存（如 ~/.claude、~/.claude.json）以及 Claude 桌面端缓存目录（执行删除前先列出目录大小并让我确认）；
4. 检查环境变量中是否残留 ANTHROPIC_API_KEY / ANTHROPIC_AUTH_TOKEN / ANTHROPIC_BASE_URL，如有请提示我清理；
5. 最后给我一份浏览器 Cookie / 系统钥匙串（凭据管理器）手动核对清单。
```

## 一、清场前先备份：别误删自己的提示词与 MCP 配置！

换号清场的目的是清理**旧账号登录凭证（OAuth Token / Session / 设备缓存指纹）**，不是让你把几周攒下来的工程规范全部删光。删 `~/.claude` 目录前，先把下面这些纯本地自定义文件复制到桌面临时目录，换完新号再拷回去：

- 全局规范文件：`~/.claude/CLAUDE.md`
- 自定义指令 / 技能目录：`~/.claude/commands/`、`~/.claude/skills/`
- MCP 服务器配置（请先核对里面未写死旧账号 Token）：`~/.claude.json` 里的 `mcpServers` 段落或项目根目录的 `.mcp.json`

## 二、macOS / Linux 彻底清理步骤

先在菜单栏右键**完全退出 Claude 桌面端（Command + Q）**，并关掉所有开着 `claude` 的终端窗口，再运行以下命令：

**macOS / Linux Terminal**

```bash
pkill -f "Claude" 2>/dev/null || true
rm -rf ~/.claude ~/.claude.json
rm -rf ~/Library/Application\ Support/Claude
rm -rf ~/Library/Caches/com.anthropic.claudefordesktop
rm -rf ~/Library/Preferences/com.anthropic.claudefordesktop.plist
rm -rf ~/Library/Saved\ Application\ State/com.anthropic.claudefordesktop.savedState
```

## 三、Windows PowerShell 彻底清理步骤

先在右下角系统托盘右键彻底退出 Claude Desktop，并关掉所有正在跑 Claude Code 的 PowerShell / CMD 窗口（或用命令先强行结束进程），再运行：

**Windows PowerShell**

```powershell
Get-Process | Where-Object { $_.ProcessName -match 'Claude' } | Stop-Process -Force -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:USERPROFILE\.claude" -ErrorAction SilentlyContinue
Remove-Item -Force "$env:USERPROFILE\.claude.json" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:APPDATA\Claude" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:LOCALAPPDATA\AnthropicClaude" -ErrorAction SilentlyContinue
Get-ChildItem Env: | Where-Object { $_.Name -match 'ANTHROPIC' }
```

如果最后一行仍然打印出任何 `ANTHROPIC_*` 变量，请到 Windows「系统属性 → 环境变量」中删掉对应项目，避免新号一上线又被旧 API 变量干扰。

## 四、浏览器、系统凭据与手机 App 清场

- **Chrome / Edge 浏览器（二选一）：** ① 彻底清理指定站点数据：进入 `设置 → 隐私和安全 → 查看所有网站的权限和数据`，分别搜索 `claude.ai` 与 `anthropic.com` 并点击右侧删除图标（清空 Cookie、LocalStorage、IndexedDB）； ② **更干脆推荐：**直接点击浏览器右上角头像**新建一个全新的独立 Chrome Profile（个人资料）**，与被封旧号完全隔开。
- **系统凭据库：** • **macOS：**打开「钥匙串访问（Keychain Access）」，搜索 `claude` 与 `anthropic`，删除旧凭据； • **Windows：**打开控制面板「凭据管理器（Credential Manager）→ Windows 凭据」，在普通凭据中检查并删除含 `claude` 或 `anthropic` 的条目。
- **iPhone / Android 手机端：**如果这台手机的 Claude App 曾登过被封号，先卸载 App 并重启设备，切入全新 [纯净住宅家宽](../env/ip.md) 后再重新从 App Store 下载登录新号。

## 五、清场完成后如何验收？

- 1. 网络先换新 **硬要求：**严禁用导致上个号被封的同一个脏 IP / 共享机场继续登新号，换用新的 [纯净住宅家宽出口](../env/ip.md) 且确认已 [开 Tun、关 IPv6](../env/tun-ipv6.md)。
- 2. 终端查冷启动 在终端输入 `claude`，应直接弹出全新的官方 OAuth 登录向导，而不是自动报错旧账号 disabled 或走串第三方接口。
- 3. 网页查未登录 在干净的浏览器 Profile 打开 `https://claude.ai`，确认处于彻底未登录的首页欢迎界面再授权新账号。

---

📎 **在线原文与工具：** [https://claudesos.com/cleanup/](https://claudesos.com/cleanup/) · **免登录 MCP：** `https://claudesos.com/api/mcp` · [返回文档总目录](../../README.md)
