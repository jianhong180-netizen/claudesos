#!/usr/bin/env python3
"""ClaudeSOS Doctor — Strictly Read-Only Environment Diagnostic & Sanitized Report Generator.

Zero writes to user config/clipboard, zero secret reads, zero invented risk scores.
All checks produce one of three explicit states:
  - 🟢 正常 (ok)
  - 🟡 需要确认 (warn)
  - ⚪ 未检测或无法判断 (unknown)
"""

from __future__ import annotations

import argparse
import concurrent.futures
import ipaddress
import json
import os
import platform
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")


def _enable_win_console() -> bool:
    if platform.system() != "Windows":
        return sys.stdout.isatty()
    try:
        import ctypes

        k32 = ctypes.windll.kernel32
        k32.SetConsoleOutputCP(65001)
        k32.SetConsoleCP(65001)
        handle = k32.GetStdHandle(-11)  # STD_OUTPUT_HANDLE
        mode = ctypes.c_uint32()
        if k32.GetConsoleMode(handle, ctypes.byref(mode)):
            k32.SetConsoleMode(handle, mode.value | 0x0004)  # ENABLE_VIRTUAL_TERMINAL_PROCESSING
        return True
    except Exception:
        return False


_ANSI_OK = _enable_win_console() and sys.stdout.isatty() and not os.environ.get("NO_COLOR")


def _c(text: str, code: str) -> str:
    if not _ANSI_OK:
        return text
    return f"\033[{code}m{text}\033[0m"


def _copy_to_clipboard(text: str) -> bool:
    system = platform.system()
    try:
        if system == "Windows":
            # clip.exe decodes UTF-16LE cleanly for Chinese text on all Windows locales
            subprocess.run(["clip.exe"], input=text.encode("utf-16le"), check=True)
            return True
        if system == "Darwin":
            subprocess.run(["pbcopy"], input=text.encode("utf-8"), check=True)
            return True
        for cmd in (["wl-copy"], ["xclip", "-selection", "clipboard"], ["xsel", "--clipboard", "--input"]):
            if shutil.which(cmd[0]):
                subprocess.run(cmd, input=text.encode("utf-8"), check=True)
                return True
    except Exception:
        return False
    return False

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

AUTH_CONFLICT_KEYS = (
    "ANTHROPIC_API_KEY",
    "ANTHROPIC_AUTH_TOKEN",
    "ANTHROPIC_BASE_URL",
    "CLAUDE_CODE_USE_BEDROCK",
    "CLAUDE_CODE_USE_VERTEX",
    "CLAUDE_CODE_USE_FOUNDRY",
    "CLAUDE_CONFIG_DIR",
)


def _match_keywords(lower_text: str, keywords: tuple[str, ...]) -> bool:
    for kw in keywords:
        stripped = kw.strip()
        if len(stripped) <= 4 or stripped in ("cloud", "server"):
            if re.search(r"(?:^|[^a-z0-9])" + re.escape(stripped) + r"(?:$|[^a-z0-9])", lower_text):
                return True
        elif kw in lower_text:
            return True
    return False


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


def fetch_json(url: str, timeout: int = 5, ipv6_only: bool = False) -> dict | None:
    curl_bin = "curl.exe" if platform.system() == "Windows" else "curl"
    flag = "-6" if ipv6_only else "-4"
    code, out = run_cmd([curl_bin, flag, "-s", "-m", str(timeout), url], timeout=timeout + 2)
    if code == 0 and out.startswith("{"):
        try:
            data = json.loads(out)
            if isinstance(data, dict) and not data.get("error"):
                return data
        except Exception:
            pass
    if ipv6_only:
        return None
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="replace"))
            if isinstance(data, dict) and not data.get("error"):
                return data
    except Exception:
        pass
    return None


def mask_ip(ip: str) -> str:
    if not ip:
        return ""
    if ":" in ip:
        parts = [p for p in ip.split(":") if p]
        return (":".join(parts[:2]) or "ipv6") + ":*:*"
    parts = ip.split(".")
    if len(parts) == 4:
        return f"{parts[0]}.{parts[1]}.*.*"
    return ip


def sanitize_path(raw: str) -> str:
    if not raw:
        return raw
    home_str = str(Path.home())
    out = raw.replace(home_str, "~")
    out = re.sub(r"([A-Za-z]:\\Users\\)[^\\/\s]+", r"\1<user>", out)
    out = re.sub(r"(/Users/|/home/)[^/\s]+", r"\1<user>", out)
    return out


def _describe_proxy_value(val: str) -> str:
    """Describe proxy target without ever exposing credentials or external IPs/domains."""
    if not val:
        return "未设置"
    low = val.strip().lower()
    if any(host in low for host in ("127.0.0.1", "localhost", "[::1]")):
        m = re.search(r":(\d{2,5})(?:/|$)", low)
        port = f":{m.group(1)}" if m else ""
        return f"本机回环代理（{port.lstrip(':') or '本地端口'}）"
    return "非本机回环代理（地址已脱敏）"


def _make_item(
    key: str,
    label: str,
    state: str,
    summary: str,
    plain: str,
    extra: dict | None = None,
) -> dict:
    status_map = {
        "ok": "🟢 正常",
        "warn": "🟡 需要确认",
        "unknown": "⚪ 未检测或无法判断",
    }
    item = {
        "key": key,
        "label": label,
        "state": state,
        "status": status_map.get(state, "⚪ 未检测或无法判断"),
        "summary": summary,
        "plain": plain,
    }
    if extra:
        item.update(extra)
    return item


def check_official_status() -> dict:
    data = fetch_json("https://status.claude.com/api/v2/summary.json", timeout=5)
    if not data:
        return _make_item(
            "official_status",
            "官方服务状态",
            "unknown",
            "当前终端未能拉取 status.claude.com（超时或 TLS 受阻）",
            "无法从当前终端确认官方状态，请用浏览器打开 https://status.claude.com/ 核对",
        )
    st = data.get("status") or {}
    indicator = str(st.get("indicator") or "").lower()
    desc = str(st.get("description") or "未知状态")
    degraded = [
        f"{c.get('name')}({c.get('status')})"
        for c in (data.get("components") or [])
        if str(c.get("status") or "").lower() not in ("", "operational")
    ]
    if indicator == "none" and not degraded:
        return _make_item(
            "official_status",
            "官方服务状态",
            "ok",
            "status.claude.com 未公布正在进行的故障",
            "Anthropic 官方各主要组件当前运行正常，可排除大面积停服",
        )
    detail = "；".join(degraded[:3]) if degraded else desc
    return _make_item(
        "official_status",
        "官方服务状态",
        "warn",
        f"官方状态页面存在异常提示：{detail}",
        "官方可能正在出现局部波动或故障，建议先看 https://status.claude.com/ 确认影响范围",
    )


def check_connectivity() -> dict:
    targets = [
        ("claude.ai", "https://claude.ai/"),
        ("api.anthropic.com", "https://api.anthropic.com/"),
    ]
    curl_bin = "curl.exe" if platform.system() == "Windows" else "curl"
    results: list[str] = []
    ok_count = 0
    for name, url in targets:
        t0 = time.monotonic()
        code, out = run_cmd(
            [curl_bin, "-4", "-s", "-o", os.devnull, "-w", "%{http_code}", "-m", "6", url],
            timeout=8,
        )
        ms = int((time.monotonic() - t0) * 1000)
        http_code = out.strip() if code == 0 else "000"
        if http_code.isdigit() and int(http_code) >= 200:
            ok_count += 1
            results.append(f"{name} HTTP {http_code} ({ms}ms)")
        else:
            results.append(f"{name} 连接失败/超时 ({ms}ms)")

    summary = " ｜ ".join(results)
    if ok_count == len(targets):
        return _make_item(
            "connectivity",
            "网络连通性与延迟",
            "ok",
            summary,
            "终端当前可以正常建立到 Claude 网页与 API 域名的 TLS 连接（若延迟 >2000ms 使用会偏慢）",
        )
    if ok_count == 0:
        return _make_item(
            "connectivity",
            "网络连通性与延迟",
            "warn",
            summary,
            "终端未能连上 claude.ai 与 api.anthropic.com，通常因未开 Tun、终端代理未配置或节点不可用",
        )
    return _make_item(
        "connectivity",
        "网络连通性与延迟",
        "warn",
        summary,
        "部分域名可通、部分失败，说明代理分流规则或终端出口可能不一致",
    )


def check_ipv4() -> dict:
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        f_ipinfo = pool.submit(fetch_json, "https://ipinfo.io/json", 6)
        f_edge = pool.submit(fetch_json, "https://claudesos.com/api/env-check", 6)
        ipinfo = f_ipinfo.result()
        edge = f_edge.result()

    if not ipinfo and not edge:
        return _make_item(
            "ipv4",
            "出口网络 (IPv4)",
            "warn",
            "终端未能连上外网探测接口（超时或无网络）",
            "当前终端出口不可达，启动 Claude Code 会直接报错",
            {"is_dc": False, "is_unsupported": False, "is_unverified": True, "org": "", "country": ""},
        )

    ip = mask_ip((ipinfo or {}).get("ip") or (edge or {}).get("maskedIp") or "未知")
    country = ((ipinfo or {}).get("country") or (edge or {}).get("country") or "").upper()
    city = (ipinfo or {}).get("city") or (edge or {}).get("city") or ""

    org_raw = " | ".join(
        filter(None, [(ipinfo or {}).get("org", ""), (edge or {}).get("asOrganization", "")])
    )
    primary_org = (ipinfo or {}).get("org") or (edge or {}).get("asOrganization") or "未知运营商"
    org_short = re.sub(r"^AS\d+\s*", "", primary_org).strip() or primary_org
    loc = f"{country or '未知'}" + (f" · {city}" if city else "")

    if not country or country in UNSUPPORTED_COUNTRIES:
        return _make_item(
            "ipv4",
            "出口网络 (IPv4)",
            "warn",
            f"{loc}（{org_short}，{ip}）— 不在官方支持地区",
            "当前终端出口地区不在 Anthropic 支持列表内，直接访问高概率返回地区限制或 403",
            {"is_dc": True, "is_unsupported": True, "is_unverified": True, "org": org_short, "country": country},
        )

    lower_all = org_raw.lower()
    is_dc_kw = _match_keywords(lower_all, DATACENTER_KEYWORDS)
    is_edge_dc = (edge or {}).get("networkType") == "datacenter"

    if is_dc_kw or is_edge_dc:
        return _make_item(
            "ipv4",
            "出口网络 (IPv4)",
            "warn",
            f"{loc}（{org_short}，{ip}）— 识别为机房/云主机 ASN",
            "日常已有老号可能正常用；新注册或付款阶段较易触发手机/KYC 核验（本机无法确认是否多人共享）",
            {"is_dc": True, "is_unsupported": False, "is_unverified": True, "org": org_short, "country": country},
        )

    is_known_isp = _match_keywords(lower_all, RESIDENTIAL_ISP_KEYWORDS) or (
        (edge or {}).get("networkType") == "isp_likely"
    )
    if is_known_isp:
        return _make_item(
            "ipv4",
            "出口网络 (IPv4)",
            "ok",
            f"{loc}（{org_short}，{ip}）— 支持地区且属于宽带 ASN 初筛",
            "基础 ASN 属于常见运营商家宽库（注：本机脚本无法查出 IP 历史欺诈分与并发共享人数）",
            {"is_dc": False, "is_unsupported": False, "is_unverified": False, "org": org_short, "country": country},
        )

    return _make_item(
        "ipv4",
        "出口网络 (IPv4)",
        "warn",
        f"{loc}（{org_short}，{ip}）— 未识别的运营商 ASN",
        "在官方支持地区内，但未匹配常见宽带库，可能是小众商宽或中转段，需自行确认线路来源",
        {"is_dc": False, "is_unsupported": False, "is_unverified": True, "org": org_short, "country": country},
    )


def _is_public_unicast_ipv6(raw: str) -> bool:
    clean = raw.strip().split("%")[0].split("/")[0]
    try:
        addr = ipaddress.ip_address(clean)
    except ValueError:
        return False
    return (
        addr.version == 6
        and addr.is_global
        and not addr.is_private
        and not addr.is_link_local
        and not addr.is_loopback
        and not addr.is_multicast
        and addr.ipv4_mapped is None
    )


def has_local_global_ipv6() -> bool:
    system = platform.system()
    if system == "Windows":
        ps_cmd = (
            "Get-NetIPAddress -AddressFamily IPv6 -ErrorAction SilentlyContinue "
            "| Where-Object { $_.AddressState -eq 'Preferred' -and "
            "$_.InterfaceAlias -notmatch 'Loopback|Tun|Wintun|Clash|Mihomo|Surge|Sing|WireGuard|TAP' } "
            "| Select-Object -ExpandProperty IPAddress"
        )
        code, out = run_cmd(["powershell", "-NoProfile", "-Command", ps_cmd], timeout=6)
        if code == 0 and out:
            return any(_is_public_unicast_ipv6(line) for line in out.splitlines())
        return False

    code, out = run_cmd(["ifconfig"], timeout=6)
    if code == 0 and out:
        current_iface = ""
        for line in out.splitlines():
            m_iface = re.match(r"^([a-zA-Z0-9_.-]+):", line)
            if m_iface:
                current_iface = m_iface.group(1)
                continue
            if re.match(r"^(lo\d*|utun\d*|tun\d*|wg\d*|tap\d*)$", current_iface):
                continue
            m_v6 = re.search(r"\binet6\s+([^\s]+)", line)
            if m_v6 and _is_public_unicast_ipv6(m_v6.group(1)):
                return True
        return False

    code, out = run_cmd(["ip", "-6", "addr", "show", "scope", "global"], timeout=6)
    if code == 0 and out:
        current_iface = ""
        for line in out.splitlines():
            m_iface = re.match(r"^\d+:\s*([a-zA-Z0-9_.-]+)", line)
            if m_iface:
                current_iface = m_iface.group(1)
                continue
            if re.match(r"^(lo|utun\d*|tun\d*|wg\d*|tap\d*)$", current_iface):
                continue
            m_v6 = re.search(r"\binet6\s+([^\s]+)", line)
            if m_v6 and _is_public_unicast_ipv6(m_v6.group(1)):
                return True
    return False


def check_ipv6(ipv4: dict) -> dict:
    local_v6 = has_local_global_ipv6()
    curl_bin = "curl.exe" if platform.system() == "Windows" else "curl"
    code, out = run_cmd([curl_bin, "-6", "-s", "-m", "4", "https://api64.ipify.org"], timeout=6)

    if code == 0 and _is_public_unicast_ipv6(out):
        v6_info = fetch_json(f"https://ipinfo.io/{out.strip()}/json", 5) or {}
        if not v6_info.get("country"):
            v6_edge = fetch_json("https://claudesos.com/api/env-check", 5, ipv6_only=True) or {}
            if v6_edge.get("country"):
                v6_info = {
                    "country": v6_edge.get("country", ""),
                    "org": v6_edge.get("asOrganization", ""),
                    "networkType": v6_edge.get("networkType", ""),
                }
        v6_country = (v6_info.get("country") or "").upper()
        v6_org_raw = v6_info.get("org") or ""
        v6_org_short = re.sub(r"^AS\d+\s*", "", v6_org_raw).strip() or "未知运营商"
        v4_country = (ipv4.get("country") or "").upper()

        if not v6_country or v6_country in UNSUPPORTED_COUNTRIES or (v4_country and v6_country != v4_country):
            return _make_item(
                "ipv6",
                "IPv6 出口防漏",
                "warn",
                f"检测到直连或跨区 IPv6 出口（{v6_country or '未知'} · {v6_org_short}）",
                "IPv6 与 IPv4 地区不一致或属非支持地区，终端/浏览器可能绕过代理直连",
                {"has_ipv6": True},
            )

        if local_v6:
            return _make_item(
                "ipv6",
                "IPv6 出口防漏",
                "warn",
                f"出口返回 {v6_country}（{v6_org_short}），但物理网卡仍留有公网 IPv6",
                "当前探测走了代理，但系统网卡留有公网 IPv6，建议关闭物理网卡 IPv6 以防并发直连泄漏",
                {"has_ipv6": True},
            )

        return _make_item(
            "ipv6",
            "IPv6 出口防漏",
            "ok",
            f"无本地泄漏（IPv6 经代理隧道从同区 {v6_country} · {v6_org_short} 返回）",
            "本机物理网卡无公网 IPv6，未走本地宽带旁路",
            {"has_ipv6": False},
        )

    if local_v6:
        return _make_item(
            "ipv6",
            "IPv6 出口防漏",
            "warn",
            "外网 IPv6 探测未连通，但物理网卡仍留有公网 IPv6 地址",
            "代理已拦截或未放通 IPv6，建议在网卡设置关闭 IPv6 以免后续双栈抢跑",
            {"has_ipv6": True},
        )

    return _make_item(
        "ipv6",
        "IPv6 出口防漏",
        "ok",
        "未检测到公网 IPv6 旁路",
        "本机网卡与出口均未检出本地公网 IPv6 泄漏",
        {"has_ipv6": False},
    )


def _parse_unix_tun_adapters(text: str) -> list[str]:
    adapters: list[str] = []
    current_iface = ""
    current_up = False
    current_has_inet = False

    def flush() -> None:
        if current_iface and current_up and current_has_inet:
            if re.match(r"^(utun\d+|tun\d+|wg\d+|tap\d+|ppp\d+|meta|mihomo|singbox.*|clash.*)$", current_iface, re.I):
                adapters.append(current_iface)

    for line in text.splitlines():
        m_ifconfig = re.match(r"^([a-zA-Z0-9_.-]+):\s*flags=\d+<([^>]*)>", line)
        m_ip_link = re.match(r"^\d+:\s*([a-zA-Z0-9_.-]+?)(?:@[^:]+)?:\s*<([^>]*)>", line)
        if m_ifconfig or m_ip_link:
            flush()
            m = m_ifconfig or m_ip_link
            current_iface = m.group(1)
            flags = m.group(2).upper()
            current_up = ("UP" in flags) and ("RUNNING" in flags or "LOWER_UP" in flags or "POINTOPOINT" in flags)
            current_has_inet = False
            continue
        if re.search(r"^\s+inet\s+(?!127\.0\.0\.1\b)\d+\.\d+\.\d+\.\d+", line):
            current_has_inet = True
    flush()
    return adapters


def check_tun() -> dict:
    system = platform.system()
    adapters: list[str] = []
    if system == "Windows":
        ps_cmd = (
            "Get-NetAdapter | Where-Object { $_.Status -eq 'Up' -and "
            "($_.InterfaceDescription -match 'Tun|Wintun|Clash|Mihomo|Surge|Sing|FlClash|TAP|WireGuard' "
            "-or $_.Name -match 'Tun|Meta|Mihomo|Clash|FlClash|singbox|nekoray|utun|WireGuard') } "
            "| Select-Object -ExpandProperty Name"
        )
        code, out = run_cmd(["powershell", "-NoProfile", "-Command", ps_cmd], timeout=8)
        if code == 0 and out:
            adapters = [line.strip() for line in out.splitlines() if line.strip()]
    else:
        code, out = run_cmd(["ifconfig"], timeout=6)
        if code == 0 and out:
            adapters = _parse_unix_tun_adapters(out)
        else:
            code2, out2 = run_cmd(["ip", "addr", "show"], timeout=6)
            if code2 == 0 and out2:
                adapters = _parse_unix_tun_adapters(out2)

    if adapters:
        names = "、".join(adapters[:2])
        return _make_item(
            "tun",
            "代理虚拟网卡 (Tun)",
            "ok",
            f"检测到 Tun 虚拟网卡运行中（{names}）",
            "终端与桌面程序流量可与浏览器走同一接管链路",
            {"has_tun": True, "adapters": adapters[:3]},
        )
    return _make_item(
        "tun",
        "代理虚拟网卡 (Tun)",
        "warn",
        "未检测到 Tun 虚拟网卡",
        "若仅开启浏览器系统代理而未给终端配代理变量，Claude Code 极易直连报 403 或卡在登录",
        {"has_tun": False, "adapters": []},
    )


def _get_os_system_proxy_enabled() -> bool | None:
    system = platform.system()
    if system == "Windows":
        try:
            import winreg  # type: ignore

            key = winreg.OpenKey(
                winreg.HKEY_CURRENT_USER,
                r"Software\Microsoft\Windows\CurrentVersion\Internet Settings",
            )
            val, _ = winreg.QueryValueEx(key, "ProxyEnable")
            winreg.CloseKey(key)
            return bool(val)
        except Exception:
            return None
    if system == "Darwin":
        code, out = run_cmd(["scutil", "--proxy"], timeout=4)
        if code == 0 and out:
            return bool(re.search(r"(?:HTTPEnable|HTTPSEnable|SOCKSEnable)\s*:\s*1", out))
    return None


def check_proxy_env_and_diff(tun: dict) -> dict:
    # Strictly inspect variable NAMES and whether target is loopback/local; never print credentials.
    env_ci = {k.upper(): v for k, v in os.environ.items()}
    proxy_vars = [k for k in ("HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY") if env_ci.get(k)]
    no_proxy_val = env_ci.get("NO_PROXY", "")
    no_proxy_tokens = {t.strip().lower() for t in re.split(r"[,;\s]+", no_proxy_val) if t.strip()}
    has_loopback_bypass = ("localhost" in no_proxy_tokens) and (
        "127.0.0.1" in no_proxy_tokens or "::1" in no_proxy_tokens
    )
    os_proxy_on = _get_os_system_proxy_enabled()

    if proxy_vars:
        desc = " / ".join(f"{k}={_describe_proxy_value(env_ci[k])}" for k in proxy_vars)
        if not has_loopback_bypass:
            return _make_item(
                "proxy_env",
                "终端代理 / NO_PROXY / 浏览器差异",
                "warn",
                f"已设 {desc}，但 NO_PROXY 缺少 localhost 与 127.0.0.1",
                "Claude Code /login 的浏览器 OAuth 本地回调会被送进代理，最容易导致登录卡死或 403",
                {"proxy_vars": proxy_vars, "has_loopback_bypass": False, "os_proxy_on": os_proxy_on},
            )
        return _make_item(
            "proxy_env",
            "终端代理 / NO_PROXY / 浏览器差异",
            "ok",
            f"已设 {desc}，且 NO_PROXY 已排除 localhost/127.0.0.1",
            "终端代理与本地 OAuth 回调规则配置正常",
            {"proxy_vars": proxy_vars, "has_loopback_bypass": True, "os_proxy_on": os_proxy_on},
        )

    if os_proxy_on is True and not tun.get("has_tun"):
        return _make_item(
            "proxy_env",
            "终端代理 / NO_PROXY / 浏览器差异",
            "warn",
            "系统浏览器已开启代理，但终端未开 Tun 且未设置 HTTP_PROXY/HTTPS_PROXY",
            "这是“网页能正常聊、Claude Code 一直连不上或 403”的最常见环境差异",
            {"proxy_vars": [], "has_loopback_bypass": True, "os_proxy_on": True},
        )

    if tun.get("has_tun"):
        return _make_item(
            "proxy_env",
            "终端代理 / NO_PROXY / 浏览器差异",
            "ok",
            "未配置 HTTP_PROXY 覆盖，依赖 Tun 虚拟网卡统一接管终端与浏览器流量",
            "无终端代理变量干扰本地回环回调",
            {"proxy_vars": [], "has_loopback_bypass": True, "os_proxy_on": os_proxy_on},
        )

    return _make_item(
        "proxy_env",
        "终端代理 / NO_PROXY / 浏览器差异",
        "unknown" if os_proxy_on is None else "ok",
        "未设置 HTTP_PROXY/HTTPS_PROXY，系统代理未开启"
        if os_proxy_on is False
        else "未设置终端代理变量，当前系统桌面代理状态未能自动读取",
        "如果你依赖海外梯子上网，请确认终端实际走的是 Tun 或已配置代理变量",
        {"proxy_vars": [], "has_loopback_bypass": True, "os_proxy_on": os_proxy_on},
    )


def check_env_vars() -> dict:
    # Strictly inspect variable NAMES only. Never read or print any secret/token values.
    keys_upper = {k.upper(): k for k in os.environ.keys()}
    present_conflicts = [keys_upper[k] for k in AUTH_CONFLICT_KEYS if k in keys_upper]
    if present_conflicts:
        listed = "、".join(present_conflicts)
        return _make_item(
            "auth_env",
            "认证环境变量冲突",
            "warn",
            f"检测到覆盖环境变量：{listed}（仅检查变量名，未读取密钥值）",
            "如果你用的是官方 Pro / Max / Ultra 订阅，这些变量会劫持终端走第三方 Key 或网关，常导致 403/余额报错",
            {"conflict_keys": present_conflicts},
        )
    return _make_item(
        "auth_env",
        "认证环境变量冲突",
        "ok",
        "未检测到 ANTHROPIC_API_KEY / AUTH_TOKEN / BASE_URL 等覆盖变量",
        "终端不会被环境变量劫持到第三方网关或过期 API Key",
        {"conflict_keys": []},
    )


def check_claude_install() -> dict:
    is_win = platform.system() == "Windows"
    found_paths: list[str] = []

    if is_win:
        code, out = run_cmd(["where.exe", "claude"], timeout=5)
        if code == 0 and out:
            found_paths.extend(line.strip() for line in out.splitlines() if line.strip())
    else:
        code, out = run_cmd(["which", "-a", "claude"], timeout=5)
        if code == 0 and out:
            found_paths.extend(line.strip() for line in out.splitlines() if line.strip())

    extra_candidates = [
        Path.home() / ".local" / "bin" / ("claude.exe" if is_win else "claude"),
        Path.home() / ".claude" / "local" / ("claude.exe" if is_win else "claude"),
    ]
    if is_win:
        appdata = os.environ.get("APPDATA")
        localappdata = os.environ.get("LOCALAPPDATA")
        if appdata:
            extra_candidates.append(Path(appdata) / "npm" / "claude.cmd")
        if localappdata:
            extra_candidates.append(Path(localappdata) / "Programs" / "claude" / "claude.exe")
    else:
        extra_candidates.extend([Path("/opt/homebrew/bin/claude"), Path("/usr/local/bin/claude")])

    for p in extra_candidates:
        if p.exists():
            found_paths.append(str(p))

    deduped: list[str] = []
    seen_norm: set[str] = set()
    for raw in found_paths:
        try:
            resolved = str(Path(raw).resolve())
        except Exception:
            resolved = raw
        norm = resolved.lower() if is_win else resolved
        # Windows npm installs both `claude` (sh) and `claude.cmd` in the same folder — count once per stem.
        stem_key = str(Path(norm).with_suffix("")) if is_win else norm
        if stem_key not in seen_norm:
            seen_norm.add(stem_key)
            deduped.append(sanitize_path(raw))

    if not deduped:
        return _make_item(
            "claude_install",
            "Claude Code 安装与路径冲突",
            "unknown",
            "PATH 及常见目录未找到 claude 命令（若仅用网页版可忽略）",
            "如已安装但终端报 command not found，说明安装目录尚未加入系统 PATH",
            {"installed": False, "version": "", "paths": []},
        )

    cmd_bin = shutil.which("claude") or found_paths[0]
    v_code, v_out = run_cmd([cmd_bin, "--version"], timeout=5)
    version = v_out.splitlines()[0].strip() if v_code == 0 and v_out else "版本号读取超时"

    if len(deduped) > 1:
        return _make_item(
            "claude_install",
            "Claude Code 安装与路径冲突",
            "warn",
            f"当前版本 {version}，但检测到 {len(deduped)} 处安装路径（{' | '.join(deduped[:3])}）",
            "npm 全局包与官方原生安装包混装常引发旧版本残留与认证异常，建议只保留一种安装方式",
            {"installed": True, "version": version, "paths": deduped},
        )

    return _make_item(
        "claude_install",
        "Claude Code 安装与路径冲突",
        "ok",
        f"已安装（{version}，单一路径：{deduped[0]}）",
        "未发现多版本混装冲突",
        {"installed": True, "version": version, "paths": deduped},
    )


def check_settings_json() -> dict:
    home = Path.home()
    candidates = [
        home / ".claude" / "settings.json",
        home / ".claude" / "settings.local.json",
        Path.cwd() / ".claude" / "settings.json",
        Path.cwd() / ".claude" / "settings.local.json",
    ]
    seen: set[Path] = set()
    existing: list[Path] = []
    for p in candidates:
        try:
            rp = p.resolve()
        except Exception:
            rp = p
        if p.exists() and p.is_file() and rp not in seen:
            seen.add(rp)
            existing.append(p)

    if not existing:
        return _make_item(
            "settings_json",
            "settings.json 配置覆盖",
            "unknown",
            "未发现 ~/.claude/settings.json 或项目级 .claude/settings.json",
            "全新未启动过的 Claude Code 尚无此文件属正常现象",
            {"files": [], "overrides": []},
        )

    overrides: list[str] = []
    parse_errors: list[str] = []
    readable_files: list[str] = []

    for p in existing:
        label = sanitize_path(str(p))
        readable_files.append(label)
        try:
            data = json.loads(p.read_text(encoding="utf-8", errors="replace"))
        except Exception:
            parse_errors.append(f"{label} JSON 解析失败")
            continue
        if not isinstance(data, dict):
            continue
        if data.get("apiKeyHelper"):
            overrides.append(f"{label} 设置了 apiKeyHelper")
        env_block = data.get("env")
        if isinstance(env_block, dict):
            suspicious_keys = [
                str(k)
                for k in env_block.keys()
                if str(k).upper() in AUTH_CONFLICT_KEYS
                or str(k).upper() in ("HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY")
            ]
            if suspicious_keys:
                overrides.append(f"{label} -> env 覆盖了 {', '.join(suspicious_keys)}")

    if parse_errors:
        return _make_item(
            "settings_json",
            "settings.json 配置覆盖",
            "warn",
            "；".join(parse_errors),
            "配置文件存在 JSON 语法错误，会导致 Claude Code 读取配置失败",
            {"files": readable_files, "overrides": overrides},
        )
    if overrides:
        return _make_item(
            "settings_json",
            "settings.json 配置覆盖",
            "warn",
            "；".join(overrides),
            "settings.json 中的 env 或 apiKeyHelper 会持续覆盖你的登录/代理通道（仅报告字段名，未读取密钥值）",
            {"files": readable_files, "overrides": overrides},
        )
    return _make_item(
        "settings_json",
        "settings.json 配置覆盖",
        "ok",
        f"已读取 {', '.join(readable_files)}，未发现代理或认证覆盖字段",
        "配置文件结构可读，无第三方网关或代理覆写冲突",
        {"files": readable_files, "overrides": []},
    )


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
        sanitized = [sanitize_path(p) for p in found]
        return _make_item(
            "local_cache",
            "本机配置与缓存目录",
            "ok",
            f"已有 {len(sanitized)} 处可读目录（{'、'.join(sanitized[:3])}）",
            "继续使用当前已有账号完全正常；仅在准备“换登新号”时需要先备份再清理",
            {"found": found},
        )
    return _make_item(
        "local_cache",
        "本机配置与缓存目录",
        "ok",
        "未发现历史客户端或 CLI 缓存目录",
        "当前本机无旧账号认证缓存残留",
        {"found": []},
    )


def run_all_checks() -> dict:
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        f_status = pool.submit(check_official_status)
        f_conn = pool.submit(check_connectivity)
        f_ipv4 = pool.submit(check_ipv4)
        f_tun = pool.submit(check_tun)
        f_claude = pool.submit(check_claude_install)

        official_status = f_status.result()
        connectivity = f_conn.result()
        ipv4 = f_ipv4.result()
        tun = f_tun.result()
        claude_install = f_claude.result()

    ipv6 = check_ipv6(ipv4)
    proxy_env = check_proxy_env_and_diff(tun)
    auth_env = check_env_vars()
    settings_json = check_settings_json()
    local_cache = check_local_cache()

    unknown_account = _make_item(
        "account_state",
        "账号封禁 / KYC 风控状态",
        "unknown",
        "无法从本机直接判断",
        "本机只读诊断不会也不可能读取你的账号状态，需以 claude.ai 登录页/邮件通知为准",
    )
    unknown_billing = _make_item(
        "billing_source",
        "实际订阅与 API 计费归属",
        "unknown",
        "需要用户自行核对",
        "可在终端运行 claude 后输入 /status，或在官网/Console 账单页面确认当前走的是订阅还是 API 额度",
    )

    items = [
        official_status,
        connectivity,
        ipv4,
        ipv6,
        tun,
        proxy_env,
        claude_install,
        settings_json,
        auth_env,
        local_cache,
        unknown_account,
        unknown_billing,
    ]
    counts = {
        "ok": sum(1 for x in items if x["state"] == "ok"),
        "warn": sum(1 for x in items if x["state"] == "warn"),
        "unknown": sum(1 for x in items if x["state"] == "unknown"),
    }
    return {
        "os": platform.system(),
        "os_release": f"{platform.system()} ({platform.machine()})",
        "counts": counts,
        "items": items,
    }


def _next_step_suggestions(result: dict) -> list[str]:
    by_key = {it["key"]: it for it in result["items"]}
    is_win = platform.system() == "Windows"
    tips: list[str] = []

    if by_key["official_status"]["state"] == "warn":
        tips.append("官方状态页存在异常提示：先打开 https://status.claude.com/ 确认是否正在全网波动，勿盲目折腾本机配置。")

    if by_key["connectivity"]["state"] == "warn" or by_key["ipv4"].get("is_unsupported"):
        tips.append("终端外网连通或地区未过：确认代理已切换至 Anthropic 官方支持地区（如美国/日本/新加坡），并确保终端流量走通代理。")

    if by_key["proxy_env"]["state"] == "warn":
        if by_key["proxy_env"].get("proxy_vars") and not by_key["proxy_env"].get("has_loopback_bypass"):
            cmd = (
                '$env:NO_PROXY = "localhost,127.0.0.1,::1"'
                if is_win
                else 'export NO_PROXY="localhost,127.0.0.1,::1"'
            )
            tips.append(f"补齐 NO_PROXY 本地回环绕过，避免 /login OAuth 回调卡死：\n    {cmd}")
        else:
            tips.append("打开代理软件的 Tun 模式，或为终端临时设置与浏览器一致的代理环境变量，解决“网页能用、终端 403/超时”。")
    elif by_key["tun"]["state"] == "warn":
        tips.append("未检测到 Tun 虚拟网卡：若终端未单独设代理，请在代理客户端开启 Tun 模式（详见 https://claudesos.com/tun-ipv6/）。")

    if by_key["auth_env"]["state"] == "warn":
        cmd = (
            "Remove-Item Env:ANTHROPIC_BASE_URL, Env:ANTHROPIC_AUTH_TOKEN, Env:ANTHROPIC_API_KEY -ErrorAction SilentlyContinue"
            if is_win
            else "unset ANTHROPIC_BASE_URL ANTHROPIC_AUTH_TOKEN ANTHROPIC_API_KEY"
        )
        tips.append(f"若要使用官方 Pro/Max/Ultra 订阅，先清除当前终端覆盖变量再进 claude 输入 /status：\n    {cmd}")

    if by_key["settings_json"]["state"] == "warn":
        tips.append("核对 ~/.claude/settings.json（或项目 .claude/settings.json）中的 env / apiKeyHelper 覆盖项，确认是否是你有意配置。")

    if by_key["claude_install"]["state"] == "warn":
        tips.append("检测到多个 claude 安装路径：建议卸载重复副本（例如保留官方安装或单一 npm 全局安装），以免版本串用。")

    if by_key["ipv6"]["state"] == "warn":
        tips.append("存在公网 IPv6 或本地未关闭 IPv6 风险：按 https://claudesos.com/tun-ipv6/ 关闭物理网卡 TCP/IPv6 与代理内核 IPv6。")

    if not tips:
        tips.append("本次本机只读检查未发现阻塞项；如仍报错 403/无限 /login，可在终端执行 claude 后输入 /status 并复制下方报告给 AI 或群友排查。")
    return tips


def build_ai_report(result: dict, symptom: str = "") -> str:
    by_key = {it["key"]: it for it in result["items"]}
    counts = result["counts"]
    ci = by_key["claude_install"]
    ver_line = f"已安装（{ci.get('version')}）" if ci.get("installed") else "未检测到 claude 命令"
    symptom_text = symptom.strip() or "（请补充你的具体现象，例如：网页可以正常使用，Claude Code 终端报 403 或反复要求登录）"

    lines = [
        "请根据以下 ClaudeSOS Doctor 本机只读检测结果，帮我排查 Claude / Claude Code 问题：",
        "",
        "【运行环境】",
        f"- 操作系统：{result['os_release']}",
        f"- Claude Code：{ver_line}",
        f"- 检查统计：{counts['ok']} 项正常 / {counts['warn']} 项需要确认 / {counts['unknown']} 项无法判断",
        "",
        "【实测结果（敏感信息已脱敏）】",
    ]
    for it in result["items"]:
        lines.append(f"- {it['status']} {it['label']}：{it['summary']}")

    lines.extend(
        [
            "",
            "【用户现象】",
            f"- {symptom_text}",
            "",
            "【排查要求】",
            "1. 严格根据上述已确认的事实与标黄项推断最可能原因。",
            "2. 优先提供只读排查步骤（例如 /status、查看配置，不要上来就删除文件）。",
            "3. 如需修改配置，先说明影响范围和恢复方式。",
            "4. 禁止向我索要任何 API Key、Token、Cookie、密码或验证码。",
            "5. 给出修改后的具体验证步骤。",
            "",
            "—— 由 ClaudeSOS Doctor 本机只读诊断生成（不含完整 IP、密钥、邮箱或本地用户名）",
        ]
    )
    return "\n".join(lines)


def build_group_report(result: dict, symptom: str = "") -> str:
    by_key = {it["key"]: it for it in result["items"]}
    counts = result["counts"]
    warns = [f"{it['label']}（{it['summary']}）" for it in result["items"] if it["state"] == "warn"]
    ci = by_key["claude_install"]
    ver = ci.get("version") if ci.get("installed") else "未安装CLI"
    symptom_text = symptom.strip() or "请写明报错码或现象（如 403 / 无限 /login / 网页打不开）"

    lines = [
        f"【Claude 求助环境摘要】({result['os']} · Claude Code: {ver})",
        f"- 现象：{symptom_text}",
        f"- 自检结果：{counts['ok']} 项正常 / {counts['warn']} 项需确认 / {counts['unknown']} 项未知",
        f"- 官方状态：{by_key['official_status']['status']} | 连通性：{by_key['connectivity']['summary']}",
        f"- 网络/Tun/IPv6：{by_key['ipv4']['summary']} | Tun={'有' if by_key['tun'].get('adapters') else '无'} | {by_key['ipv6']['status']}",
    ]
    if warns:
        lines.append("- 待确认项：" + "；".join(warns[:4]))
    else:
        lines.append("- 待确认项：本机未检出明显配置冲突，请协助判断账号/界面层现象")
    lines.append("- 注：已过滤密钥、完整 IP 与用户名路径；账号状态与实际账单需人工确认。")
    lines.append("检测工具：ClaudeSOS.com")
    return "\n".join(lines)


def _console_badge(state: str) -> str:
    if state == "ok":
        return _c("[正常]", "32;1")
    if state == "warn":
        return _c("[需确认]", "33;1")
    return _c("[未知]", "90")


def print_console_report(result: dict, show_all: bool = True) -> None:
    counts = result["counts"]
    warns = [it for it in result["items"] if it["state"] == "warn"]

    print()
    print(_c("================================================================", "36"))
    print(_c("  ClaudeSOS Doctor · 本机只读环境诊断完成", "1"))
    print(
        f"  {_c(str(counts['ok']) + ' 项正常', '32;1')}  ·  "
        f"{_c(str(counts['warn']) + ' 项需要确认', '33;1')}  ·  "
        f"{_c(str(counts['unknown']) + ' 项无法判断', '90')}"
    )
    print(_c("================================================================", "36"))
    print("[隐私] 默认纯只读，绝不读取密钥、Cookie 或邮箱；导出报告自动脱敏。\n")

    if warns:
        print(_c(f"【重点发现：以下 {len(warns)} 项需要确认】", "33;1"))
        for idx, it in enumerate(warns, 1):
            print(f"  {idx}. {_c(it['label'], '1')} -> {it['summary']}")
            print(f"     影响：{it['plain']}")
        print()

    if show_all:
        print(_c("【全量 12 项实测明细】", "1"))
        for it in result["items"]:
            print(f"  {_console_badge(it['state'])} {it['label']}：{it['summary']}")
            if it["state"] != "ok":
                print(f"         -> {it['plain']}")
        print()

    print(_c("【建议下一步（按顺序处理）】", "36;1"))
    for idx, tip in enumerate(_next_step_suggestions(result), 1):
        print(f"  {idx}. {tip}")


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(description="ClaudeSOS Doctor — 只读环境排查与脱敏报告工具")
    parser.add_argument(
        "--format",
        choices=("table", "ai", "group", "json"),
        default="table",
        help="输出格式：table(默认交互查看) / ai(复制给 AI) / group(群聊求助报告) / json",
    )
    parser.add_argument("--symptom", default="", help="可选：当前遇到的具体报错或现象")
    parser.add_argument("--no-prompt", action="store_true", help="非交互模式：仅输出表格后退出")
    args = parser.parse_args(argv)

    result = run_all_checks()

    if args.format == "json":
        payload = {
            **result,
            "suggestions": _next_step_suggestions(result),
            "ai_report": build_ai_report(result, args.symptom),
            "group_report": build_group_report(result, args.symptom),
        }
        print(json.dumps(payload, ensure_ascii=False, indent=2))
        return

    if args.format == "ai":
        print(build_ai_report(result, args.symptom))
        return

    if args.format == "group":
        print(build_group_report(result, args.symptom))
        return

    print_console_report(result)

    if args.no_prompt or not sys.stdin.isatty():
        print("\n[提示] 如需导出脱敏排障报告（不自动改写剪贴板）：")
        print("  - 复制给 AI 报告：加参数 --format ai")
        print("  - 群聊求助报告：  加参数 --format group")
        return

    print("\n[下一步] 先预览内容，再确认是否复制到剪贴板（绝不自动覆盖）：")
    print("  [1] 预览「复制给 AI」结构化排障报告（可直接贴给 Claude / ChatGPT / Codex）")
    print("  [2] 预览「群聊脱敏求助报告」（精简无广告）")
    print("  [Enter] 直接退出")
    try:
        choice = input("请选择 (1/2/回车退出): ").strip()
    except (EOFError, KeyboardInterrupt):
        return

    report_text = ""
    if choice == "1":
        report_text = build_ai_report(result, args.symptom)
    elif choice == "2":
        report_text = build_group_report(result, args.symptom)

    if report_text:
        print("\n" + "=" * 60)
        print(report_text)
        print("=" * 60)
        try:
            confirm = input("确认把以上报告复制到剪贴板吗？(输入 y 确认 / 回车跳过): ").strip().lower()
        except (EOFError, KeyboardInterrupt):
            return
        if confirm in ("y", "yes"):
            if _copy_to_clipboard(report_text):
                print(_c("[OK] 已复制到剪贴板！现在可以直接 Ctrl+V 粘贴给 AI 或技术群。", "32;1"))
            else:
                print("[提示] 当前环境未检测到可用剪贴板命令，请手动选中上方内容复制。")


if __name__ == "__main__":
    main()
