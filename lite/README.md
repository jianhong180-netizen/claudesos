# ClaudeSOS Lite (v0.6)

零虚拟机、跨平台（Windows / macOS / Linux）的 Claude 账号环境隔离与防泄漏工作台。

与动辄数百 MB 的 QEMU / Linux 虚拟机方案不同，**ClaudeSOS Lite** 仅通过独立浏览器沙盒（`--user-data-dir`）、独立进程级 `mihomo` 端口（Fail-Closed 熔断）、DNS 零本地解析与独立 `CLAUDE_CONFIG_DIR` 实现进程与配置隔离——**不占虚拟机内存，Windows 免装发行版目录仅 ~19.6 MB**。

---

## 核心特性

1. **进程级独立代理 + 严格 Fail-Closed 熔断**
   - 直接读取本机 Clash Verge Rev / Mihomo 配置或手动 SOCKS5/HTTP，支持「单节点直连」与「中转 + 住宅出口双跳链路（`dialer-proxy`）」；
   - 创建容器即把节点完整配置保存为**不可变快照**，不因原 Clash 订阅重排下标而静默串线；
   - 内置纯 Python 标准库 YAML 解析器，无 `PyYAML` 也可完整解析服务器、端口、认证与 TLS 字段；
   - 独立 `mihomo` 进程与主控界面解耦存活（关闭主界面不会掐断已开启的浏览器），桌面快捷方式统一走 `--launch <id>`，**代理端口不可达时直接弹窗阻断，绝不回退本机裸连**。

2. **浏览器侧硬参数隔离 + 内核实测页 (`/browser_verify`)**
   - 启动隔离 Chrome / Edge 时强制注入：`--user-data-dir`、`--disable-quic`、`--host-resolver-rules="MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"`、`--enforce-webrtc-ip-permission-check` 与 `Preferences` 禁用非代理 UDP；
   - 内置 **`🧪 浏览器内实测自检`**：直接在隔离浏览器内通过真实 JS 检测 `RTCPeerConnection` STUN 候选 IP 泄漏、`Intl.DateTimeFormat` 时区对齐与浏览器真实外网 `fetch` 出口。

3. **多库交叉风控体检 + 宿主机真实污染揭露（不做虚假全绿）**
   - 出口 IP 并发交叉查询 `IPPure`、`ip-api`、`ipinfo` 与 Cloudflare Edge，不再只依赖单一评分库；
   - 宿主机扫描出 `ANTHROPIC_BASE_URL` / `ANTHROPIC_AUTH_TOKEN` 冲突变量、历史 `.claude` 缓存、默认出口仍是机房线路或系统时区未对齐时，均如实标黄提示（存在阻断项时默认锁定启动与快捷方式按钮）；
   - 提供**第 1 步一键备份到桌面后再清理宿主机残留**，以及 Windows / macOS 一键临时对齐出口时区与恢复北京时间。

---

## 快速使用

### 方式一：Windows 免装可执行版（无需 Python）
前往 [GitHub Releases](https://github.com/jianhong180-netizen/claudesos/releases) 下载 `ClaudeSOS_Lite_v0.6_OSS_win64.zip`，解压后双击 `ClaudeSOS_Lite.exe` 即可。

### 方式二：源码直接运行（Windows / macOS / Linux，纯 Python 3.10+ 标准库）
```bash
git clone https://github.com/jianhong180-netizen/claudesos.git
cd claudesos/lite
python3 claudesos_lite.py
```
- macOS 可直接赋予权限后双击 `启动_ClaudeSOS_Lite.command`；
- Windows 可双击 `启动_ClaudeSOS_Lite.bat`。
- 若本机未安装 Clash Verge Rev，第 2 步界面提供「一键下载官方 MetaCubeX mihomo 核心」到 `~/.claudesos-lite/bin`。

---

## 物理能力边界（诚实声明）

- 零虚拟机方案**只隔离浏览器 Cookie/存储、代理出口、DNS/WebRTC 与 CLI `CLAUDE_CONFIG_DIR` 环境变量**，**不会**虚拟化显卡 WebGL / Canvas / 字体清单等底层硬件指纹，也不接管未指定代理的桌面端客户端。
- 任何免费开源 IP 检测接口均无法覆盖 Anthropic 或 IPQS 私有风控黑名单，工具不承诺 100% 不封号。详情见 [claudesos.com](https://claudesos.com)。
