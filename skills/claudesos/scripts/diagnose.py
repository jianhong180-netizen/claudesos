#!/usr/bin/env python3
"""ClaudeSOS Strict Read-Only Environment Diagnostic (Never Auto-Passes Unverified Nodes or Cached Devices)."""

from __future__ import annotations

import concurrent.futures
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

UNSUPPORTED_COUNTRIES = {"CN", "HK", "MO", "RU", "BY", "IR", "KP", "CU", "SY", "VE"}

DATACENTER_KEYWORDS = (
    "gthost",
    "digitalocean",
    "vultr",
    "amazon",
    "aws",
    "google cloud",
    "gcp",
    "alibaba",
    "aliyun",
    "tencent",
    "bandwagon",
    "bwh",
    "it7",
    "dmit",
    "hetzner",
    "ovh",
    "linode",
    "akamai",
    "cloudflare",
    "warp",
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
    "psychz",
    "multacom",
    "sharktech",
    "eonix",
    "quadranet",
    "packethub",
    "tzulo",
    "xtom",
    "cera",
    "netcup",
    "scaleway",
    "kamatera",
    "akari",
    "misaka",
    "virmach",
    "cloudcone",
    "hostdare",
    "buyvm",
    "frantech",
    "reliablesite",
    "hivelocity",
    "fdcservers",
    "hostinger",
    "fastly",
    "colo",
    "cdn",
)

RESIDENTIAL_ISP_KEYWORDS = (
    "at&t",
    "att ",
    "comcast",
    "xfinity",
    "verizon",
    "charter",
    "spectrum",
    "t-mobile",
    "frontier",
    "cox ",
    "centurylink",
    "lumen",
    "sonic",
    "optimum",
    "altice",
    "windstream",
    "starry",
    "google fiber",
    "cablevision",
    "mediacom",
    "rogers",
    "bell canada",
    "telus",
    "ntt",
    "kddi",
    "softbank",
    "british telecommunications",
    "virgin media",
    "sky uk",
    "deutsche telekom",
    "orange",
    "vodafone",
    "singtel",
    "starhub",
    "chunghwa",
    "hinet",
    "kt ",
    "sk broadband",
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


def fetch_json(url: str, timeout: int = 5) -> dict | None:
    curl_bin = "curl.exe" if platform.system() == "Windows" else "curl"
    code, out = run_cmd([curl_bin, "-4", "-s", "-m", str(timeout), url], timeout=timeout + 2)
    if code == 0 and out.startswith("{"):
        try:
            return json.loads(out)
        except Exception:
            pass
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8", errors="replace"))
    except Exception:
        return None


def mask_ip(ip: str) -> str:
    parts = ip.split(".")
    if len(parts) == 4:
        return f"{parts[0]}.{parts[1]}.*.*"
    return ip


def check_ipv4() -> dict:
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        f_ipinfo = pool.submit(fetch_json, "https://ipinfo.io/json", 6)
        f_edge = pool.submit(fetch_json, "https://claudesos.com/api/env-check", 6)
        f_ipapi = pool.submit(
            fetch_json,
            "http://ip-api.com/json/?fields=status,countryCode,city,isp,org,as,proxy,hosting",
            5,
        )
        ipinfo = f_ipinfo.result()
        edge = f_edge.result()
        ipapi = f_ipapi.result()

    if not ipinfo and not edge:
        return {
            "status": "🔴 连不上外网（+45）",
            "risk": 45,
            "summary": "终端没能连上测速节点（超时或无网络）",
            "plain": "终端暂时出不去，打开 Claude Code 很可能会直接报错",
            "is_dc": False,
            "is_unsupported": False,
            "is_unverified": True,
            "org": "",
        }

    ip = mask_ip((ipinfo or {}).get("ip") or (edge or {}).get("maskedIp") or "未知")
    country = (
        (ipinfo or {}).get("country")
        or (edge or {}).get("country")
        or (ipapi or {}).get("countryCode")
        or ""
    ).upper()
    city = (ipinfo or {}).get("city") or (edge or {}).get("city") or (ipapi or {}).get("city") or ""

    org_raw = " | ".join(
        filter(
            None,
            [
                (ipinfo or {}).get("org", ""),
                (edge or {}).get("asOrganization", ""),
                (ipapi or {}).get("org", ""),
                (ipapi or {}).get("isp", ""),
            ],
        )
    )
    primary_org = (ipinfo or {}).get("org") or (edge or {}).get("asOrganization") or "未知运营商"
    org_short = re.sub(r"^AS\d+\s*", "", primary_org).strip() or primary_org
    loc = f"{country or '未知'}" + (f" · {city}" if city else "")

    # 1. Hard gate: unsupported countries (CN / HK / MO / RU etc.)
    if not country or country in UNSUPPORTED_COUNTRIES:
        return {
            "status": "🔴 非支持地区（+45）",
            "risk": 45,
            "summary": f"{loc}（{org_short}，IP `{ip}`）",
            "plain": "出口不在 Claude 官方支持地区列表中，注册与登录极易被拦或弹人脸核验",
            "is_dc": True,
            "is_unsupported": True,
            "is_unverified": True,
            "org": org_short,
        }

    # 2. Strict Datacenter / Proxy / Hosting detection across all 3 feeds
    lower_all = org_raw.lower()
    is_dc_kw = any(kw in lower_all for kw in DATACENTER_KEYWORDS)
    is_ipapi_flagged = bool((ipapi or {}).get("proxy") or (ipapi or {}).get("hosting"))
    is_edge_dc = (edge or {}).get("networkType") == "datacenter"

    if is_dc_kw or is_ipapi_flagged or is_edge_dc:
        return {
            "status": "🔴 机房 / 代理 ASN（+32）",
            "risk": 32,
            "summary": f"{loc}（{org_short}，IP `{ip}`）",
            "plain": "判定为数据中心或代理主机线路，开新号和绑卡阶段非常容易弹手机或人脸 KYC",
            "is_dc": True,
            "is_unsupported": False,
            "is_unverified": True,
            "org": org_short,
        }

    # 3. Verified residential/mobile ISP whitelist (still capped conservatively at +12, never +0!)
    is_known_isp = any(kw in lower_all for kw in RESIDENTIAL_ISP_KEYWORDS) or (
        (edge or {}).get("networkType") == "isp_likely"
    )
    if is_known_isp:
        return {
            "status": "🟡 宽带 ASN 初筛（+12）",
            "risk": 12,
            "summary": f"{loc}（{org_short}，IP `{ip}`）",
            "plain": "ASN 属于常见电信/家用宽带库，但本机脚本查不到多人共享度与欺诈分，开新号前务必再用 IPPure/IPQS 核实",
            "is_dc": False,
            "is_unsupported": False,
            "is_unverified": False,
            "org": org_short,
        }

    # 4. Strict fallback: Unknown ASN is NOT treated as clean residential!
    return {
        "status": "🟡 未确认家宽 ASN（+24）",
        "risk": 24,
        "summary": f"{loc}（{org_short}，IP `{ip}`）",
        "plain": "未能匹配主流家用宽带 ASN，很可能是小众机房、商宽或多人共享落地；未做 IPPure/IPQS 复核前不建议开新号",
        "is_dc": False,
        "is_unsupported": False,
        "is_unverified": True,
        "org": org_short,
    }


def check_ipv6() -> dict:
    curl_bin = "curl.exe" if platform.system() == "Windows" else "curl"
    code, out = run_cmd([curl_bin, "-6", "-s", "-m", "4", "https://api64.ipify.org"], timeout=6)
    if code == 0 and ":" in out and len(out) <= 64:
        return {
            "status": "🔴 漏了 IPv6（+30）",
            "risk": 30,
            "summary": "检测到公网 IPv6 直连（已隐藏完整地址）",
            "plain": "会直接绕过代理走本地宽带暴露真实归属地，导致网页和终端出口打架",
            "has_ipv6": True,
        }
    return {
        "status": "🟢 已堵住（+0）",
        "risk": 0,
        "summary": "未检测到公网 IPv6 泄漏",
        "plain": "未走公网 IPv6 裸连，终端 IPv6 旁路风险已排除",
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
            "plain": "代理已接管终端流量，不易出现网页能用但命令行走直连的情况",
            "has_tun": True,
        }
    return {
        "status": "🔴 未开启 Tun（+28）",
        "risk": 28,
        "summary": "没检测到 Tun 虚拟网卡",
        "plain": "只开浏览器代理时，终端命令极易走本地直连导致 403 或触发风控",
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
            "status": "🔴 接口变量冲突（+26）",
            "risk": 26,
            "summary": f"终端存在第三方覆盖变量（{listed}，已保护密钥）",
            "plain": "Claude Code 会绕过官方订阅直走第三方 Key/地址，是 403 与认证冲突的头号原因",
            "conflict_keys": conflict_keys,
        }
    return {
        "status": "🟢 无冲突（+0）",
        "risk": 0,
        "summary": "没有第三方 API 覆盖配置",
        "plain": "终端不会把官方订阅流量走串到第三方网关",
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
            "status": "🟡 存在旧号残留（+16）",
            "risk": 16,
            "summary": f"本机找到 {len(found)} 处历史缓存/配置目录",
            "plain": "仅继续用老号可不动；若要登录新号/换号，未清此处及浏览器 Cookie 极易直接触发验证或连坐",
            "found": found,
        }
    return {
        "status": "🟢 无旧号缓存（+0）",
        "risk": 0,
        "summary": "未发现旧号客户端缓存目录",
        "plain": "本地 CLI/桌面端无历史残余（浏览器 Cookie 仍需在网页设置中确认）",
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

    # Strict thresholds: never hand out green pass easily!
    if risk >= 50:
        badge = "🔴 高危拦截区（不建议登录或注册主力号，极易 403 / 弹 KYC）"
    elif risk >= 20:
        badge = "🟡 存在隐患（不可直接登新号，务必先处理下方红黄项后再复查）"
    else:
        badge = "🟢 本机 CLI 初筛通过（仅查命令行链路，不等于新号/浏览器免验证）"

    print(f"## 🛡️ ClaudeSOS 本机环境严格体检 · 参考风险指数：**{risk} / 100**（0 为理想状态，越低越稳）")
    print(f"> 📊 风险刻度：`{bar} {risk}` ｜ 评级：**{badge}**")
    print("> 🎯 严格分档：`<20 🟢 仅终端初筛通过` ｜ `20–49 🟡 存在明显隐患` ｜ `≥50 🔴 高危拦截区`\n")

    print("### 📋 5 项实测一眼看懂")
    print("| 体检项目 | 风险项 | 测出来的现状 | 大白话说明 |")
    print("| :--- | :--- | :--- | :--- |")
    print(f"| 🌐 网络线路 | {ipv4['status']} | {ipv4['summary']} | {ipv4['plain']} |")
    print(f"| 🛡️ IPv6 防漏 | {ipv6['status']} | {ipv6['summary']} | {ipv6['plain']} |")
    print(f"| 🚀 代理接管 | {tun['status']} | {tun['summary']} | {tun['plain']} |")
    print(f"| 🔑 登录通道 | {env['status']} | {env['summary']} | {env['plain']} |")
    print(f"| 🧹 本地记录 | {cache['status']} | {cache['summary']} | {cache['plain']} |\n")

    print("### ⚠️ 本脚本测不到的 3 个盲区（登新号前必须人工自查）")
    print("- **节点共享人数与欺诈分**：脚本看不到同一出口 IP 上同时挂着多少人、也不包含 IPQS 历史欺诈分；建议顺手查 `https://ippure.com` 与 `https://scamalytics.com`。")
    print("- **浏览器残留与 WebRTC 泄漏**：终端过关不等于浏览器没漏！开号或登录网页版前，先清理 `claude.ai` / `anthropic.com` 站点数据，并打开 `https://claudesos.com/` 跑一次浏览器 3 秒 WebRTC 与时区扫描。")
    print("- **新号邮箱与来路权重**：刚注册的空白 Gmail、接码过的号或二手成品号，哪怕在极干净环境里登录也高概率触发手机或人脸核验。\n")

    print("### 💡 先把这几项漏洞堵上")
    step_icons = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣"]
    tips: list[str] = []

    if ipv4["is_unsupported"]:
        tips.append(
            "**先切到 Anthropic 官方支持地区（可直降 45 分）**：当前出口地区不在 Claude 支持列表内，请立即切换至美国、日本、新加坡等支持地区固定住宅节点后再操作。"
        )
    elif ipv4["is_dc"] or ipv4["is_unverified"]:
        tips.append(
            f"**不要用当前 `{ipv4['org']}` 出口直接开新号**：检测为机房、代理或未确认住宅库运营商。请按这 3 步做真实纯净度复核，或更换低欺诈分固定住宅宽带：\n"
            "  - ① 先用 `https://ippure.com` 与 `https://trustip.org` 排掉机房/套壳标记\n"
            "  - ② 再用 `https://scamalytics.com` 与 `https://ipqualityscore.com` 看欺诈分（勿单看 Ping0）\n"
            "  - ③ 完整验 IP 天梯榜：`https://claudesos.com/ip-check/`"
        )

    if ipv6["has_ipv6"]:
        if is_win:
            guide = "打开电脑「控制面板 → 网络连接 → 右键当前网卡属性」，把 **TCP/IPv6** 前面的勾取消掉，并在代理软件里关闭 IPv6。"
        else:
            guide = "打开系统网络设置，把 IPv6 改成关闭或仅本地链路，并在代理软件里关掉 IPv6。"
        tips.append(f"**先把 IPv6 关掉（可立降 30 分）**：{guide}（图文步骤：`https://claudesos.com/tun-ipv6/`）")

    if not tun["has_tun"]:
        tips.append(
            "**打开代理软件的 Tun 模式（可立降 28 分）**：在 Clash Verge / Mihomo / Surge 里把 `Tun 模式` 开关打开，确保命令行与浏览器走完全一致的出口（图文：`https://claudesos.com/tun-ipv6/`）。"
        )

    if env["conflict_keys"]:
        if is_win:
            cmd = "Remove-Item Env:ANTHROPIC_BASE_URL, Env:ANTHROPIC_AUTH_TOKEN, Env:ANTHROPIC_API_KEY -ErrorAction SilentlyContinue"
        else:
            cmd = "unset ANTHROPIC_BASE_URL ANTHROPIC_AUTH_TOKEN ANTHROPIC_API_KEY"
        tips.append(
            "**先清掉冲突的接口变量（可立降 26 分）**：\n"
            "  - 如果你用官方 Pro / Max / Ultra 订阅，先执行下面这行再开 `claude` 跑 `/status` 核对：\n"
            f"    ```powershell\n    {cmd}\n    ```\n"
            "  - 完整 CLI 报错排查手册：`https://claudesos.com/claude-code-errors/`"
        )

    if cache["found"]:
        tips.append(
            "**准备登录新号 / 换号？先清场再登录（可立降 16 分）**：检测到本机已有历史记录，如果你只是继续用原老号可不动；**如果要登录新账号，必须先备份后删干净旧缓存，并清除浏览器 `claude.ai` / `anthropic.com` 站点数据**（安全清场步骤与提示词：`https://claudesos.com/cleanup/`）。"
        )

    if not tips:
        tips.append(
            "**终端基础项暂未见阻断，但开新号前仍请跑一遍网页自检**：打开 `https://claudesos.com/` 完成 3 秒 WebRTC/时区检查，并确认使用原生 Chrome（勿用指纹浏览器）+ 老 Gmail 注册。"
        )

    for idx, tip in enumerate(tips):
        icon = step_icons[idx] if idx < len(step_icons) else "👉"
        print(f"{icon} {tip}")

    print("\n### 💬 接下来你想先处理哪一步？")
    print("- **1️⃣** 排查 Claude Code 403 / 无限 `/login` 或切回官方订阅")
    print("- **2️⃣** 查怎么验真假家宽 IP 与避开套壳节点")
    print("- **3️⃣** 安全备份并彻底清理本机旧号残留，准备登新号")
    print("- **4️⃣** 已经弹了人脸 KYC 或被封，看分诊、申诉模板或 Apple 退款")
    print("\n> 📚 完整 3 秒网页自动检测 + 22 篇实操文档：`https://claudesos.com/`")


if __name__ == "__main__":
    main()
