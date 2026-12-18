# -*- coding: utf-8 -*-
"""ClaudeSOS Lite v0.6: Cross-Platform 0-VM Isolator, Immutable Node Snapshots, Strict Fail-Closed & Browser Self-Verify."""

from __future__ import annotations

import concurrent.futures
import datetime
import gzip
import json
import os
import platform
import re
import shlex
import shutil
import socket
import subprocess
import sys
import threading
import time
import urllib.request
import webbrowser
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

try:
    import yaml
except ImportError:
    yaml = None

IS_FROZEN = getattr(sys, "frozen", False)
APP_DIR = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
EXE_DIR = Path(sys.executable).resolve().parent if IS_FROZEN else Path(__file__).resolve().parent
ASSETS_DIR = APP_DIR / "assets"
ICON_PATH = ASSETS_DIR / "claudesos.ico"
DATA_DIR = Path.home() / ".claudesos-lite"
BIN_DIR = DATA_DIR / "bin"
PROFILES_DIR = DATA_DIR / "profiles"
LAUNCHERS_DIR = DATA_DIR / "launchers"
INDEX_FILE = DATA_DIR / "profiles.json"

SYS_NAME = platform.system()  # "Windows", "Darwin", "Linux"

sys.path.insert(0, str(APP_DIR))
import diagnose_core as dc  # noqa: E402

_MIHOMO_LOCK = threading.Lock()
_MIHOMO_PROCS: dict[str, dict] = {}

IANA_TO_WIN_TZ = {
    "America/Los_Angeles": "Pacific Standard Time",
    "America/Vancouver": "Pacific Standard Time",
    "America/Denver": "Mountain Standard Time",
    "America/Phoenix": "US Mountain Standard Time",
    "America/Chicago": "Central Standard Time",
    "America/New_York": "Eastern Standard Time",
    "America/Toronto": "Eastern Standard Time",
    "America/Anchorage": "Alaskan Standard Time",
    "Pacific/Honolulu": "Hawaiian Standard Time",
    "Europe/London": "GMT Standard Time",
    "Europe/Berlin": "W. Europe Standard Time",
    "Europe/Frankfurt": "W. Europe Standard Time",
    "Europe/Paris": "Romance Standard Time",
    "Europe/Amsterdam": "W. Europe Standard Time",
    "Asia/Tokyo": "Tokyo Standard Time",
    "Asia/Seoul": "Korea Standard Time",
    "Asia/Singapore": "Singapore Standard Time",
    "Asia/Taipei": "Taipei Standard Time",
    "Asia/Shanghai": "China Standard Time",
    "Asia/Hong_Kong": "China Standard Time",
}

WIN_TZ_MATCH_GROUPS = {
    "pacific": ("America/Los_Angeles", "America/Vancouver"),
    "太平洋": ("America/Los_Angeles", "America/Vancouver"),
    "eastern": ("America/New_York", "America/Toronto"),
    "东部": ("America/New_York", "America/Toronto"),
    "central": ("America/Chicago",),
    "中部": ("America/Chicago",),
    "mountain": ("America/Denver", "America/Phoenix"),
    "山地": ("America/Denver",),
    "alaskan": ("America/Anchorage",),
    "tokyo": ("Asia/Tokyo",),
    "东京": ("Asia/Tokyo",),
    "korea": ("Asia/Seoul",),
    "singapore": ("Asia/Singapore",),
    "新加坡": ("Asia/Singapore",),
    "gmt": ("Europe/London",),
    "w. europe": ("Europe/Berlin", "Europe/Frankfurt", "Europe/Amsterdam"),
    "china": ("Asia/Shanghai", "Asia/Hong_Kong"),
    "中国": ("Asia/Shanghai", "Asia/Hong_Kong"),
    "taipei": ("Asia/Taipei",),
    "台北": ("Asia/Taipei",),
}


def _pid_alive(pid: int) -> bool:
    if pid <= 0:
        return False
    if SYS_NAME == "Windows":
        try:
            import ctypes
            PROCESS_QUERY_LIMITED_INFORMATION = 0x1000
            STILL_ACTIVE = 259
            h = ctypes.windll.kernel32.OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, False, pid)
            if not h:
                return False
            try:
                code = ctypes.c_ulong()
                ok = ctypes.windll.kernel32.GetExitCodeProcess(h, ctypes.byref(code))
                return bool(ok and code.value == STILL_ACTIVE)
            finally:
                ctypes.windll.kernel32.CloseHandle(h)
        except Exception:
            return False
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def _discover_container_mihomo_port(pid: str) -> int | None:
    """Detect an already-running detached verge-mihomo owned by this container across UI restarts."""
    run_dir = PROFILES_DIR / pid / "mihomo"
    pid_file = run_dir / "mihomo.pid"
    cfg_path = run_dir / "config.yaml"
    if not pid_file.exists() or not cfg_path.exists():
        return None
    try:
        os_pid = int(pid_file.read_text(encoding="utf-8").strip())
        if not _pid_alive(os_pid):
            return None
        cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
        port = int(cfg.get("mixed-port") or 0)
        if port > 0 and check_proxy_reachable(f"http://127.0.0.1:{port}", timeout=0.15)["reachable"]:
            return port
    except Exception:
        return None
    return None


def _clash_verge_dirs() -> list[Path]:
    home = Path.home()
    if SYS_NAME == "Windows":
        appd = Path(os.environ.get("APPDATA", ""))
        return [
            appd / "io.github.clash-verge-rev.clash-verge-rev",
            appd / "clash-nyanpasu",
            appd / "mihomo-party",
        ]
    if SYS_NAME == "Darwin":
        sup = home / "Library" / "Application Support"
        return [
            sup / "io.github.clash-verge-rev.clash-verge-rev",
            sup / "clash-nyanpasu",
            sup / "mihomo-party",
        ]
    cfg = home / ".config"
    return [
        cfg / "io.github.clash-verge-rev.clash-verge-rev",
        cfg / "clash-nyanpasu",
        cfg / "mihomo-party",
    ]


def find_mihomo_exe() -> str | None:
    candidates: list[str] = [
        str(BIN_DIR / ("mihomo.exe" if SYS_NAME == "Windows" else "mihomo")),
        str(EXE_DIR / ("mihomo.exe" if SYS_NAME == "Windows" else "mihomo")),
        str(EXE_DIR / ("verge-mihomo.exe" if SYS_NAME == "Windows" else "verge-mihomo")),
    ]
    if SYS_NAME == "Windows":
        candidates.extend([
            r"C:\ProgramData\clash-verge-service\cores\verge-mihomo.exe",
            r"C:\ProgramData\clash-verge-service\cores\verge-mihomo-alpha.exe",
            os.path.expandvars(r"%LOCALAPPDATA%\Programs\Clash Verge\resources\verge-mihomo.exe"),
        ])
    elif SYS_NAME == "Darwin":
        candidates.extend([
            "/Applications/Clash Verge.app/Contents/MacOS/verge-mihomo",
            "/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev/verge-mihomo",
            str(Path.home() / "Library/Application Support/io.github.clash-verge-rev.clash-verge-rev/verge-mihomo"),
        ])
    for c in candidates:
        if c and os.path.exists(c):
            return c
    return shutil.which("mihomo") or shutil.which("verge-mihomo")


def install_mihomo_binary() -> dict:
    """Download official MetaCubeX Mihomo core into ~/.claudesos-lite/bin for standalone PCs without Clash."""
    existing = find_mihomo_exe()
    if existing:
        return {"ok": True, "path": existing, "already": True}
    BIN_DIR.mkdir(parents=True, exist_ok=True)
    mach = platform.machine().lower()
    is_arm = "arm" in mach or "aarch64" in mach
    ver = "v1.19.1"
    if SYS_NAME == "Windows":
        fname = f"mihomo-windows-{'arm64' if is_arm else 'amd64'}-{ver}.zip"
        out_bin = BIN_DIR / "mihomo.exe"
    elif SYS_NAME == "Darwin":
        fname = f"mihomo-darwin-{'arm64' if is_arm else 'amd64'}-{ver}.gz"
        out_bin = BIN_DIR / "mihomo"
    else:
        fname = f"mihomo-linux-{'arm64' if is_arm else 'amd64'}-{ver}.gz"
        out_bin = BIN_DIR / "mihomo"

    base_gh = f"https://github.com/MetaCubeX/mihomo/releases/download/{ver}/{fname}"
    urls = [
        base_gh,
        f"https://ghfast.top/{base_gh}",
        f"https://mirror.ghproxy.com/{base_gh}",
    ]
    tmp_arch = BIN_DIR / fname
    last_err = ""
    for u in urls:
        try:
            req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=25) as r:
                tmp_arch.write_bytes(r.read())
            if fname.endswith(".zip"):
                with zipfile.ZipFile(tmp_arch, "r") as zf:
                    exe_member = next((n for n in zf.namelist() if n.endswith(".exe")), None)
                    if not exe_member:
                        raise RuntimeError("压缩包中未找到 mihomo.exe")
                    out_bin.write_bytes(zf.read(exe_member))
            else:
                with gzip.open(tmp_arch, "rb") as gz:
                    out_bin.write_bytes(gz.read())
                os.chmod(out_bin, 0o755)
            tmp_arch.unlink(missing_ok=True)
            return {"ok": True, "path": str(out_bin)}
        except Exception as e:
            last_err = str(e)
            tmp_arch.unlink(missing_ok=True)
    return {"ok": False, "error": f"自动下载 mihomo 失败（{last_err}）。也可安装 Clash Verge Rev 或手动放入 {BIN_DIR}"}


def find_browsers() -> dict[str, str]:
    found: dict[str, str] = {}
    if SYS_NAME == "Windows":
        cands = {
            "chrome": [
                r"C:\Program Files\Google\Chrome\Application\chrome.exe",
                r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
                os.path.expandvars(r"%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"),
            ],
            "edge": [
                r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
                r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
            ],
        }
    elif SYS_NAME == "Darwin":
        cands = {
            "chrome": ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"],
            "edge": ["/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"],
        }
    else:
        cands = {
            "chrome": [p for p in [shutil.which("google-chrome"), shutil.which("chromium"), shutil.which("chromium-browser")] if p],
            "edge": [p for p in [shutil.which("microsoft-edge")] if p],
        }
    for key, paths in cands.items():
        for p in paths:
            if p and os.path.exists(p):
                found[key] = p
                break
    return found


def find_editors() -> dict[str, str]:
    found: dict[str, str] = {}
    for key, cmds in {
        "vscode": ["code.cmd", "code"],
        "cursor": ["cursor.cmd", "cursor"],
        "antigravity": ["antigravity.cmd", "antigravity"],
    }.items():
        for c in cmds:
            p = shutil.which(c)
            if p:
                found[key] = p
                break
    return found


def get_system_proxy() -> str:
    if SYS_NAME == "Windows":
        try:
            import winreg
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Internet Settings") as k:
                enabled, _ = winreg.QueryValueEx(k, "ProxyEnable")
                server, _ = winreg.QueryValueEx(k, "ProxyServer")
                if enabled and server:
                    return str(server)
        except Exception:
            pass
    elif SYS_NAME == "Darwin":
        code, out = dc.run_cmd(["scutil", "--proxy"], timeout=3)
        if code == 0 and "HTTPEnable : 1" in out:
            m_h = re.search(r"HTTPProxy\s*:\s*(\S+)", out)
            m_p = re.search(r"HTTPPort\s*:\s*(\d+)", out)
            if m_h and m_p:
                return f"http://{m_h.group(1)}:{m_p.group(1)}"
    return os.environ.get("HTTPS_PROXY") or os.environ.get("HTTP_PROXY") or ""


def get_os_timezone() -> dict:
    """Return both human-readable OS timezone label and normalized IANA-like info."""
    if SYS_NAME == "Windows":
        code, out = dc.run_cmd(["tzutil", "/g"], timeout=3)
        win_id = out.strip() if code == 0 and out.strip() else (time.tzname[0] if time.tzname else "未知")
        disp = time.tzname[0] if time.tzname else win_id
        return {"id": win_id, "label": f"{disp} ({win_id})" if disp != win_id else win_id}
    if SYS_NAME == "Darwin":
        code, out = dc.run_cmd(["readlink", "/etc/localtime"], timeout=3)
        iana = out.strip().split("zoneinfo/")[-1] if code == 0 and "zoneinfo/" in out else (time.tzname[0] if time.tzname else "未知")
        return {"id": iana, "label": iana}
    return {"id": time.tzname[0] if time.tzname else "未知", "label": time.tzname[0] if time.tzname else "未知"}


def is_timezone_aligned(os_tz_id: str, exit_iana: str) -> bool:
    if not exit_iana:
        return False
    low = os_tz_id.lower()
    if exit_iana.lower() in low:
        return True
    for kw, ianas in WIN_TZ_MATCH_GROUPS.items():
        if kw in low and exit_iana in ianas:
            return True
    return False


def set_os_timezone(iana: str) -> dict:
    if not iana:
        return {"ok": False, "error": "缺少目标 IANA 时区"}
    if SYS_NAME == "Windows":
        win_tz = IANA_TO_WIN_TZ.get(iana)
        if not win_tz:
            return {"ok": False, "error": f"暂不支持一键切换该时区：{iana}"}
        proc = subprocess.run(["tzutil", "/s", win_tz], capture_output=True, text=True, encoding="utf-8", errors="replace")
        if proc.returncode != 0:
            return {"ok": False, "error": (proc.stderr or proc.stdout or "tzutil 执行失败（可能需要管理员权限）").strip()}
        return {"ok": True, "timezone": get_os_timezone()}
    if SYS_NAME == "Darwin":
        script = f'do shell script "systemsetup -settimezone {iana}" with administrator privileges'
        proc = subprocess.run(["osascript", "-e", script], capture_output=True, text=True, encoding="utf-8", errors="replace")
        if proc.returncode != 0:
            return {"ok": False, "error": f"需要手动输入密码或运行：sudo systemsetup -settimezone {iana}"}
        return {"ok": True, "timezone": get_os_timezone()}
    return {"ok": False, "error": f"Linux 请手动执行：sudo timedatectl set-timezone {iana}"}


def reset_os_timezone() -> dict:
    return set_os_timezone("Asia/Shanghai")


def check_proxy_reachable(proxy_url: str, timeout: float = 0.35) -> dict:
    if not proxy_url:
        return {"configured": False, "reachable": False, "host": "", "port": 0}
    m = re.match(r"^(?:https?|socks5?)://([^:/]+):(\d+)", proxy_url.strip(), re.I)
    if not m:
        return {"configured": True, "reachable": False, "host": "", "port": 0}
    host, port = m.group(1), int(m.group(2))
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(timeout)
    try:
        ok = s.connect_ex((host, port)) == 0
    except Exception:
        ok = False
    finally:
        s.close()
    return {"configured": True, "reachable": ok, "host": host, "port": port}


def probe_local_proxy_ports() -> list[int]:
    ports = [7897, 7890, 7899, 10808, 10809, 20171]
    open_ports: list[int] = []
    for port in ports:
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(0.15)
        try:
            if s.connect_ex(("127.0.0.1", port)) == 0:
                open_ports.append(port)
        except Exception:
            pass
        finally:
            s.close()
    return open_ports


def _parse_yaml_scalar(val: str):
    v = val.strip()
    if not v or v in ("null", "~"):
        return None
    if (v.startswith('"') and v.endswith('"')) or (v.startswith("'") and v.endswith("'")):
        return v[1:-1]
    low = v.lower()
    if low == "true":
        return True
    if low == "false":
        return False
    if re.fullmatch(r"-?\d+", v):
        try:
            return int(v)
        except Exception:
            pass
    return v


def _split_yaml_flow_items(inner: str) -> list[str]:
    parts: list[str] = []
    buf: list[str] = []
    depth = 0
    quote: str | None = None
    esc = False
    for ch in inner:
        if esc:
            buf.append(ch)
            esc = False
            continue
        if quote:
            buf.append(ch)
            if ch == "\\" and quote == '"':
                esc = True
            elif ch == quote:
                quote = None
            continue
        if ch in ('"', "'"):
            quote = ch
            buf.append(ch)
        elif ch in ("{", "["):
            depth += 1
            buf.append(ch)
        elif ch in ("}", "]"):
            depth = max(0, depth - 1)
            buf.append(ch)
        elif ch == "," and depth == 0:
            parts.append("".join(buf).strip())
            buf = []
        else:
            buf.append(ch)
    if buf:
        parts.append("".join(buf).strip())
    return [x for x in parts if x]


def _parse_yaml_flow_dict(inner: str) -> dict:
    out: dict = {}
    for item in _split_yaml_flow_items(inner):
        if ":" not in item:
            continue
        k, v = item.split(":", 1)
        key = k.strip().strip("'\"")
        vs = v.strip()
        if vs.startswith("{") and vs.endswith("}"):
            out[key] = _parse_yaml_flow_dict(vs[1:-1])
        elif vs.startswith("[") and vs.endswith("]"):
            out[key] = [_parse_yaml_scalar(x) for x in _split_yaml_flow_items(vs[1:-1])]
        else:
            out[key] = _parse_yaml_scalar(vs)
    return out


def _safe_load_yaml(path: Path) -> dict:
    if not path.exists():
        return {}
    raw = path.read_text(encoding="utf-8", errors="replace")
    if yaml:
        try:
            data = yaml.safe_load(raw)
            return data if isinstance(data, dict) else {}
        except Exception:
            pass
    # Pure-stdlib full fallback for Clash Verge configs & profiles.yaml (flow `{...}` + indented block YAML)
    result: dict = {}
    section: str | None = None
    cur_item: dict | None = None
    cur_sub_key: str | None = None
    cur_item_indent = -1

    for line in raw.splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        indent = len(line) - len(line.lstrip(" "))
        st = line.strip()
        if indent == 0 and ":" in st and not st.startswith("-"):
            k, v = st.split(":", 1)
            k = k.strip()
            v = v.strip()
            cur_item = None
            cur_sub_key = None
            if k in ("proxies", "items") and not v:
                section = k
                result.setdefault(k, [])
            else:
                section = None
                if v:
                    result[k] = _parse_yaml_scalar(v)
            continue

        if not section:
            continue
        if st.startswith("- "):
            rest = st[2:].strip()
            cur_sub_key = None
            if rest.startswith("{") and rest.endswith("}"):
                cur_item = _parse_yaml_flow_dict(rest[1:-1])
                result[section].append(cur_item)
                cur_item = None
                continue
            cur_item = {}
            cur_item_indent = indent
            result[section].append(cur_item)
            if ":" in rest:
                ik, iv = rest.split(":", 1)
                ik = ik.strip().strip("'\"")
                iv = iv.strip()
                if iv.startswith("{") and iv.endswith("}"):
                    cur_item[ik] = _parse_yaml_flow_dict(iv[1:-1])
                elif iv:
                    cur_item[ik] = _parse_yaml_scalar(iv)
                else:
                    cur_sub_key = ik
                    cur_item[ik] = {}
            continue

        if cur_item is not None and ":" in st:
            ik, iv = st.split(":", 1)
            ik = ik.strip().strip("'\"")
            iv = iv.strip()
            if cur_sub_key and indent > cur_item_indent + 2 and isinstance(cur_item.get(cur_sub_key), dict):
                cur_item[cur_sub_key][ik] = _parse_yaml_scalar(iv) if iv else {}
            else:
                cur_sub_key = None
                if iv.startswith("{") and iv.endswith("}"):
                    cur_item[ik] = _parse_yaml_flow_dict(iv[1:-1])
                elif iv:
                    cur_item[ik] = _parse_yaml_scalar(iv)
                else:
                    cur_sub_key = ik
                    cur_item[ik] = {}
    return result


def _sanitize_node_summary(p: dict, source_id: str, idx: int) -> dict | None:
    if not isinstance(p, dict) or not p.get("name") or not p.get("type"):
        return None
    name = str(p["name"])
    ptype = str(p["type"])
    low = name.lower()
    is_res_hint = any(k in low for k in ["resid", "家宽", "住宅", "isp", "nodemach", "static", "静态"])
    return {
        "uid": f"{source_id}::{idx}",
        "source_id": source_id,
        "name": name,
        "type": ptype,
        "has_dialer": bool(p.get("dialer-proxy")),
        "is_residential_hint": is_res_hint,
    }


def list_clash_sources() -> dict:
    sources: list[dict] = []
    for base_dir in _clash_verge_dirs():
        if not base_dir.exists():
            continue
        client_label = "Clash Verge Rev" if "clash-verge" in base_dir.name else base_dir.name
        active_file = base_dir / "clash-verge.yaml"
        if active_file.exists():
            active_data = _safe_load_yaml(active_file)
            active_proxies = active_data.get("proxies") or []
            nodes = [s for i, p in enumerate(active_proxies) if (s := _sanitize_node_summary(p, f"{base_dir.name}::active", i))]
            if nodes:
                sources.append({
                    "id": f"{base_dir.name}::active",
                    "title": f"{client_label} · 当前生效配置",
                    "subtitle": f"当前配置 · {len(nodes)} 个可导入节点",
                    "node_count": len(nodes),
                    "nodes": nodes,
                })

        prof_yaml = _safe_load_yaml(base_dir / "profiles.yaml")
        for item in prof_yaml.get("items") or []:
            if not isinstance(item, dict):
                continue
            fname = item.get("file")
            if not fname or not str(fname).endswith(".yaml"):
                continue
            fpath = base_dir / "profiles" / str(fname)
            pdata = _safe_load_yaml(fpath)
            px = pdata.get("proxies") or []
            if px:
                sid = f"{base_dir.name}::file::{item.get('uid', fname)}"
                nodes = [s for i, p in enumerate(px) if (s := _sanitize_node_summary(p, sid, i))]
                if nodes:
                    disp_name = item.get("name") or item.get("uid") or fname
                    sources.append({
                        "id": sid,
                        "title": f"{client_label} · {disp_name}",
                        "subtitle": f"{item.get('type', 'profile')} · {len(nodes)} 个可导入节点",
                        "node_count": len(nodes),
                        "nodes": nodes,
                    })

    return {
        "ok": True,
        "os": SYS_NAME,
        "has_mihomo": bool(find_mihomo_exe()),
        "open_ports": probe_local_proxy_ports(),
        "sources": sources,
    }


def _resolve_clash_raw_proxy(node_uid: str) -> dict | None:
    if not node_uid or "::" not in node_uid:
        return None
    parts = node_uid.split("::")
    try:
        idx = int(parts[-1])
    except ValueError:
        return None

    dir_key = parts[0]
    base_dir = next((d for d in _clash_verge_dirs() if d.name == dir_key), None)
    if not base_dir or not base_dir.exists():
        return None

    target_file: Path | None = None
    if len(parts) == 3 and parts[1] == "active":
        target_file = base_dir / "clash-verge.yaml"
    elif len(parts) == 4 and parts[1] == "file":
        uid = parts[2]
        prof_yaml = _safe_load_yaml(base_dir / "profiles.yaml")
        for item in prof_yaml.get("items") or []:
            if str(item.get("uid")) == uid and item.get("file"):
                target_file = base_dir / "profiles" / str(item["file"])
                break

    if not target_file or not target_file.exists():
        return None
    data = _safe_load_yaml(target_file)
    proxies = data.get("proxies") or []
    if 0 <= idx < len(proxies) and isinstance(proxies[idx], dict):
        return dict(proxies[idx])
    return None


def _parse_manual_proxy_dict(spec: str, label: str = "manual-node") -> dict | None:
    s = (spec or "").strip()
    if not s:
        return None
    if re.match(r"^\d{2,5}$", s):
        return {"name": label, "type": "http", "server": "127.0.0.1", "port": int(s)}
    m = re.match(r"^(socks5h?|https?)://(?:([^:@]+):([^@]+)@)?([^:/]+):(\d+)$", s, re.I)
    if not m:
        return None
    scheme, user, pwd, host, port = m.groups()
    ptype = "socks5" if scheme.lower().startswith("socks") else "http"
    d: dict = {"name": label, "type": ptype, "server": host, "port": int(port)}
    if user and pwd:
        d["username"] = user
        d["password"] = pwd
    return d


def _pick_free_port(start: int = 18960) -> int:
    for p in range(start, start + 60):
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        try:
            s.bind(("127.0.0.1", p))
            return p
        except OSError:
            pass
        finally:
            s.close()
    return 0


def start_isolated_mihomo(
    pid: str,
    mode: str,
    transit_uid: str,
    exit_uid: str,
    manual_exit: str,
    dns_server: str = "1.1.1.1",
    transit_snap: dict | None = None,
    exit_snap: dict | None = None,
) -> dict:
    mihomo = find_mihomo_exe()
    if not mihomo:
        return {"ok": False, "error": "本机未找到 mihomo 核心。请在第 2 步点「一键安装官方 mihomo 核心」，或先安装 Clash Verge Rev。"}

    proxies_list: list[dict] = []
    final_name = ""

    if mode == "chain":
        if isinstance(transit_snap, dict) and transit_snap.get("server"):
            p1 = dict(transit_snap)
        elif transit_uid.startswith("local-port:"):
            lp = int(transit_uid.split(":", 1)[1])
            p1 = {"name": "hop1_transit", "type": "http", "server": "127.0.0.1", "port": lp}
        else:
            p1 = _resolve_clash_raw_proxy(transit_uid)
        if not p1:
            return {"ok": False, "error": "未找到选中的第 1 跳中转节点"}
        p1["name"] = "hop1_transit"
        p1.pop("dialer-proxy", None)

        if isinstance(exit_snap, dict) and exit_snap.get("server"):
            p2 = dict(exit_snap)
        else:
            p2 = _resolve_clash_raw_proxy(exit_uid) if exit_uid else _parse_manual_proxy_dict(manual_exit, "hop2_exit")
        if not p2:
            return {"ok": False, "error": "请选择或填写有效的第 2 跳住宅出口节点"}
        p2["name"] = "hop2_exit"
        p2["dialer-proxy"] = "hop1_transit"
        proxies_list = [p1, p2]
        final_name = "hop2_exit"
    else:
        if isinstance(exit_snap, dict) and exit_snap.get("server"):
            p1 = dict(exit_snap)
        else:
            p1 = _resolve_clash_raw_proxy(exit_uid) if exit_uid else _parse_manual_proxy_dict(manual_exit, "single_exit")
        if not p1:
            return {"ok": False, "error": "请选择节点或填写有效代理"}
        p1["name"] = "single_exit"
        proxies_list = [p1]
        final_name = "single_exit"

    stop_isolated_mihomo(pid)

    run_dir = PROFILES_DIR / pid / "mihomo"
    run_dir.mkdir(parents=True, exist_ok=True)
    pid_file = run_dir / "mihomo.pid"

    port = _pick_free_port(18960)
    if not port:
        return {"ok": False, "error": "无可用本地代理端口"}

    cfg_path = run_dir / "config.yaml"
    log_path = run_dir / "mihomo.log"

    cfg = {
        "mixed-port": port,
        "bind-address": "127.0.0.1",
        "mode": "rule",
        "log-level": "warning",
        "dns": {
            "enable": False,
        },
        "proxies": proxies_list,
        "rules": [f"MATCH,{final_name}"],
    }
    # Write JSON-syntax YAML (strict YAML 1.2 subset, works even without PyYAML!)
    cfg_path.write_text(json.dumps(cfg, ensure_ascii=False, indent=2), encoding="utf-8")

    chk = subprocess.run([mihomo, "-t", "-d", str(run_dir), "-f", str(cfg_path)], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if chk.returncode != 0:
        return {"ok": False, "error": "节点配置校验失败：" + (chk.stdout or chk.stderr)[-220:]}

    log_f = open(log_path, "wb")
    creation = (getattr(subprocess, "CREATE_NO_WINDOW", 0) | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)) if SYS_NAME == "Windows" else 0
    proc = subprocess.Popen(
        [mihomo, "-d", str(run_dir), "-f", str(cfg_path)],
        stdout=log_f,
        stderr=log_f,
        creationflags=creation,
        start_new_session=(SYS_NAME != "Windows"),
        close_fds=True,
    )
    try:
        pid_file.write_text(str(proc.pid), encoding="utf-8")
    except Exception:
        pass

    proxy_url = f"http://127.0.0.1:{port}"
    ready = False
    for _ in range(15):
        if proc.poll() is not None:
            break
        if check_proxy_reachable(proxy_url, timeout=0.15)["reachable"]:
            ready = True
            break
        time.sleep(0.2)

    if not ready:
        try:
            proc.terminate()
        except Exception:
            pass
        return {"ok": False, "error": "轻量代理端口启动超时"}

    with _MIHOMO_LOCK:
        _MIHOMO_PROCS[pid] = {"proc": proc, "port": port, "log_file": log_f}
    return {"ok": True, "proxy_url": proxy_url, "port": port}


def stop_isolated_mihomo(pid: str) -> dict:
    with _MIHOMO_LOCK:
        info = _MIHOMO_PROCS.pop(pid, None)
    if info:
        p = info.get("proc")
        if p and p.poll() is None:
            try:
                p.terminate()
                p.wait(timeout=2)
            except Exception:
                pass
        lf = info.get("log_file")
        if lf:
            try:
                lf.close()
            except Exception:
                pass
    pid_file = PROFILES_DIR / pid / "mihomo" / "mihomo.pid"
    if pid_file.exists():
        try:
            old_pid = int(pid_file.read_text(encoding="utf-8").strip())
            if _pid_alive(old_pid):
                if SYS_NAME == "Windows":
                    subprocess.run(["taskkill", "/F", "/PID", str(old_pid)], capture_output=True)
                else:
                    os.kill(old_pid, 15)
        except Exception:
            pass
        pid_file.unlink(missing_ok=True)
    return {"ok": True}


def _curl_json(url: str, proxy: str | None = None, noproxy: bool = False, ipv6_only: bool = False, timeout: int = 11) -> dict | None:
    curl_bin = "curl.exe" if SYS_NAME == "Windows" else "curl"
    cmd = [curl_bin, "-6" if ipv6_only else "-4", "-s", "-m", str(timeout), "-A", "Mozilla/5.0"]
    if noproxy:
        cmd.extend(["--noproxy", "*"])
    elif proxy:
        cmd.extend(["-x", proxy])
    cmd.append(url)
    code, out = dc.run_cmd(cmd, timeout=timeout + 2)
    if code == 0 and out.startswith("{"):
        try:
            data = json.loads(out)
            if isinstance(data, dict) and not data.get("error"):
                return data
        except Exception:
            pass
    return None


def inspect_ip_exit(proxy: str = "", noproxy: bool = False) -> dict:
    proxy = proxy.strip()
    if proxy and not re.match(r"^(https?|socks5?)://[^\s]+$", proxy, re.I):
        if re.match(r"^\d{2,5}$", proxy):
            proxy = f"http://127.0.0.1:{proxy}"
        else:
            return {"ok": False, "error": "代理格式应为 http://127.0.0.1:7897 或纯端口号"}

    if proxy and not check_proxy_reachable(proxy)["reachable"]:
        return {"ok": False, "error": f"代理端口未监听或无法连接：{proxy}"}

    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        f_ippure = pool.submit(_curl_json, "https://my.ippure.com/v1/info", proxy or None, noproxy, False, 11)
        f_ipinfo = pool.submit(_curl_json, "https://ipinfo.io/json", proxy or None, noproxy, False, 11)
        f_edge = pool.submit(_curl_json, "https://claudesos.com/api/env-check", proxy or None, noproxy, False, 11)
        f_ipapi = pool.submit(_curl_json, "http://ip-api.com/json/?fields=status,countryCode,regionName,city,isp,org,as,proxy,hosting,mobile,query", proxy or None, noproxy, False, 8)
        f_v6 = pool.submit(_curl_json, "https://api64.ipify.org?format=json", proxy or None, noproxy, True, 4)

        ippure = f_ippure.result()
        ipinfo = f_ipinfo.result()
        edge = f_edge.result()
        ipapi = f_ipapi.result()
        if isinstance(ipapi, dict) and ipapi.get("status") == "fail":
            ipapi = None
        v6_res = f_v6.result()

    if not ippure and not ipinfo and not edge and not ipapi:
        return {"ok": False, "error": "节点握手或外网测速超时：若选了单节点直连海外 SOCKS5（无国内中转）或开着 TUN 虚拟网卡，直连极易丢包超时。请点上一步改选「双跳链路隔离（当前 Clash 端口 → 该住宅节点）」重试！"}

    ip = (ippure or {}).get("ip") or (ipinfo or {}).get("ip") or (ipapi or {}).get("query") or "未知"
    masked_ip = dc.mask_ip(ip) if ip != "未知" else ((edge or {}).get("maskedIp") or "未知")
    country = ((ippure or {}).get("countryCode") or (ipinfo or {}).get("country") or (ipapi or {}).get("countryCode") or (edge or {}).get("country") or "").upper()
    region = (ippure or {}).get("region") or (ipinfo or {}).get("region") or (ipapi or {}).get("regionName") or (edge or {}).get("region") or ""
    city = (ippure or {}).get("city") or (ipinfo or {}).get("city") or (ipapi or {}).get("city") or (edge or {}).get("city") or ""
    postal = (ippure or {}).get("postalCode") or (ipinfo or {}).get("postal") or ""
    tz = (ippure or {}).get("timezone") or (ipinfo or {}).get("timezone") or (edge or {}).get("timezone") or ""

    asn_num = (ippure or {}).get("asn") or ""
    ipinfo_org = (ipinfo or {}).get("org") or ""
    ippure_org = (ippure or {}).get("asOrganization") or ""
    edge_org = (edge or {}).get("asOrganization") or ""
    ipapi_org = ((ipapi or {}).get("org") or (ipapi or {}).get("isp") or (ipapi or {}).get("as") or "")
    org_display = ipinfo_org or (f"AS{asn_num} {ippure_org}".strip() if asn_num else (edge_org or ipapi_org)) or "未知运营商"

    fraud_score = (ippure or {}).get("fraudScore")
    is_res = (ippure or {}).get("isResidential")
    is_bcast = (ippure or {}).get("isBroadcast")
    ipapi_hosting = bool((ipapi or {}).get("hosting"))
    ipapi_proxy = bool((ipapi or {}).get("proxy"))
    is_unsupported = (not country) or (country in dc.UNSUPPORTED_COUNTRIES)

    lower_orgs = f"{ipinfo_org} {ippure_org} {edge_org} {ipapi_org}".lower()
    is_dc_kw = dc._match_keywords(lower_orgs, dc.DATACENTER_KEYWORDS) or ((edge or {}).get("networkType") == "datacenter") or ipapi_hosting or ipapi_proxy

    v6_ip = (v6_res or {}).get("ip") if isinstance(v6_res, dict) else None
    has_v6_exit = bool(v6_ip and ":" in str(v6_ip))

    if is_unsupported:
        verdict = "非支持地区（禁止开新号）"
        level = "red"
    elif (fraud_score is not None and fraud_score >= 50) or (is_res is False and is_dc_kw):
        verdict = "机房 / 高风险特征（不建议注册主力号）"
        level = "red"
    elif is_res is True and (fraud_score is not None and fraud_score <= 20) and not is_bcast and not is_dc_kw:
        verdict = "多库初筛为住宅（未覆盖 Anthropic / IPQS 内部库）"
        level = "green"
    else:
        verdict = "多库存在机房/代理标记或中风险特征（慎用于开新号）"
        level = "amber"

    return {
        "ok": True,
        "mode": "直连裸连出口" if noproxy else (f"独立代理 {proxy}" if proxy else "当前默认/TUN 出口"),
        "ip": ip,
        "masked_ip": masked_ip,
        "country": country,
        "region": region,
        "city": city,
        "postal": postal,
        "timezone": tz,
        "org": org_display,
        "fraud_score": fraud_score,
        "is_residential": is_res,
        "is_broadcast": is_bcast,
        "is_dc_kw": is_dc_kw,
        "ipapi_hosting": ipapi_hosting,
        "ipapi_proxy": ipapi_proxy,
        "multi_feed_sources": sum(1 for x in (ippure, ipinfo, edge, ipapi) if x),
        "is_unsupported": is_unsupported,
        "edge_colo": (edge or {}).get("colo") or "",
        "has_v6_exit": has_v6_exit,
        "verdict": verdict,
        "level": level,
    }


def _load_profiles() -> list[dict]:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not INDEX_FILE.exists():
        return []
    try:
        return json.loads(INDEX_FILE.read_text(encoding="utf-8"))
    except Exception:
        return []


def _save_profiles(items: list[dict]) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    INDEX_FILE.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")


def _dir_size_mb(path: Path) -> float:
    if not path.exists():
        return 0.0
    total = 0
    for root, _, files in os.walk(path):
        for f in files:
            try:
                total += (Path(root) / f).stat().st_size
            except Exception:
                pass
    return round(total / (1024 * 1024), 1)


def _slugify(name: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9_-]+", "-", name).strip("-").lower()
    return slug or f"env-{int(time.time())}"


def _write_profile_hardening(chrome_dir: Path) -> None:
    default_dir = chrome_dir / "Default"
    default_dir.mkdir(parents=True, exist_ok=True)
    pref_path = default_dir / "Preferences"
    prefs: dict = {}
    if pref_path.exists():
        try:
            prefs = json.loads(pref_path.read_text(encoding="utf-8"))
        except Exception:
            prefs = {}
    prefs["webrtc"] = {
        "ip_handling_policy": "disable_non_proxied_udp",
        "multiple_routes_enabled": False,
        "nonproxied_udp_enabled": False,
    }
    prefs.setdefault("intl", {})["accept_languages"] = "en-US,en"
    pref_path.write_text(json.dumps(prefs, ensure_ascii=False, indent=2), encoding="utf-8")


def _check_git_repo(project_dir: str) -> dict:
    if not project_dir or not os.path.isdir(project_dir):
        return {"bound": False, "is_git": False, "clean": False, "note": "未绑定项目目录"}
    git_dir = os.path.join(project_dir, ".git")
    if not os.path.isdir(git_dir):
        return {"bound": True, "is_git": False, "clean": False, "note": "非 Git 目录（跑 Agent 前建议 git init）"}
    code, out = dc.run_cmd(["git", "-C", project_dir, "status", "--porcelain"], timeout=4)
    if code == 0 and not out.strip():
        return {"bound": True, "is_git": True, "clean": True, "note": "Git 工作区干净"}
    return {"bound": True, "is_git": True, "clean": False, "note": "Git 有未提交改动"}


def ensure_container_proxy(pf: dict) -> dict:
    pid = pf["id"]
    pmode = pf.get("proxy_mode") or "port"
    if pmode in ("node", "chain"):
        with _MIHOMO_LOCK:
            info = _MIHOMO_PROCS.get(pid)
            if info and info["proc"].poll() is None:
                p_url = f"http://127.0.0.1:{info['port']}"
                if check_proxy_reachable(p_url, timeout=0.25)["reachable"]:
                    return {"ok": True, "proxy_url": p_url}
        live_port = _discover_container_mihomo_port(pid)
        if live_port:
            return {"ok": True, "proxy_url": f"http://127.0.0.1:{live_port}"}
        return start_isolated_mihomo(
            pid=pid,
            mode=pmode,
            transit_uid=pf.get("transit_uid", ""),
            exit_uid=pf.get("exit_uid", ""),
            manual_exit=pf.get("manual_exit", ""),
            dns_server=pf.get("dns_server", "1.1.1.1"),
            transit_snap=pf.get("transit_snapshot"),
            exit_snap=pf.get("exit_snapshot"),
        )
    px = (pf.get("proxy") or "").strip()
    if px and not check_proxy_reachable(px, timeout=0.4)["reachable"]:
        return {"ok": False, "error": f"Fail-Closed 熔断：绑定的端口 {px} 未启动或不可达，已阻止裸连打开！"}
    return {"ok": True, "proxy_url": px}


def run_11_gate(pid: str) -> dict:
    items = _load_profiles()
    pf = next((x for x in items if x["id"] == pid), None)
    if not pf:
        return {"ok": False, "error": "未找到容器"}

    px_ensure = ensure_container_proxy(pf)
    if not px_ensure.get("ok"):
        return {"ok": False, "error": px_ensure.get("error", "代理启动失败")}

    proxy = px_ensure.get("proxy_url", "").strip()
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        f_ip = pool.submit(inspect_ip_exit, proxy)
        f_host4 = pool.submit(dc.check_ipv4)
        f_tun = pool.submit(dc.check_tun)
        ip_res = f_ip.result()
        host_ipv4 = f_host4.result()
        tun = f_tun.result()

    px_reach = check_proxy_reachable(proxy)
    ipv6 = dc.check_ipv6({"is_unsupported": False})
    env = dc.check_env_vars()
    cache = dc.check_local_cache()
    git_info = _check_git_repo(pf.get("project_dir", ""))

    checks = []
    # 1. 独立代理端口实测连通（TUN 依赖全局规则，诚实标 warn）
    if proxy:
        checks.append(("1. 独立代理端口在线", "pass" if px_reach["reachable"] else "fail", f"{proxy} ({pf.get('chain_label') or '已绑定'})"))
    else:
        checks.append(("1. 代理 / TUN 通道", "warn", "未独立起端口，依赖系统 Clash/TUN 规则（其他软件可能直连或规则漏走）"))

    # 2. Fail-Closed + DNS / QUIC 防漏硬参数
    if proxy:
        checks.append(("2. DNS / QUIC / 断网锁死", "pass", "启动将强制注入 --proxy-server + --disable-quic + --host-resolver-rules"))
    else:
        checks.append(("2. DNS / QUIC / 断网锁死", "warn", "全局 TUN 模式无法锁死 --host-resolver-rules（代理断开或浏览器 QUIC 可能走本地）"))

    # 3. 出口地区合规
    if ip_res.get("ok"):
        checks.append(("3. 出口地区合规", "fail" if ip_res["is_unsupported"] else "pass", f"{ip_res['country']} · {ip_res['city']}"))
    else:
        checks.append(("3. 出口地区合规", "fail", ip_res.get("error", "测速超时")))

    # 4. IPPure 欺诈评分
    if ip_res.get("ok") and ip_res.get("fraud_score") is not None:
        fs = ip_res["fraud_score"]
        st = "pass" if fs <= 15 else ("warn" if fs < 50 else "fail")
        checks.append(("4. IPPure 欺诈评分", st, f"{fs} / 100"))
    else:
        checks.append(("4. IPPure 欺诈评分", "warn", "未取得分值"))

    # 5. 多库住宅/机房交叉（IPPure + ipinfo + ip-api + CF Edge）
    if ip_res.get("ok"):
        res_b = ip_res.get("is_residential")
        dc_hit = ip_res.get("is_dc_kw")
        bcast = ip_res.get("is_broadcast")
        if res_b is True and not dc_hit and not bcast:
            checks.append(("5. 多库住宅交叉判定", "pass", f"IPPure 家宽且 ip-api/CF 未见机房代理标记 · {ip_res['org']}"))
        elif res_b is False and dc_hit:
            checks.append(("5. 多库住宅交叉判定", "fail", f"机房/Hosting 属性 (isResidential={res_b}, host/proxy={ip_res.get('ipapi_hosting') or ip_res.get('ipapi_proxy')})"))
        else:
            checks.append(("5. 多库住宅交叉判定", "warn", f"住宅={res_b} / 机房或代理标记={dc_hit} / 广播={bcast} · {ip_res['org']}"))
    else:
        checks.append(("5. 多库住宅交叉判定", "fail", "外网交叉检查失败"))

    # 6. 双端 IPv6 防泄漏（本机 + 代理出口双查）
    proxy_v6_leak = bool(ip_res.get("has_v6_exit")) if ip_res.get("ok") else False
    host_v6_leak = bool(ipv6.get("has_ipv6"))
    if proxy_v6_leak or host_v6_leak:
        v6_msg = f"宿主机 v6={'泄漏' if host_v6_leak else '无'} / 容器出口 v6={'泄漏' if proxy_v6_leak else '无'}"
        checks.append(("6. 双端 IPv6 防泄漏", "fail", v6_msg))
    else:
        checks.append(("6. 双端 IPv6 防泄漏", "pass", "宿主机与容器代理出口均未检出公网 IPv6"))

    # 7. 宿主机环境变量与历史缓存纯净度（不自欺欺人，有污染直接标黄）
    n_env = len(env["conflict_keys"])
    n_cache = len(cache["found"])
    if n_env > 0 or n_cache > 0:
        host_env_msg = f"宿主机仍有 {n_env} 个冲突变量 ({'、'.join(env['conflict_keys']) or '无'})、{n_cache} 处旧缓存；回第 1 步点清理才彻底干净"
        checks.append(("7. 宿主机污染实况", "warn", host_env_msg))
    else:
        checks.append(("7. 宿主机污染实况", "pass", "宿主机无冲突 ANTHROPIC_* 变量与旧号缓存"))

    # 8. 宿主机默认出口风险（防止用户误从普通浏览器/桌面端直连暴露）
    if host_ipv4.get("is_unsupported") or host_ipv4.get("is_dc") or host_ipv4.get("is_unverified"):
        checks.append(("8. 宿主机默认出口风险", "warn", f"你本机默认网络仍是「{host_ipv4.get('summary', '非家宽')}」，切勿用普通 Chrome 或非隔离终端登号"))
    else:
        checks.append(("8. 宿主机默认出口风险", "pass", f"本机默认出口正常 ({host_ipv4.get('summary', '')})"))

    # 9. 系统时区对照
    os_tz = get_os_timezone()
    exit_tz = ip_res.get("timezone", "") if ip_res.get("ok") else ""
    tz_ok = is_timezone_aligned(os_tz["id"], exit_tz)
    tz_msg = f"本机 {os_tz['label']} {'==' if tz_ok else '≠'} 出口 {exit_tz or '未知'}（网页 JS 会直接读系统时区）"
    checks.append(("9. 系统时区对齐", "pass" if tz_ok else "warn", tz_msg))

    # 10. 物理能力边界（永远不给虚假通过）
    proj_note = git_info["note"]
    bound_msg = f"零虚拟机不改 WebGL/Canvas/字体硬件指纹、不接管桌面端（{proj_note}）"
    checks.append(("10. 物理边界提示", "warn", bound_msg))

    passed = sum(1 for _, st, _ in checks if st == "pass")
    failed = sum(1 for _, st, _ in checks if st == "fail")
    warned = sum(1 for _, st, _ in checks if st == "warn")
    return {
        "ok": True,
        "proxy_url": proxy,
        "passed": passed,
        "total": len(checks),
        "failed": failed,
        "warned": warned,
        "tz_aligned": tz_ok,
        "os_timezone": os_tz,
        "exit_timezone": exit_tz,
        "can_switch_tz": exit_tz in IANA_TO_WIN_TZ or SYS_NAME == "Darwin",
        "has_host_contamination": bool(n_env > 0 or n_cache > 0),
        "host_env_summary": env.get("summary", ""),
        "host_cache_summary": cache.get("summary", ""),
        "host_default_summary": host_ipv4.get("summary", ""),
        "ip_res": ip_res,
        "checks": [{"name": n, "status": s, "detail": d} for n, s, d in checks],
    }


def list_profiles_payload() -> dict:
    items = _load_profiles()
    out = []
    for p in items:
        pid = p["id"]
        with _MIHOMO_LOCK:
            m_info = _MIHOMO_PROCS.get(pid)
            m_port = m_info["port"] if (m_info and m_info["proc"].poll() is None) else None
        if not m_port and (p.get("proxy_mode") in ("node", "chain")):
            m_port = _discover_container_mihomo_port(pid)
        effective_proxy = f"http://127.0.0.1:{m_port}" if m_port else p.get("proxy", "")
        px = check_proxy_reachable(effective_proxy, timeout=0.15)
        out.append({
            **p,
            "size_mb": _dir_size_mb(Path(p["dir"])),
            "effective_proxy": effective_proxy,
            "proxy_alive": px["reachable"] if px["configured"] else None,
            "mihomo_port": m_port,
            "git_info": _check_git_repo(p.get("project_dir", "")),
        })
    return {"profiles": out, "base_dir": str(PROFILES_DIR)}


def wizard_apply_and_check(body: dict) -> dict:
    name = (body.get("name") or "").strip() or f"Claude环境-{int(time.time()) % 1000}"
    proxy_mode = body.get("proxy_mode") or "port"
    manual_proxy = (body.get("proxy") or "").strip()
    if manual_proxy and re.match(r"^\d{2,5}$", manual_proxy):
        manual_proxy = f"http://127.0.0.1:{manual_proxy}"

    project_dir = (body.get("project_dir") or "").strip()
    if project_dir and not os.path.isdir(project_dir):
        return {"ok": False, "error": f"绑定的项目目录不存在：{project_dir}"}

    pid = body.get("id") or _slugify(name)
    items = _load_profiles()
    existing = next((x for x in items if x["id"] == pid), None)

    base_dir = PROFILES_DIR / pid
    chrome_dir = base_dir / "chrome"
    cli_dir = base_dir / "claude_home"
    chrome_dir.mkdir(parents=True, exist_ok=True)
    cli_dir.mkdir(parents=True, exist_ok=True)
    _write_profile_hardening(chrome_dir)

    transit_uid = body.get("transit_uid") or ""
    exit_uid = body.get("exit_uid") or ""
    manual_exit = body.get("manual_exit") or ""
    transit_snap = None
    exit_snap = None
    if proxy_mode == "chain":
        if transit_uid.startswith("local-port:"):
            transit_snap = {"name": "hop1_transit", "type": "http", "server": "127.0.0.1", "port": int(transit_uid.split(":", 1)[1])}
        else:
            transit_snap = _resolve_clash_raw_proxy(transit_uid)
        exit_snap = _resolve_clash_raw_proxy(exit_uid) if exit_uid else _parse_manual_proxy_dict(manual_exit, "hop2_exit")
    elif proxy_mode == "node":
        exit_snap = _resolve_clash_raw_proxy(exit_uid) if exit_uid else _parse_manual_proxy_dict(manual_exit, "single_exit")

    item = {
        "id": pid,
        "name": name,
        "plan": (body.get("plan") or "Claude Pro").strip(),
        "proxy_mode": proxy_mode,
        "proxy": manual_proxy if proxy_mode == "port" else "",
        "transit_uid": transit_uid,
        "exit_uid": exit_uid,
        "manual_exit": manual_exit,
        "transit_snapshot": transit_snap,
        "exit_snapshot": exit_snap,
        "chain_label": body.get("chain_label") or "",
        "dns_server": body.get("dns_server") or "1.1.1.1",
        "browser": body.get("browser") or "auto",
        "start_url": body.get("start_url") or "https://claude.ai/",
        "project_dir": project_dir,
        "dir": str(chrome_dir),
        "cli_dir": str(cli_dir),
    }

    if existing:
        items = [item if x["id"] == pid else x for x in items]
    else:
        items.append(item)
    _save_profiles(items)
    # Re-create standalone proxy cleanly with the new snapshot
    stop_isolated_mihomo(pid)

    gate = run_11_gate(pid)
    if not gate.get("ok"):
        return gate
    return {"ok": True, "profile": item, "gate": gate}


def _resolve_browser_exe(pref: str) -> str | None:
    found = find_browsers()
    if pref == "chrome" and "chrome" in found:
        return found["chrome"]
    if pref == "edge" and "edge" in found:
        return found["edge"]
    return found.get("chrome") or found.get("edge")


def _build_browser_cmd(exe: str, chrome_dir: Path, eff_px: str, target_url: str) -> list[str]:
    cmd = [
        exe,
        f"--user-data-dir={chrome_dir}",
        "--lang=en-US",
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-quic",
        "--enforce-webrtc-ip-permission-check",
    ]
    if eff_px:
        cmd.append(f"--proxy-server={eff_px}")
        cmd.append("--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1")
    cmd.append(target_url)
    return cmd


def _prepare_browser_launch(pid: str) -> tuple[dict | None, str | None, str, str | None]:
    """Resolve profile, enforce strict Fail-Closed proxy check, and harden Chrome Preferences."""
    items = _load_profiles()
    pf = next((x for x in items if x["id"] == pid), None)
    if not pf:
        return None, None, "", "未找到容器"
    pmode = pf.get("proxy_mode") or "port"
    px_res = ensure_container_proxy(pf)
    if not px_res.get("ok"):
        return None, None, "", px_res.get("error", "代理启动失败，已阻止启动（Fail-Closed）")
    eff_px = (px_res.get("proxy_url") or "").strip()
    if pmode in ("node", "chain"):
        if not eff_px or not check_proxy_reachable(eff_px, timeout=0.5)["reachable"]:
            return None, None, "", "Fail-Closed 熔断：独立代理通道不可达，严禁裸连启动浏览器！"
    elif pf.get("proxy"):
        if not eff_px or not check_proxy_reachable(eff_px, timeout=0.5)["reachable"]:
            return None, None, "", f"Fail-Closed 熔断：绑定端口 {pf.get('proxy')} 不可达，严禁裸连启动浏览器！"
    exe = _resolve_browser_exe(pf.get("browser", "auto"))
    if not exe:
        return None, None, "", "未找到 Chrome 或 Edge"
    chrome_dir = Path(pf["dir"])
    _write_profile_hardening(chrome_dir)
    return pf, exe, eff_px, None


def launch_browser_profile(pid: str, verify: bool = False, server_url: str = "") -> dict:
    pf, exe, eff_px, err = _prepare_browser_launch(pid)
    if err or not pf or not exe:
        return {"error": err or "启动失败"}
    target_url = f"{server_url.rstrip('/')}/browser_verify?id={pid}" if (verify and server_url) else (pf.get("start_url") or "https://claude.ai/")
    cmd = _build_browser_cmd(exe, Path(pf["dir"]), eff_px, target_url)
    creation = (getattr(subprocess, "DETACHED_PROCESS", 0) | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)) if SYS_NAME == "Windows" else 0
    subprocess.Popen(cmd, creationflags=creation, start_new_session=(SYS_NAME != "Windows"), close_fds=True)
    return {"ok": True, "proxy_url": eff_px}


def _native_error_popup(title: str, msg: str) -> None:
    if SYS_NAME == "Windows":
        try:
            import ctypes
            ctypes.windll.user32.MessageBoxW(0, msg, title, 0x10)
            return
        except Exception:
            pass
    elif SYS_NAME == "Darwin":
        try:
            subprocess.run(["osascript", "-e", f'display alert "{title}" message "{msg}" as critical'], check=False)
            return
        except Exception:
            pass
    print(f"[{title}] {msg}", file=sys.stderr)


def launch_container_standalone(pid: str) -> int:
    """Entry point for `--launch <pid>` desktop shortcuts: strict Fail-Closed, never falls back to bare Chrome."""
    pf, exe, eff_px, err = _prepare_browser_launch(pid)
    if err or not pf or not exe:
        _native_error_popup("ClaudeSOS Lite · Fail-Closed 熔断拦截", err or "代理无法启动，已拒绝打开浏览器以防裸连暴露！")
        return 1
    cmd = _build_browser_cmd(exe, Path(pf["dir"]), eff_px, pf.get("start_url") or "https://claude.ai/")
    creation = (getattr(subprocess, "DETACHED_PROCESS", 0) | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)) if SYS_NAME == "Windows" else 0
    subprocess.Popen(cmd, creationflags=creation, start_new_session=(SYS_NAME != "Windows"), close_fds=True)
    return 0


def launch_cli_profile(pid: str) -> dict:
    items = _load_profiles()
    pf = next((x for x in items if x["id"] == pid), None)
    if not pf:
        return {"error": "未找到容器"}
    pmode = pf.get("proxy_mode") or "port"
    px_res = ensure_container_proxy(pf)
    if not px_res.get("ok"):
        return {"error": px_res.get("error", "代理启动失败")}

    eff_px = (px_res.get("proxy_url") or "").strip()
    if (pmode in ("node", "chain") or pf.get("proxy")) and (not eff_px or not check_proxy_reachable(eff_px, timeout=0.5)["reachable"]):
        return {"error": "Fail-Closed 熔断：独立代理通道不可达，已阻止启动终端（防止终端直连暴露）"}

    cli_dir = Path(pf["cli_dir"])
    cli_dir.mkdir(parents=True, exist_ok=True)
    proj = (pf.get("project_dir") or "").strip()
    has_claude = bool(shutil.which("claude"))

    def _ps_q(s: str) -> str:
        return "'" + s.replace("'", "''") + "'"

    if SYS_NAME == "Windows":
        ps_parts = [
            "Remove-Item Env:ANTHROPIC_BASE_URL, Env:ANTHROPIC_AUTH_TOKEN, Env:ANTHROPIC_API_KEY, Env:HTTP_PROXY, Env:HTTPS_PROXY, Env:ALL_PROXY, Env:NO_PROXY, Env:http_proxy, Env:https_proxy, Env:all_proxy, Env:no_proxy -ErrorAction SilentlyContinue;",
            f"$env:CLAUDE_CONFIG_DIR = {_ps_q(str(cli_dir))};",
        ]
        if eff_px:
            px_q = _ps_q(eff_px)
            ps_parts.append(f"$env:HTTP_PROXY = {px_q}; $env:HTTPS_PROXY = {px_q}; $env:ALL_PROXY = {px_q}; $env:NO_PROXY = '127.0.0.1,localhost';")
        if proj and os.path.isdir(proj):
            ps_parts.append(f"Set-Location {_ps_q(proj)};")
        ps_parts.append(f"Write-Host {_ps_q('ClaudeSOS Lite 隔离终端 [' + pf['name'] + '] 已就绪 (出口=' + (eff_px or '系统TUN') + ')')} -ForegroundColor Green;")
        if has_claude:
            ps_parts.append("claude")
        else:
            ps_parts.append("Write-Host '提示：本机尚未安装 Claude Code CLI（如只用网页版可关闭此窗）。安装命令：npm install -g @anthropic-ai/claude-code' -ForegroundColor Yellow")
        subprocess.Popen(
            ["cmd.exe", "/c", "start", "powershell", "-NoExit", "-Command", " ".join(ps_parts)],
            creationflags=getattr(subprocess, "CREATE_NEW_CONSOLE", 0),
        )
        return {"ok": True, "has_claude": has_claude}

    if SYS_NAME == "Darwin":
        sh_lines = [
            "unset ANTHROPIC_BASE_URL ANTHROPIC_AUTH_TOKEN ANTHROPIC_API_KEY HTTP_PROXY HTTPS_PROXY ALL_PROXY NO_PROXY http_proxy https_proxy all_proxy no_proxy",
            f"export CLAUDE_CONFIG_DIR={shlex.quote(str(cli_dir))}",
        ]
        if eff_px:
            pq = shlex.quote(eff_px)
            sh_lines.append(f"export HTTP_PROXY={pq} HTTPS_PROXY={pq} ALL_PROXY={pq} NO_PROXY='127.0.0.1,localhost'")
        if proj and os.path.isdir(proj):
            sh_lines.append(f"cd {shlex.quote(proj)}")
        sh_lines.append("echo 'ClaudeSOS Lite 隔离终端已就绪'")
        sh_lines.append("command -v claude >/dev/null && claude || echo '本机未安装 claude CLI，可执行: npm install -g @anthropic-ai/claude-code'")
        cmd_file = PROFILES_DIR / pid / "open_cli.command"
        cmd_file.write_text("#!/bin/bash\n" + "\n".join(sh_lines) + "\nexec $SHELL\n", encoding="utf-8")
        os.chmod(cmd_file, 0o755)
        subprocess.Popen(["open", "-a", "Terminal", str(cmd_file)])
        return {"ok": True, "has_claude": has_claude}

    return {"error": f"{SYS_NAME} 终端拉起请直接复制终端命令栏"}


def open_project_editor(pid: str, editor: str) -> dict:
    items = _load_profiles()
    pf = next((x for x in items if x["id"] == pid), None)
    if not pf:
        return {"error": "未找到容器"}
    proj = (pf.get("project_dir") or "").strip()
    if not proj or not os.path.isdir(proj):
        return {"error": "未绑定有效的本地项目目录"}
    if editor == "explorer":
        if SYS_NAME == "Windows":
            subprocess.Popen(["explorer.exe", proj])
        elif SYS_NAME == "Darwin":
            subprocess.Popen(["open", proj])
        return {"ok": True}
    eds = find_editors()
    exe = eds.get(editor)
    if not exe:
        return {"error": f"本机未检测到 {editor}"}
    subprocess.Popen([exe, proj], shell=(SYS_NAME == "Windows" and exe.lower().endswith(".cmd")))
    return {"ok": True}


def export_desktop_shortcut(pid: str) -> dict:
    """Create a standalone Desktop shortcut using the unified Fail-Closed `--launch <pid>` runner."""
    pf, exe, _, err = _prepare_browser_launch(pid)
    if err or not pf or not exe:
        return {"ok": False, "error": err or "导出快捷方式失败"}

    LAUNCHERS_DIR.mkdir(parents=True, exist_ok=True)
    desktop = Path.home() / "Desktop"
    desktop.mkdir(parents=True, exist_ok=True)

    # Remove old legacy launch_<pid>.py if present from older versions
    old_py = LAUNCHERS_DIR / f"launch_{pid}.py"
    old_py.unlink(missing_ok=True)

    if SYS_NAME == "Windows":
        if IS_FROZEN:
            cmd_line = f'"""{sys.executable}"" --launch ""{pid}"""'
        else:
            py_exe = sys.executable
            pyw = str(Path(py_exe).with_name("pythonw.exe"))
            runner = pyw if os.path.exists(pyw) else py_exe
            script_path = str(Path(__file__).resolve())
            cmd_line = f'"""{runner}"" ""{script_path}"" --launch ""{pid}"""'

        vbs_path = LAUNCHERS_DIR / f"launch_{pid}.vbs"
        vbs_path.write_text(
            f'Set WshShell = CreateObject("WScript.Shell")\r\n'
            f'WshShell.Run {cmd_line}, 0, False\r\n',
            encoding="utf-8",
        )
        safe_name = re.sub(r'[\\/:*?"<>|]+', "_", pf["name"])
        lnk_path = desktop / f"ClaudeSOS · {safe_name}.lnk"
        ext_ico = EXE_DIR / "assets" / "claudesos.ico"
        ico_file = ext_ico if ext_ico.exists() else ICON_PATH
        ico_arg = str(ico_file) if ico_file.exists() else f"{exe},0"
        ps_lnk = (
            f"$s=(New-Object -COM WScript.Shell).CreateShortcut('{str(lnk_path).replace(chr(39), chr(39)*2)}'); "
            f"$s.TargetPath='wscript.exe'; "
            f"$s.Arguments='//B \"{vbs_path}\"'; "
            f"$s.WorkingDirectory='{EXE_DIR}'; "
            f"$s.IconLocation='{ico_arg}'; "
            f"$s.Description='ClaudeSOS Lite Fail-Closed 隔离环境'; "
            f"$s.Save()"
        )
        r = subprocess.run(["powershell", "-NoProfile", "-Command", ps_lnk], capture_output=True, text=True, encoding="utf-8", errors="replace")
        if r.returncode != 0:
            return {"ok": False, "error": r.stderr or "创建快捷方式失败"}
        return {"ok": True, "path": str(lnk_path)}

    if SYS_NAME == "Darwin":
        safe_name = re.sub(r'[/:]+', "_", pf["name"])
        cmd_path = desktop / f"ClaudeSOS_{safe_name}.command"
        if IS_FROZEN:
            exec_cmd = f"{shlex.quote(sys.executable)} --launch {shlex.quote(pid)}"
        else:
            exec_cmd = f"{shlex.quote(sys.executable)} {shlex.quote(str(Path(__file__).resolve()))} --launch {shlex.quote(pid)}"
        cmd_path.write_text(f"#!/bin/bash\n{exec_cmd}\n", encoding="utf-8")
        os.chmod(cmd_path, 0o755)
        return {"ok": True, "path": str(cmd_path)}

    return {"ok": False, "error": "当前系统不支持桌面快捷方式生成"}


def create_main_desktop_shortcut() -> dict:
    """Create a branded .lnk shortcut on Windows Desktop for launching ClaudeSOS Lite itself."""
    if SYS_NAME != "Windows":
        return {"ok": False}
    desktop = Path.home() / "Desktop"
    lnk_path = desktop / "ClaudeSOS Lite.lnk"
    ext_ico = EXE_DIR / "assets" / "claudesos.ico"
    ico_file = ext_ico if ext_ico.exists() else ICON_PATH
    ico_arg = str(ico_file) if ico_file.exists() else ""
    if IS_FROZEN:
        target = str(sys.executable)
        wstyle = 1
    else:
        target = str(EXE_DIR / "启动_ClaudeSOS_Lite.bat")
        wstyle = 7
    ps_lnk = (
        f"$s=(New-Object -COM WScript.Shell).CreateShortcut('{str(lnk_path).replace(chr(39), chr(39)*2)}'); "
        f"$s.TargetPath='{target}'; "
        f"$s.WorkingDirectory='{EXE_DIR}'; "
        + (f"$s.IconLocation='{ico_arg}'; " if ico_arg else "")
        + f"$s.WindowStyle={wstyle}; $s.Save()"
    )
    r = subprocess.run(["powershell", "-NoProfile", "-Command", ps_lnk], capture_output=True, text=True)
    return {"ok": r.returncode == 0, "path": str(lnk_path)}


def perform_host_cleanup() -> dict:
    """Safely backup ~/.claude configs to Desktop and clean host auth/cache + user ANTHROPIC_* vars."""
    home = Path.home()
    ts = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_dir = home / "Desktop" / f"ClaudeSOS_Backup_{ts}"
    backup_dir.mkdir(parents=True, exist_ok=True)

    backed_up: list[str] = []
    cleaned: list[str] = []

    claude_dir = home / ".claude"
    if claude_dir.exists():
        for keep_name in ["CLAUDE.md", "settings.json", "skills"]:
            src = claude_dir / keep_name
            if src.exists():
                dst = backup_dir / f"dot_claude_{keep_name}"
                if src.is_dir():
                    shutil.copytree(src, dst, dirs_exist_ok=True)
                else:
                    shutil.copy2(src, dst)
                backed_up.append(str(src))
        # Clean session/auth cache sub-items while preserving user CLAUDE.md/skills
        for item in claude_dir.iterdir():
            if item.name in ("CLAUDE.md", "skills"):
                continue
            try:
                if item.is_dir():
                    shutil.rmtree(item, ignore_errors=True)
                else:
                    item.unlink(missing_ok=True)
                cleaned.append(str(item))
            except Exception:
                pass

    claude_json = home / ".claude.json"
    if claude_json.exists():
        shutil.copy2(claude_json, backup_dir / "dot_claude.json")
        backed_up.append(str(claude_json))
        try:
            claude_json.unlink()
            cleaned.append(str(claude_json))
        except Exception:
            pass

    desktop_dirs = []
    if SYS_NAME == "Windows":
        desktop_dirs = [Path(os.environ.get("APPDATA", "")) / "Claude"]
    elif SYS_NAME == "Darwin":
        desktop_dirs = [home / "Library" / "Application Support" / "Claude"]
    else:
        desktop_dirs = [home / ".config" / "Claude"]

    for dd in desktop_dirs:
        if dd.exists():
            shutil.copytree(dd, backup_dir / "Claude_Desktop", dirs_exist_ok=True)
            backed_up.append(str(dd))
            shutil.rmtree(dd, ignore_errors=True)
            cleaned.append(str(dd))

    # Clear user registry ANTHROPIC_* on Windows (if stored persistently) + current process env
    cleared_vars: list[str] = []
    env_keys = ["ANTHROPIC_API_KEY", "ANTHROPIC_BASE_URL", "ANTHROPIC_AUTH_TOKEN"]
    if SYS_NAME == "Windows":
        try:
            import winreg
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Environment", 0, winreg.KEY_ALL_ACCESS) as k:
                for ek in env_keys:
                    try:
                        winreg.DeleteValue(k, ek)
                        cleared_vars.append(f"HKCU\\{ek}")
                    except FileNotFoundError:
                        pass
        except Exception:
            pass
    for ek in env_keys:
        if ek in os.environ:
            os.environ.pop(ek, None)
            cleared_vars.append(f"Proc\\{ek}")

    return {
        "ok": True,
        "backup_dir": str(backup_dir),
        "backed_up_count": len(backed_up),
        "cleaned_count": len(cleaned),
        "cleared_vars": cleared_vars,
    }


def delete_profile_payload(pid: str) -> dict:
    stop_isolated_mihomo(pid)
    items = _load_profiles()
    kept = [x for x in items if x["id"] != pid]
    _save_profiles(kept)
    target = PROFILES_DIR / pid
    if target.exists():
        shutil.rmtree(target, ignore_errors=True)
    for f in [LAUNCHERS_DIR / f"launch_{pid}.py", LAUNCHERS_DIR / f"launch_{pid}.vbs"]:
        if f.exists():
            f.unlink(missing_ok=True)
    return {"ok": True}


def run_host_diagnostics() -> dict:
    doc = dc.run_all_checks()
    by_key = {x["key"]: x for x in doc["items"]}
    env_item = by_key.get("auth_env", {})
    cache_item = by_key.get("local_cache", {})
    ci_item = by_key.get("claude_install", {})
    return {
        "os": SYS_NAME,
        "timezone": get_os_timezone(),
        "browsers": {k: True for k in find_browsers().keys()},
        "editors": {k: True for k in find_editors().keys()},
        "has_claude_cli": bool(ci_item.get("installed") or shutil.which("claude")),
        "open_ports": probe_local_proxy_ports(),
        "base_dir": str(PROFILES_DIR),
        "has_cleanup_needed": bool(env_item.get("conflict_keys") or cache_item.get("found")),
        "counts": doc["counts"],
        "items": doc["items"],
        "ai_report": dc.build_ai_report(doc),
        "group_report": dc.build_group_report(doc),
    }


def _render_browser_verify_html(pid: str) -> bytes:
    items = _load_profiles()
    pf = next((x for x in items if x["id"] == pid), {})
    target_url = pf.get("start_url") or "https://claude.ai/"
    name = pf.get("name") or pid
    page = f"""<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8" /><title>ClaudeSOS 浏览器内实测自检</title>
<style>
  body{{font-family:"Microsoft YaHei",sans-serif;background:#F9FAFB;color:#111827;margin:0;padding:32px;}}
  .wrap{{max-width:780px;margin:0 auto;background:#FFF;border:1px solid #E5E7EB;border-radius:14px;padding:24px;}}
  h1{{font-size:20px;margin:0 0 6px;}}
  .sub{{color:#6B7280;font-size:13px;margin-bottom:18px;}}
  .row{{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border:1px solid #E5E7EB;border-radius:10px;margin-bottom:10px;gap:12px;}}
  .k{{font-weight:700;font-size:13.5px;}} .v{{font-size:12px;color:#4B5563;margin-top:3px;word-break:break-all;}}
  .b{{padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap;}}
  .ok{{background:#F0FDF4;color:#16A34A;border:1px solid #BBF7D0;}}
  .warn{{background:#FFFBEB;color:#D97706;border:1px solid #FDE68A;}}
  .bad{{background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;}}
  .btn{{display:inline-block;padding:10px 18px;border-radius:9px;background:#111827;color:#FFF;text-decoration:none;font-weight:700;font-size:13.5px;margin-top:12px;}}
</style></head><body>
<div class="wrap">
  <h1>🧪 真实隔离浏览器内核实测（{name}）</h1>
  <div class="sub">本页直接运行在你即将登录 Claude 的隔离 Chrome 内核中，用真实浏览器 API 验证是否泄漏本地 IP / DNS / 时区。</div>
  <div id="rows"></div>
  <a class="btn" href="{target_url}">验证无误，继续前往 {target_url} →</a>
</div>
<script>
const rows = document.getElementById('rows');
function add(id, k, v, cls, st) {{
  let el = document.getElementById(id);
  if (!el) {{ el = document.createElement('div'); el.id = id; el.className = 'row'; rows.appendChild(el); }}
  el.innerHTML = `<div><div class="k">${{k}}</div><div class="v">${{v}}</div></div><span class="b ${{cls}}">${{st}}</span>`;
}}
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
const langs = (navigator.languages || [navigator.language]).join(', ');
const wd = navigator.webdriver;
add('r_tz', '1. 浏览器 JS 暴露时区 (Intl.DateTimeFormat)', tz, 'warn', '请核对是否匹配出口地');
add('r_lang', '2. 浏览器语言列表 (navigator.languages)', langs + ' | webdriver=' + wd, langs.includes('en') ? 'ok' : 'warn', langs.includes('en') ? '正常' : '异常');

add('r_ip', '3. 浏览器真实外网出口 (Chrome fetch 实测)', '正在请求 ipinfo.io 与 api.ipify.org ...', 'warn', '检测中');
Promise.all([
  fetch('https://ipinfo.io/json').then(r=>r.json()).catch(()=>null),
  fetch('https://api.ipify.org?format=json').then(r=>r.json()).catch(()=>null)
]).then(([i, ipf]) => {{
  const ip = (i && i.ip) || (ipf && ipf.ip) || '获取失败';
  const loc = i ? `${{i.country}} · ${{i.city}} (${{i.timezone}})` : '待核对';
  const org = (i && i.org) || '';
  const matchTz = i && i.timezone ? (i.timezone === tz) : false;
  add('r_ip', '3. 浏览器真实外网出口 (Chrome fetch 实测)', `IP: ${{ip}} | ${{loc}} | ${{org}}`, ip === '获取失败' ? 'bad' : 'ok', ip === '获取失败' ? '请求失败' : '已走代理');
  if (i && i.timezone) {{
    add('r_tz', '1. 浏览器 JS 暴露时区 (Intl.DateTimeFormat)', `JS=${{tz}} vs 浏览器出口IP=${{i.timezone}}`, matchTz ? 'ok' : 'warn', matchTz ? '完全对齐' : '不一致（需切系统时区）');
  }}
}});

add('r_rtc', '4. WebRTC STUN UDP 泄漏探测', '正在用 RTCPeerConnection 探测候选 IP ...', 'warn', '检测中');
(async () => {{
  const ips = new Set();
  try {{
    const pc = new RTCPeerConnection({{iceServers: [{{urls: 'stun:stun.l.google.com:19302'}}]}});
    pc.createDataChannel('x');
    pc.onicecandidate = (ev) => {{
      if (ev && ev.candidate && ev.candidate.candidate) {{
        const parts = ev.candidate.candidate.split(' ');
        if (parts[4] && !parts[4].endsWith('.local')) ips.add(parts[4]);
      }}
    }};
    const off = await pc.createOffer();
    await pc.setLocalDescription(off);
    await new Promise(r => setTimeout(r, 1800));
    pc.close();
  }} catch (err) {{}}
  const list = [...ips];
  add('r_rtc', '4. WebRTC STUN UDP 泄漏探测', list.length ? '检出候选 IP：' + list.join(', ') : '未检出任何非代理/局域网真实 IP 候选', list.length ? 'bad' : 'ok', list.length ? '疑似泄漏' : '0 泄漏');
}})();
</script></body></html>"""
    return page.encode("utf-8")


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:  # noqa: A002
        return

    def _send_json(self, data: dict, status: int = 200) -> None:
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0:
            return {}
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def do_GET(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        path = parsed.path
        qs = parse_qs(parsed.query)
        if path in ("/", "/index.html"):
            html = (APP_DIR / "ui.html").read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(html)))
            self.end_headers()
            self.wfile.write(html)
            return
        if path == "/logo.png" and (ASSETS_DIR / "claudesos_256.png").exists():
            png = (ASSETS_DIR / "claudesos_256.png").read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "image/png")
            self.send_header("Content-Length", str(len(png)))
            self.end_headers()
            self.wfile.write(png)
            return
        if path == "/browser_verify":
            html = _render_browser_verify_html((qs.get("id", [""])[0] or "").strip())
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(html)))
            self.end_headers()
            self.wfile.write(html)
            return
        if path == "/api/version":
            self._send_json({"app": "claudesos-lite", "version": "0.6"})
            return
        if path == "/api/clash/sources":
            self._send_json(list_clash_sources())
            return
        if path == "/api/host_diag":
            self._send_json(run_host_diagnostics())
            return
        if path == "/api/ip_check":
            proxy = (qs.get("proxy", [""])[0] or "").strip()
            noproxy = qs.get("noproxy", ["0"])[0] == "1"
            self._send_json(inspect_ip_exit(proxy=proxy, noproxy=noproxy))
            return
        if path == "/api/gate":
            self._send_json(run_11_gate((qs.get("id", [""])[0] or "").strip()))
            return
        if path == "/api/profiles":
            self._send_json(list_profiles_payload())
            return
        self._send_json({"error": "Not found"}, 404)

    def do_POST(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        body = self._read_json()
        if path == "/api/wizard/apply":
            self._send_json(wizard_apply_and_check(body))
        elif path == "/api/host_cleanup":
            self._send_json(perform_host_cleanup())
        elif path == "/api/timezone/set":
            self._send_json(set_os_timezone(body.get("iana", "")))
        elif path == "/api/timezone/reset":
            self._send_json(reset_os_timezone())
        elif path == "/api/profiles/launch":
            host_hdr = self.headers.get("Host") or "127.0.0.1:18765"
            self._send_json(launch_browser_profile(body.get("id", ""), verify=bool(body.get("verify")), server_url=f"http://{host_hdr}"))
        elif path == "/api/mihomo/install":
            self._send_json(install_mihomo_binary())
        elif path == "/api/profiles/launch_cli":
            self._send_json(launch_cli_profile(body.get("id", "")))
        elif path == "/api/profiles/stop_proxy":
            self._send_json(stop_isolated_mihomo(body.get("id", "")))
        elif path == "/api/profiles/open_editor":
            self._send_json(open_project_editor(body.get("id", ""), body.get("editor", "vscode")))
        elif path == "/api/profiles/export_bat":
            self._send_json(export_desktop_shortcut(body.get("id", "")))
        elif path == "/api/profiles/delete":
            self._send_json(delete_profile_payload(body.get("id", "")))
        elif path == "/api/shutdown":
            self._send_json({"ok": True})
            threading.Thread(target=self.server.shutdown, daemon=True).start()
        else:
            self._send_json({"error": "Not found"}, 404)


def pick_port(preferred: int = 18765) -> int:
    for p in range(preferred, preferred + 20):
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        try:
            s.bind(("127.0.0.1", p))
            return p
        except OSError:
            pass
        finally:
            s.close()
    return 0


def open_app_window(url: str) -> None:
    time.sleep(0.5)
    found = find_browsers()
    exe = found.get("edge") or found.get("chrome")
    if exe:
        subprocess.Popen([exe, f"--app={url}", "--window-size=1280,860"])
    else:
        webbrowser.open(url)


def _shutdown_existing_instances() -> None:
    """Ensure launching the shortcut cleanly replaces any previous instance so ports/cache.db don't pile up."""
    import urllib.request as _ur
    for p in range(18765, 18770):
        try:
            with _ur.urlopen(f"http://127.0.0.1:{p}/api/version", timeout=0.4) as r:
                if b"claudesos-lite" in r.read():
                    req = _ur.Request(f"http://127.0.0.1:{p}/api/shutdown", data=b"{}", method="POST")
                    _ur.urlopen(req, timeout=0.8).read()
        except Exception:
            pass
    time.sleep(0.35)


def main() -> None:
    if "--launch" in sys.argv:
        idx = sys.argv.index("--launch")
        pid = sys.argv[idx + 1] if idx + 1 < len(sys.argv) else ""
        sys.exit(launch_container_standalone(pid))

    env_port = int(os.environ.get("CLAUDESOS_LITE_PORT", "0"))
    if not env_port:
        _shutdown_existing_instances()
    port = env_port or pick_port()
    srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    actual_port = srv.server_address[1]
    url = f"http://127.0.0.1:{actual_port}/"
    print(f"ClaudeSOS Lite v0.6 ({SYS_NAME}) running at {url}", flush=True)
    if "--no-browser" not in sys.argv:
        threading.Thread(target=open_app_window, args=(url,), daemon=True).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
