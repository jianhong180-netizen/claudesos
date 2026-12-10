#!/usr/bin/env python3
"""ClaudeSOS Friendly Read-Only Environment Diagnostic (Aligned with claudesos.com Risk Index)."""

from __future__ import annotations

import json
import os
import platform
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

DATACENTER_KEYWORDS = (
    "gthost",
    "digitalocean",
    "vultr",
    "amazon",
    "aws",
    "google",
    "alibaba",
    "aliyun",
    "tencent",
    "bandwagon",
    "it7",
    "dmit",
    "hetzner",
    "ovh",
    "linode",
    "akamai",
    "cloudflare",
    "choopa",
    "hosting",
    "datacenter",
    "data center",
    "cloud",
    "server",
    "vps",
    "leaseweb",
    "contabo",
    "oracle",
    "microsoft",
    "azure",
    "racknerd",
    "zenlayer",
    "cogent",
    "m247",
    "datacamp",
)


def run_cmd(cmd: list[str], timeout: int = 8) -> tuple[int, str]:
    try:
        proc = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=timeout,
        )
        return proc.returncode, (proc.stdout or "").strip()
    except Exception:
        return -1, ""


def mask_ip(ip: str) -> str:
    parts = ip.split(".")
    if len(parts) == 4:
        return f"{parts[0]}.{parts[1]}.*.*"
    return ip


def check_ipv4() -> dict:
    curl_bin = "curl.exe" if platform.system() == "Windows" else "curl"
    code, out = run_cmd([curl_bin, "-4", "-s", "-m", "8", "https://ipinfo.io/json"], timeout=10)
    data = None
    if code == 0 and out.startswith("{"):
        try:
            data = json.loads(out)
        except Exception:
            data = None
    if data is None:
        try:
            with urllib.request.urlopen("https://ipinfo.io/json", timeout=8) as resp:
                data = json.loads(resp.read().decode("utf-8", errors="replace"))
        except Exception:
            data = None

    if not data:
        return {
            "status": "🔴 连不上外网",
            "risk": 40,
            "summary": "终端没能连上测速节点（超时或无网络）",
            "plain": "终端暂时出不去，打开 Claude Code 很可能会直接报错",
            "is_dc": False,
            "org": "",
        }

    ip = mask_ip(data.get("ip", "未知"))
    country = data.get("country", "未知")
    city = data.get("city", "")
    org = data.get("org", "未知运营商")
    org_short = re.sub(r"^AS\d+\s*", "", org).strip() or org
    is_dc = any(kw in org.lower() for kw in DATACENTER_KEYWORDS)
    loc = f"{country}" + (f" · {city}" if city else "")

    if is_dc:
        return {
            "status": "🟡 机房线路（+22）",
            "risk": 22,
            "summary": f"{loc}（{org_short} 机房，IP `{ip}`）",
            "plain": "轻度用还行，但注册新号或重度写代码比家庭宽带更容易弹验证",
            "is_dc": True,
            "org": org_short,
        }

    return {
        "status": "🟢 干净宽带（+5）",
        "risk": 5,
        "summary": f"{loc}（{org_short}，IP `{ip}`）",
        "plain": "不是常见云机房 IP，整体比较稳，建议偶尔复查一次纯净度",
        "is_dc": False,
        "org": org_short,
    }


def check_ipv6() -> dict:
    curl_bin = "curl.exe" if platform.system() == "Windows" else "curl"
    code, out = run_cmd([curl_bin, "-6", "-s", "-m", "4", "https://api64.ipify.org"], timeout=6)
    if code == 0 and ":" in out and len(out) <= 64:
        return {
            "status": "🔴 漏了 IPv6（+28）",
            "risk": 28,
            "summary": "检测到公网 IPv6 直连（已隐藏完整地址）",
            "plain": "容易偷偷绕过代理直连，导致网页和终端出口打架，建议马上关掉",
            "has_ipv6": True,
        }
    return {
        "status": "🟢 已堵住（+0）",
        "risk": 0,
        "summary": "未检测到公网 IPv6 泄漏",
        "plain": "不会偷偷走 IPv6 裸连，防漏这项过关",
        "has_ipv6": False,
    }


def check_tun() -> dict:
    system = platform.system()
    adapters: list[str] = []
    if system == "Windows":
        ps_cmd = (
            "Get-NetAdapter | Where-Object { $_.Status -eq 'Up' -and "
            "($_.InterfaceDescription -match 'Tun|Wintun|Clash|Mihomo|Surge|Sing|TAP|WireGuard' "
            "-or $_.Name -match 'Tun|Meta|Mihomo|Clash|utun|WireGuard') } "
            "| Select-Object -ExpandProperty Name"
        )
        code, out = run_cmd(["powershell", "-NoProfile", "-Command", ps_cmd], timeout=8)
        if code == 0 and out:
            adapters = [line.strip() for line in out.splitlines() if line.strip()]
    else:
        code, out = run_cmd(["ifconfig"], timeout=6)
        if code == 0 and out:
            for line in out.splitlines():
                m = re.match(r"^(utun\d+|tun\d+|wg\d+):", line)
                if m:
                    adapters.append(m.group(1))

    if adapters:
        names = "、".join(f"`{a}`" for a in adapters[:2])
        return {
            "status": "🟢 已开启（+0）",
            "risk": 0,
            "summary": f"虚拟网卡运行中（{names}）",
            "plain": "代理已接管终端流量，不会出现网页能用但命令行连不上的情况",
            "has_tun": True,
        }
    return {
        "status": "🟡 未开启（+22）",
        "risk": 22,
        "summary": "没检测到 Tun 虚拟网卡",
        "plain": "只开浏览器代理时，Claude Code 终端很容易连不上或报地区错误",
        "has_tun": False,
    }


def check_env_vars() -> dict:
    # Strictly inspect variable NAMES only. Never read or print any secret/token values.
    keys = sorted(
        k
        for k in os.environ.keys()
        if re.search(r"(ANTHROPIC|CLAUDE|HTTP_PROXY|HTTPS_PROXY|ALL_PROXY)", k, re.IGNORECASE)
    )
    conflict_keys = [
        k for k in keys if k.upper() in ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "ANTHROPIC_BASE_URL")
    ]
    if conflict_keys:
        listed = "、".join(f"`{k}`" for k in conflict_keys)
        return {
            "status": "🟡 通道走串（+12）",
            "risk": 12,
            "summary": f"终端配了第三方接口变量（{listed}，已保护密钥）",
            "plain": "现在开 Claude Code 会优先走自定义接口，不会走官方 Pro/Max 会员",
            "conflict_keys": conflict_keys,
        }
    return {
        "status": "🟢 无冲突（+0）",
        "risk": 0,
        "summary": "没有第三方 API 覆盖配置",
        "plain": "打开 Claude Code 会正常走你的官方会员账号",
        "conflict_keys": [],
    }


def check_local_cache() -> dict:
    home = Path.home()
    system = platform.system()
    candidates = [home / ".claude", home / ".claude.json"]
    if system == "Windows":
        appdata = os.environ.get("APPDATA")
        localappdata = os.environ.get("LOCALAPPDATA")
        if appdata:
            candidates.append(Path(appdata) / "Claude")
        if localappdata:
            candidates.append(Path(localappdata) / "AnthropicClaude")
    elif system == "Darwin":
        candidates.append(home / "Library" / "Application Support" / "Claude")
    else:
        candidates.append(home / ".config" / "Claude")

    found = [str(p) for p in candidates if p.exists()]
    if found:
        return {
            "status": "🔵 已有记录（+4）",
            "risk": 4,
            "summary": f"找到 {len(found)} 处本地历史记录",
            "plain": "继续用老号完全不用动；只有准备换新号时才需要先清干净",
            "found": found,
        }
    return {
        "status": "🟢 全新干净（+0）",
        "risk": 0,
        "summary": "没有旧号缓存残留",
        "plain": "干干净净，直接登新号也不会串号",
        "found": [],
    }


def make_bar(risk: int) -> str:
    filled = round(risk / 10)
    return "█" * filled + "░" * (10 - filled)


def main() -> None:
    is_win = platform.system() == "Windows"
    ipv4 = check_ipv4()
    ipv6 = check_ipv6()
    tun = check_tun()
    env = check_env_vars()
    cache = check_local_cache()

    risk = min(100, max(0, ipv4["risk"] + ipv6["risk"] + tun["risk"] + env["risk"] + cache["risk"]))
    bar = make_bar(risk)

    # Exact same 3 tiers as https://claudesos.com/ (app.js: >=55 高危封号区, >=25 中风险区, <25 较稳健)
    if risk >= 55:
        badge = "🔴 高危封号区（建议先修复再登主力号）"
    elif risk >= 25:
        badge = "🟡 中风险区（能正常用，顺手调几处可压进 25 分以内）"
    else:
        badge = "🟢 较稳健（已覆盖核心防封要点，保持固定链路即可）"

    print(f"## 🛡️ ClaudeSOS 本机环境体检 · 参考风控指数：**{risk} / 100**（越低越稳）")
    print(f"> 📊 风险刻度：`{bar} {risk}` ｜ 评级：**{badge}**")
    print("> 🎯 与 [claudesos.com](https://claudesos.com/) 同口径：`<25 🟢 较稳健` ｜ `25–54 🟡 中风险区` ｜ `≥55 🔴 高危封号区`\n")

    print("### 📋 5 项实测一眼看懂")
    print("| 体检项目 | 风险项 | 测出来的现状 | 大白话说明 |")
    print("| :--- | :--- | :--- | :--- |")
    print(f"| 🌐 网络线路 | {ipv4['status']} | {ipv4['summary']} | {ipv4['plain']} |")
    print(f"| 🛡️ IPv6 防漏 | {ipv6['status']} | {ipv6['summary']} | {ipv6['plain']} |")
    print(f"| 🚀 代理接管 | {tun['status']} | {tun['summary']} | {tun['plain']} |")
    print(f"| 🔑 登录通道 | {env['status']} | {env['summary']} | {env['plain']} |")
    print(f"| 🧹 本地记录 | {cache['status']} | {cache['summary']} | {cache['plain']} |\n")

    print("### 💡 把风控指数压低的几个顺手动作（照做就行）")
    step_icons = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣"]
    tips: list[str] = []

    if ipv6["has_ipv6"]:
        if is_win:
            guide = "打开电脑「控制面板 → 网络连接 → 右键当前网卡属性」，把 **TCP/IPv6** 前面的勾取消掉，并在代理软件里关闭 IPv6。"
        else:
            guide = "打开系统网络设置，把 IPv6 改成关闭或仅本地链路，并在代理软件里关掉 IPv6。"
        tips.append(f"**先把 IPv6 关掉（可立降 28 分）**：{guide}（图文步骤：`https://claudesos.com/tun-ipv6/`）")

    if not tun["has_tun"]:
        tips.append(
            "**打开代理软件的 Tun 模式（可立降 22 分）**：在 Clash Verge / Mihomo / Surge 里把 `Tun 模式` 开关打开，这样命令行和浏览器才能走同一条稳线路（图文：`https://claudesos.com/tun-ipv6/`）。"
        )

    if env["conflict_keys"]:
        if is_win:
            cmd = "Remove-Item Env:ANTHROPIC_BASE_URL, Env:ANTHROPIC_AUTH_TOKEN, Env:ANTHROPIC_API_KEY -ErrorAction SilentlyContinue"
        else:
            cmd = "unset ANTHROPIC_BASE_URL ANTHROPIC_AUTH_TOKEN ANTHROPIC_API_KEY"
        tips.append(
            "**确认你要用官方会员还是中转接口（清理可降 12 分）**：\n"
            "  - 如果想用你自己的 **Claude Pro / Max 官方会员**，先在终端粘贴下面这行命令清掉临时变量，再打开 `claude` 输入 `/status` 确认：\n"
            f"    ```powershell\n    {cmd}\n    ```\n"
            "  - 如果你本来就是要走第三方中转 API，那就保持不动即可（排障指南：`https://claudesos.com/claude-code-errors/`）。"
        )

    if ipv4["is_dc"]:
        tips.append(
            f"**给当前机房 IP 做个 30 秒纯净度复核（换住宅家宽可降 17 分）**：你现在走的是 `{ipv4['org']}` 机房线路，平时轻度用还行；如果是主力号或准备开新号，建议换**低欺诈分的固定住宅宽带**。顺手用这 3 步免费查一下当前 IP 干不干净：\n"
            "  - 先查 `https://ippure.com` 和 `https://trustip.org`（看有没有被标成机房/代理）\n"
            "  - 再查 `https://scamalytics.com` 和 `https://ipqualityscore.com`（看欺诈分低不低，别只看 Ping0）\n"
            "  - 完整 9 大验 IP 工具天梯榜：`https://claudesos.com/ip-check/`"
        )

    if cache["found"]:
        tips.append(
            "**老号不用清，换新号再清场**：继续用当前账号完全不用删缓存；只有准备换新号登录前，再照着一键清场指南清理干净就行（`https://claudesos.com/cleanup/`）。"
        )

    if not tips:
        tips.append(
            "**保持现在这套配置就行**：平时尽量固定同一条线路，别频繁切节点。收藏一份小白 7 步自检清单备用：`https://claudesos.com/beginner/`"
        )

    for idx, tip in enumerate(tips):
        icon = step_icons[idx] if idx < len(step_icons) else "👉"
        print(f"{icon} {tip}")

    print("\n### 💬 接下来你想先搞定哪一步？直接回个数字就行：")
    print("- **1️⃣** 帮我把 Claude Code 切回官方会员 / 排查 403 或连不上")
    print("- **2️⃣** 教我怎么挑更稳的线路，或者怎么交叉检测 IP 干不干净")
    print("- **3️⃣** 我准备换新号，带我安全备份并清理本地旧号残留")
    print("- **4️⃣** 我账号刚被封 / 弹验证了，帮我写英文申诉信或办 Apple 退款")
    print("\n> 📚 完整在线 30 秒风控诊断与持续更新的实战手册：`https://claudesos.com/`")


if __name__ == "__main__":
    main()
