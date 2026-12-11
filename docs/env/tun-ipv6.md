# 为什么使用 Claude 必须开启 Tun 模式并关闭 IPv6？

很多人花钱买了纯净住宅家宽却依然被封，排查下来 80% 都栽在两个细节上：没开 Tun 模式，或者忘了关 IPv6。

> **在线交互版（含 3 秒浏览器自动体检与一键复制）：** [https://claudesos.com/tun-ipv6/](https://claudesos.com/tun-ipv6/)  
> **栏目：** 网络与环境 · **最后核对：** 2026-12-10 · **统计边界与依据：** [sources.md](../data/sources.md)

---

## 一、为什么普通系统代理保不住 Claude Code 与桌面端？

绝大多数用户买完住宅家宽后，只在代理客户端里点亮了「系统代理（System Proxy / HTTP Proxy）」。然而系统代理是一种「靠软件自觉遵守」的机制：Chrome 会主动读取它，但 **Claude Code CLI（终端命令行）、Electron 桌面端的某些后台子进程、TLS 心跳及崩溃上报请求** 往往直接忽略系统代理，从你的本地物理网卡裸奔发出，瞬间露出真实归属地。

开启 **Tun 模式（虚拟网卡）** 后，代理软件会在操作系统网络三层接管所有进出 IP 数据包。不管终端工具还是后台子进程认不认环境变量，统统必须先经过 Tun 虚拟网卡进入你配置好的 [纯净住宅家宽出口](ip.md)。

## 二、国内宽带的隐形炸弹：公网 IPv6 双栈直连

三大运营商如今的家庭宽带与手机 4G/5G 热点，普遍默认分配真实公网 IPv6（如 `2408:`、`2409:`、`240e:` 开头）。同时，大多数代理节点与住宅家宽链路仅接管 IPv4 流量，或节点本身没有开启 IPv6 转发。

按照现代系统的双栈优先（Happy Eyeballs）策略，只要 `claude.ai` 返回了 AAAA 解析记录且本机有公网 IPv6，流量就会**直接绕过代理用本地 IPv6 裸连 Anthropic 服务器**——结果就是前一秒网页还是美国加州家宽，下一秒 API 请求从广东电信或北京联通 IPv6 发出，轻则 `403 Region Not Supported`，重则直接触发异地异常风控。

## 三、Windows 与 macOS 关闭公网 IPv6 具体路径

- Windows 10 / 11 打开 **控制面板 → 网络和 Internet → 网络连接（或运行 `ncpa.cpl`）** → 右键当前联网网卡（WLAN 或以太网）→ **属性** → 找到并取消勾选 **「Internet 协议版本 6 (TCP/IPv6)」** → 确定保存。
- macOS 系统设置 打开 **系统设置 → 网络** → 点开当前连接的 Wi-Fi 或以太网 → 点击 **详细信息 → TCP/IP** → 将「配置 IPv6」改为 **「仅本地链接（Link-local only）」** → 好。
- macOS 终端快捷方式 如果不使用图形界面，可在终端运行 `networksetup -setv6off "Wi-Fi"` 关闭无线网卡 IPv6（有线网卡把引号内换成实际名称，可用 `networksetup -listallnetworkservices` 查看）。

## 四、Clash Verge / Mihomo 防漏核心配置片段

在支持 Tun 模式的代理内核（如 Clash Verge Rev / Mihomo / Shadowrocket / Surge）中，务必同时满足 4 个要点：开启 Tun 接管、在配置文件内显式禁用 `ipv6: false`、开启 `strict-route` 防止分流漏网、并且放行本机回环地址以免卡住 Claude Code 首次登录的 `localhost` 回调。

**Mihomo / Clash Verge 防漏配置核心字段参考**

```yaml
ipv6: false

tun:
  enable: true
  stack: system # Windows/macOS 若遇兼容性问题可改用 mixed
  auto-route: true
  auto-detect-interface: true
  strict-route: true # 防止绕过虚拟网卡泄漏

dns:
  enable: true
  ipv6: false
  enhanced-mode: fake-ip
```

注：同时确认代理软件的绕过列表（Bypass / skip-proxy）中保留 `localhost, 127.0.0.1, ::1, *.local`，防止终端 OAuth 登录回跳被阻断（详见 [Claude Code 报错排查](../start/claude-code.md)）。

## 五、Kill Switch 原则与上线前 3 步验收

1. **守住「断网不重连」原则（Kill Switch）：**当家宽或中转节点临时掉线时，千万不要为了赶进度先关闭 Tun 或开着直连状态切回页面刷新。如果代理客户端有「禁用系统直连 / 严格路由」开关建议开启；断网时直接停用 Claude 会话等待线路恢复。
2. **浏览器查 WebRTC 与 DNS：**打开 [IP 检测工具天梯榜](ip-check.md) 里的 BrowserLeaks，确认 WebRTC Public IP 与 DNS 服务器列表里全程没有任何国内真实 IP 出现。
3. **终端双栈验证：**打开终端同时运行下面两条命令（IPv4 必须显示美国住宅家宽，IPv6 必须超时阻断）：

**终端 IPv4 / IPv6 防漏验收命令**

```bash
curl -4 -s https://ipinfo.io/json
curl -6 -m 5 https://ipinfo.io/json || echo "IPv6 已阻断(安全)"
```

---

📎 **在线原文与工具：** [https://claudesos.com/tun-ipv6/](https://claudesos.com/tun-ipv6/) · **免登录 MCP：** `https://claudesos.com/api/mcp` · [返回文档总目录](../../README.md)
