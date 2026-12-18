(function () {
  'use strict';

  var DATA = window.CLAUDESOS_DATA || { articles: {} };

  /* --------------------------------------------------------------------------
     Privacy-Safe Product & Conversion Telemetry (strict allowlist + UTM)
  -------------------------------------------------------------------------- */
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  var UTM_SAFE_RE = /^[a-zA-Z0-9._-]{1,48}$/;

  function loadUtmAttribution() {
    var out = {};
    try {
      var savedRaw = sessionStorage.getItem('claudesos_utm');
      if (savedRaw) {
        var saved = JSON.parse(savedRaw);
        UTM_KEYS.forEach(function (k) {
          if (saved && typeof saved[k] === 'string' && UTM_SAFE_RE.test(saved[k])) {
            out[k] = saved[k];
          }
        });
      }
      var params = new URLSearchParams(window.location.search || '');
      var updated = false;
      UTM_KEYS.forEach(function (k) {
        var val = (params.get(k) || '').trim();
        if (val && UTM_SAFE_RE.test(val)) {
          out[k] = val;
          updated = true;
        }
      });
      if (updated || Object.keys(out).length) {
        sessionStorage.setItem('claudesos_utm', JSON.stringify(out));
      }
    } catch (_) {}
    return out;
  }

  var activeUtm = loadUtmAttribution();

  function trackEvent(name) {
    if (!name) return;
    try {
      var payload = { event: name };
      UTM_KEYS.forEach(function (k) {
        if (activeUtm[k]) payload[k] = activeUtm[k];
      });
      var body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        var blob = new Blob([body], { type: 'application/json' });
        navigator.sendBeacon('/api/track', blob);
      } else {
        fetch('/api/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: body,
          keepalive: true
        }).catch(function () {});
      }
    } catch (_) {}
  }

  var PARTNER_HOST_RE = /(?:^|\.)(?:nodemach\.com|cliproxy\.com|dmit\.io|bwh81\.net|86ai\.net)$/i;

  document.addEventListener('click', function (e) {
    var tr = e.target.closest('[data-track]');
    if (tr) trackEvent(tr.getAttribute('data-track'));

    var anchor = e.target.closest('a[href]');
    if (anchor && /^https?:/i.test(anchor.href)) {
      try {
        var host = new URL(anchor.href).hostname;
        if (PARTNER_HOST_RE.test(host)) {
          trackEvent('affiliate_click');
        }
      } catch (_) {}
    }
  });

  /* Section impression tracking (#solutions -> solution_section_view once) */
  (function observeSolutionsSection() {
    var solEl = document.getElementById('solutions');
    if (!solEl) return;
    var fired = false;
    try {
      if (sessionStorage.getItem('claudesos_sol_viewed') === '1') return;
    } catch (_) {}
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!fired && entry.isIntersecting) {
            fired = true;
            try { sessionStorage.setItem('claudesos_sol_viewed', '1'); } catch (_) {}
            trackEvent('solution_section_view');
            io.disconnect();
          }
        });
      }, { threshold: 0.25 });
      io.observe(solEl);
    }
  })();

  /* Legacy subpage hash anchor compatibility (#console, #bento, #status, #knowledge, #contact) */
  (function routeLegacyHash() {
    function handleHash() {
      var h = (window.location.hash || '').toLowerCase();
      if (!h) return;
      var targetId = '';
      if (h === '#console' || h === '#bento' || h === '#status') {
        targetId = 'diag-stage';
      } else if (h === '#knowledge') {
        targetId = 'triage';
      } else if (h === '#contact') {
        targetId = 'solutions';
      }
      if (targetId) {
        var targetEl = document.getElementById(targetId);
        if (targetEl) {
          setTimeout(function () {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 40);
        }
      }
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', handleHash);
    } else {
      handleHash();
    }
    window.addEventListener('hashchange', handleHash);
  })();

  /* --------------------------------------------------------------------------
     Toast, Clipboard, Sanitizer & HTML Escape
  -------------------------------------------------------------------------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-show');
    }, 2400);
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () { showToast(okMsg); },
        function () { fallbackCopy(text, okMsg); }
      );
    }
    fallbackCopy(text, okMsg);
    return Promise.resolve();
  }

  function fallbackCopy(text, okMsg) {
    var openDialog = document.querySelector('dialog[open]');
    var host = (openDialog && openDialog.querySelector('.dlg-card')) || openDialog || document.body;
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    host.appendChild(ta);
    ta.focus({ preventScroll: true });
    ta.select();
    try { ta.setSelectionRange(0, text.length); } catch (_) {}
    var ok = false;
    try {
      ok = !!document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    host.removeChild(ta);
    if (ok) {
      showToast(okMsg);
    } else {
      showToast('内置浏览器限制自动复制，请长按上方文字手动复制');
    }
    return ok;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sanitizeUserSymptom(raw) {
    if (!raw) return '';
    return String(raw)
      .replace(/sk-[a-zA-Z0-9_-]{8,}/g, '[已过滤密钥]')
      .replace(/(?:ghp_|github_pat_|xoxb-|AIza)[a-zA-Z0-9_-]{8,}/g, '[已过滤令牌]')
      .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [已过滤]')
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[已过滤邮箱]')
      .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, '[已过滤IP]')
      .replace(/([A-Za-z]:\\Users\\)[^\\/\s]+/g, '$1<user>')
      .replace(/(\/Users\/|\/home\/)[^/\s]+/g, '$1<user>')
      .trim()
      .slice(0, 180);
  }

  function maskCandidateIp(ip) {
    if (!ip) return '';
    if (ip.indexOf(':') !== -1) {
      return ip.split(':').filter(Boolean).slice(0, 2).join(':') + ':*:*';
    }
    var parts = ip.split('.');
    return parts.length === 4 ? (parts[0] + '.' + parts[1] + '.*.*') : ip;
  }

  function isPrivateOrLocalIp(ip) {
    if (!ip) return true;
    if (ip.indexOf('.local') !== -1 || ip === '127.0.0.1' || ip === '::1') return true;
    if (/^10\./.test(ip) || /^192\.168\./.test(ip) || /^169\.254\./.test(ip)) return true;
    if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return true;
    if (/^(fe80|fc00|fd[0-9a-f]{2}):/i.test(ip)) return true;
    return false;
  }

  function fetchWithTimeout(url, timeoutMs) {
    var ms = timeoutMs || 5000;
    if (typeof AbortController === 'undefined') {
      return fetch(url, { cache: 'no-store' });
    }
    var ctrl = new AbortController();
    var tid = setTimeout(function () { ctrl.abort(); }, ms);
    return fetch(url, { cache: 'no-store', signal: ctrl.signal }).finally(function () {
      clearTimeout(tid);
    });
  }

  /* --------------------------------------------------------------------------
     Live Official Status Bar (Non-blocking, graceful fallback)
  -------------------------------------------------------------------------- */
  var liveStatusDot = document.getElementById('live-status-dot');
  var liveStatusText = document.getElementById('live-status-text');

  function applyStatusSummary(data) {
    if (!liveStatusDot || !liveStatusText) return;
    liveStatusDot.className = 'status-dot';
    if (!data || !data.status) {
      liveStatusText.textContent = 'Claude 官方服务状态暂无法读取';
      return;
    }
    var ind = String(data.status.indicator || '').toLowerCase();
    var degraded = (data.components || []).filter(function (c) {
      return String(c.status || '').toLowerCase() !== 'operational';
    });
    if (ind === 'none' && !degraded.length) {
      liveStatusDot.classList.add('is-ok');
      liveStatusText.textContent = 'Claude 官方服务状态正常';
    } else {
      liveStatusDot.classList.add('is-warn');
      liveStatusText.textContent = 'Claude 官方存在服务波动或异常';
    }
  }

  if (liveStatusDot && liveStatusText) {
    fetchWithTimeout('https://status.claude.com/api/v2/summary.json', 4500)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { applyStatusSummary(d); })
      .catch(function () { applyStatusSummary(null); });
  }

  /* --------------------------------------------------------------------------
     Sheet Tabs (在线检测 / 本机检测 / 故障急救)
  -------------------------------------------------------------------------- */
  var stageTabBtns = document.querySelectorAll('[data-ctab]');
  var stagePanels = {
    online: document.getElementById('panel-online'),
    local: document.getElementById('panel-local'),
    rescue: document.getElementById('panel-rescue')
  };

  function switchStageTab(name) {
    stageTabBtns.forEach(function (b) {
      var active = b.getAttribute('data-ctab') === name;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    Object.keys(stagePanels).forEach(function (k) {
      if (stagePanels[k]) stagePanels[k].classList.toggle('is-active', k === name);
    });
    if (name === 'local') trackEvent('local_check_view');
  }

  stageTabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchStageTab(btn.getAttribute('data-ctab'));
    });
  });

  document.querySelectorAll('[data-switch-tab]').forEach(function (el) {
    el.addEventListener('click', function () {
      var target = el.getAttribute('data-switch-tab');
      if (target) switchStageTab(target);
    });
  });

  var heroLocalBtn = document.getElementById('hero-local-btn');
  if (heroLocalBtn) {
    heroLocalBtn.addEventListener('click', function () {
      switchStageTab('local');
      var stage = document.getElementById('diag-stage');
      if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  document.addEventListener('click', function (e) {
    var openLocalBtn = e.target.closest('[data-open-local]');
    if (openLocalBtn) {
      e.preventDefault();
      switchStageTab('local');
      var stage = document.getElementById('diag-stage');
      if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  var navMore = document.getElementById('nav-more');
  if (navMore) {
    document.addEventListener('click', function (e) {
      if (navMore.open && !navMore.contains(e.target)) {
        navMore.open = false;
      } else if (navMore.open && e.target.closest('.nav-more-menu a')) {
        navMore.open = false;
      }
    });
  }

  /* --------------------------------------------------------------------------
     Local Deep Check: OS Auto-Detection & Transparent Command Switching
  -------------------------------------------------------------------------- */
  var OS_CONFIGS = {
    windows: {
      step1: '打开 PowerShell 终端',
      cmd: 'curl.exe -fsSL https://claudesos.com/doctor.py -o $env:TEMP\\claudesos_doctor.py; python $env:TEMP\\claudesos_doctor.py',
      dep: '命令会下载公开只读脚本 doctor.py 到系统临时目录并调用本机 Python 3 运行（需本机已装 Python 3，无需安装第三方依赖库）。默认纯只读，不会修改配置文件，也不会自动写入剪贴板。'
    },
    macos: {
      step1: '打开系统「终端 (Terminal)」',
      cmd: 'curl -fsSL https://claudesos.com/doctor.py -o /tmp/claudesos_doctor.py && python3 /tmp/claudesos_doctor.py',
      dep: '命令会下载公开只读脚本 doctor.py 到 /tmp 目录并调用本机 Python 3 运行（需本机已装 Python 3，无需安装第三方依赖库）。默认纯只读，不会修改配置文件，也不会自动写入剪贴板。'
    },
    linux: {
      step1: '打开终端命令行',
      cmd: 'curl -fsSL https://claudesos.com/doctor.py -o /tmp/claudesos_doctor.py && python3 /tmp/claudesos_doctor.py',
      dep: '命令会下载公开只读脚本 doctor.py 到 /tmp 目录并调用本机 Python 3 运行（需本机已装 Python 3，无需安装第三方依赖库）。默认纯只读，不会修改配置文件，也不会自动写入剪贴板。'
    }
  };

  var localOsSwitch = document.getElementById('local-os-switch');
  var localStep1Text = document.getElementById('local-step1-text');
  var localCmdPre = document.getElementById('local-cmd-pre');
  var localDepNote = document.getElementById('local-dep-note');
  var localCmdCopyBtn = document.getElementById('local-cmd-copy');

  function selectOs(os) {
    var cfg = OS_CONFIGS[os] || OS_CONFIGS.windows;
    if (localOsSwitch) {
      localOsSwitch.querySelectorAll('[data-os]').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-os') === os);
      });
    }
    if (localStep1Text) localStep1Text.textContent = cfg.step1;
    if (localCmdPre) localCmdPre.textContent = cfg.cmd;
    if (localDepNote) localDepNote.textContent = cfg.dep;
  }

  function detectClientOs() {
    var ua = (navigator.userAgent || '').toLowerCase();
    var plat = (navigator.platform || '').toLowerCase();
    if (plat.indexOf('mac') !== -1 || ua.indexOf('mac os') !== -1) return 'macos';
    if (plat.indexOf('linux') !== -1 || (ua.indexOf('linux') !== -1 && ua.indexOf('android') === -1)) return 'linux';
    return 'windows';
  }

  if (localOsSwitch) {
    selectOs(detectClientOs());
    localOsSwitch.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-os]');
      if (btn) selectOs(btn.getAttribute('data-os'));
    });
  }

  if (localCmdCopyBtn && localCmdPre) {
    localCmdCopyBtn.addEventListener('click', function () {
      trackEvent('local_command_copy');
      copyText(localCmdPre.textContent, '已复制本机只读诊断命令');
    });
  }

  /* --------------------------------------------------------------------------
     Live 6-Row Report Sheet Engine (Idle -> Real-Time Row Updates -> Results)
  -------------------------------------------------------------------------- */
  var goStartBtn = document.getElementById('go-start-btn');
  var rescanBtn = document.getElementById('rescan-btn');
  var heroSvg = document.getElementById('hero-svg');
  var sheetBadge = document.getElementById('sheet-status-badge');

  var conclBox = document.getElementById('result-conclusion');
  var conclIcon = document.getElementById('concl-icon');
  var conclTitle = document.getElementById('concl-title');
  var conclDesc = document.getElementById('concl-desc');
  var conclActionBtn = document.getElementById('concl-action-btn');

  var resultRowsEl = document.getElementById('result-rows');
  var reportBar = document.getElementById('report-bar');
  var btnAiReport = document.getElementById('btn-ai-report');
  var btnGroupReport = document.getElementById('btn-group-report');
  var btnSampleReport = document.getElementById('btn-sample-report');

  var isScanning = false;
  var latestCheckData = null;

  var ROW_ICONS = {
    ip_exit: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
    leak: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>',
    browser: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    connectivity: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
    claude_code: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    account: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>'
  };

  function svgStateIcon(kind) {
    if (kind === 'ok') {
      return '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
    }
    if (kind === 'warn') {
      return '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="7" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>';
    }
    return '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><line x1="6" x2="18" y1="12" y2="12"/></svg>';
  }

  function spinnerSvg(cls) {
    return '<svg class="' + (cls || 'sheet-spinner') + '" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="#E5E0D5" stroke-width="2.5"/><path d="M12 3a9 9 0 0 1 9 9" stroke="#C24D27" stroke-width="2.5" stroke-linecap="round"/></svg>';
  }

  function setSheetHeaderState(mode, label) {
    if (!sheetBadge) return;
    sheetBadge.className = 'sheet-status-badge';
    if (mode === 'scanning') {
      sheetBadge.innerHTML = spinnerSvg('sheet-spinner') + '<span>' + escapeHtml(label || '正在检测…') + '</span>';
    } else if (mode === 'ok') {
      sheetBadge.classList.add('is-ok');
      sheetBadge.innerHTML = '<span class="state-circle is-ok" aria-hidden="true">' + svgStateIcon('ok') + '</span><span>' + escapeHtml(label) + '</span>';
    } else if (mode === 'warn') {
      sheetBadge.classList.add('is-warn');
      sheetBadge.innerHTML = '<span class="state-circle is-warn" aria-hidden="true">' + svgStateIcon('warn') + '</span><span>' + escapeHtml(label) + '</span>';
    } else {
      sheetBadge.innerHTML = '<span class="state-circle is-idle" aria-hidden="true"></span><span>' + escapeHtml(label || '尚未检测') + '</span>';
    }
  }

  function setRowRunning(rowKey, label) {
    if (!resultRowsEl) return;
    var row = resultRowsEl.querySelector('[data-row="' + rowKey + '"]');
    if (!row) return;
    var right = row.querySelector('.check-right');
    if (right) {
      right.innerHTML = '<span class="state-pill is-running">' + spinnerSvg('sheet-spinner') + '<span>' + escapeHtml(label || '检测中…') + '</span></span>';
    }
  }

  function detectWebRtcLeaks() {
    return new Promise(function (resolve) {
      var RTCPeer = window.RTCPeerConnection || window.webkitRTCPeerConnection || window.mozRTCPeerConnection;
      if (!RTCPeer) {
        resolve({ status: 'unsupported', ips: [] });
        return;
      }
      var ips = {};
      var settled = false;
      var pc;
      function done(status) {
        if (settled) return;
        settled = true;
        try { if (pc) pc.close(); } catch (_) {}
        resolve({ status: status, ips: Object.keys(ips) });
      }
      try {
        pc = new RTCPeer({
          iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }]
        });
        pc.createDataChannel('probe');
        pc.onicecandidate = function (evt) {
          if (!evt || !evt.candidate) {
            done('ok');
            return;
          }
          var cand = evt.candidate.candidate || '';
          var fields = cand.trim().split(/\s+/);
          var candIp = fields.length >= 5 ? fields[4] : '';
          if (candIp && /^(?:\d{1,3}(?:\.\d{1,3}){3}|[a-f0-9:]*:[a-f0-9:]*:[a-f0-9:]*)$/i.test(candIp) && !isPrivateOrLocalIp(candIp)) {
            ips[candIp] = true;
          }
        };
        pc.createOffer().then(function (offer) {
          return pc.setLocalDescription(offer);
        }).catch(function () { done('blocked'); });
        setTimeout(function () { done('ok'); }, 1500);
      } catch (_) {
        done('blocked');
      }
    });
  }

  function detectBrowserFlags() {
    var webdriver = !!navigator.webdriver;
    var renderer = '';
    try {
      var canvas = document.createElement('canvas');
      var gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (gl) {
        var dbg = gl.getExtension('WEBGL_debug_renderer_info');
        renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : String(gl.getParameter(gl.RENDERER) || '');
      }
    } catch (_) {}
    var suspicious = webdriver || /swiftshader|llvmpipe|software|virtualbox|vmware/i.test(renderer);
    return { webdriver: webdriver, renderer: renderer, suspicious: suspicious };
  }

  function runOnlineDiagnostic() {
    if (isScanning) return;
    isScanning = true;
    trackEvent('online_check_start');
    switchStageTab('online');

    if (goStartBtn) {
      goStartBtn.disabled = true;
      goStartBtn.querySelector('span').textContent = '正在检测…';
    }
    if (heroSvg) heroSvg.classList.add('is-scanning');
    if (conclBox) conclBox.hidden = true;
    if (reportBar) reportBar.hidden = true;
    if (rescanBtn) rescanBtn.hidden = true;
    setSheetHeaderState('scanning', '正在检查防封环境…');

    setRowRunning('ip_exit', '识别出口与 IP 属性…');
    setRowRunning('leak', '探测 IPv6 / WebRTC…');
    setRowRunning('browser', '对比时区与特征…');
    setRowRunning('connectivity', '核对官方与延迟…');

    var pStatus = fetchWithTimeout('https://status.claude.com/api/v2/summary.json', 2500)
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });

    var t0 = performance.now();
    var pEdge = fetchWithTimeout('/api/env-check', 5500)
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (d) {
        var rtt = Math.round(performance.now() - t0);
        if (d && d.ok && resultRowsEl) {
          var ipRight = resultRowsEl.querySelector('[data-row="ip_exit"] .check-right');
          if (ipRight && ipRight.querySelector('.is-running')) {
            ipRight.innerHTML = '<span class="state-pill is-running">' + spinnerSvg('sheet-spinner') + '<span>已识读 ' + escapeHtml(d.country || '-') + '</span></span>';
          }
          var connRight = resultRowsEl.querySelector('[data-row="connectivity"] .check-right');
          if (connRight && connRight.querySelector('.is-running')) {
            connRight.innerHTML = '<span class="state-pill is-running">' + spinnerSvg('sheet-spinner') + '<span>' + rtt + 'ms</span></span>';
          }
        }
        return { data: d, rtt: rtt };
      });

    var pRtc = detectWebRtcLeaks().then(function (r) {
      if (resultRowsEl) {
        var leakRight = resultRowsEl.querySelector('[data-row="leak"] .check-right');
        if (leakRight && leakRight.querySelector('.is-running')) {
          leakRight.innerHTML = '<span class="state-pill is-running">' + spinnerSvg('sheet-spinner') + '<span>整理结果…</span></span>';
        }
      }
      return r;
    });
    var pIpinfo = fetchWithTimeout('https://ipinfo.io/json', 3000)
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });

    Promise.all([pStatus, pEdge, pRtc, pIpinfo]).then(function (res) {
      var statusData = res[0];
      var edgeWrap = res[1];
      var edge = edgeWrap && edgeWrap.data;
      var rtt = edgeWrap ? edgeWrap.rtt : 0;
      var rtc = res[2];
      var ipinfo = res[3];
      var sysTz = '';
      try { sysTz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
      var flags = detectBrowserFlags();

      applyStatusSummary(statusData);

      var rows = buildResultRows(statusData, edge, rtt, rtc, ipinfo, sysTz, flags);
      latestCheckData = { rows: rows };

      var anyHardError = !edge && !statusData;
      if (anyHardError) {
        trackEvent('online_check_error');
      } else {
        trackEvent('online_check_complete');
      }

      renderResultView(rows, anyHardError);
    }).finally(function () {
      isScanning = false;
      if (goStartBtn) {
        goStartBtn.disabled = false;
        goStartBtn.querySelector('span').textContent = '重新防封体检';
      }
      if (heroSvg) heroSvg.classList.remove('is-scanning');
    });
  }

  function buildResultRows(statusData, edge, rtt, rtc, ipinfo, sysTz, flags) {
    var locStr = edge ? [edge.country, edge.city].filter(Boolean).join(' · ') : '';
    var isUnsupported = !!(edge && (edge.networkType === 'cn_direct' || edge.networkType === 'unsupported_region'));
    var isDc = !!(edge && edge.networkType === 'datacenter');
    var isUnknownNet = !edge || edge.networkType === 'unknown';

    // 1. Network Exit & IP Attributes (Anti-Ban Core)
    var ipState = 'ok';
    var ipBadge = '正常';
    var ipShort = (locStr || '支持地区') + ' · 未见明显地区或机房异常';
    var ipWhy = '当前出口地区位于 Anthropic 官方支持范围，ASN 归属（' + ((edge && edge.asOrganization) || '-') + '）不属于常见纯云主机/机房段。';
    var ipNext = '保持出口地区稳定，避免登录过程中频繁切换不同国家节点；新开号前建议点下方 IP 库交叉复核纯净度。';
    if (!edge) {
      ipState = 'unknown';
      ipBadge = '无法判断';
      ipShort = '连接检测接口失败，未能获取出口地区与 IP 属性';
      ipWhy = '因未能连上 /api/env-check，暂无法识别当前出口地区、ASN 与归属信息。';
      ipNext = '检查代理是否开启或网络恢复后点击「重新检测」。';
    } else if (isUnsupported) {
      ipState = 'warn';
      ipBadge = '地区不支持';
      ipShort = '当前出口地区 (' + (edge.country || '-') + ') 不在官方支持范围';
      ipWhy = '当前出口地区（' + (edge.country || '未知') + '）不在 Anthropic 官方支持地区列表内，登录或请求极易被直接拦截或触发验证。';
      ipNext = '请立即将代理节点切换至美国等官方受支持地区后再登录或测试。';
    } else if (isDc) {
      ipState = 'warn';
      ipBadge = '机房 / 云主机';
      ipShort = (locStr || '-') + ' · 归属云主机/数据中心网络';
      ipWhy = '当前网络归属偏向数据中心/云主机类组织（' + edge.asOrganization + '）。已有老号日常对话可能正常，但新开号或绑卡付钱时较易触发手机号/KYC 验证。';
      ipNext = '若已有老号仅终端报 403，无需急着换 IP，优先做「本机检测」；若准备注册主力新号，建议选用可信固定住宅出口。';
    } else if (isUnknownNet) {
      ipState = 'warn';
      ipBadge = '需要确认';
      ipShort = (locStr || '-') + ' · 运营商属性待交叉核验';
      ipWhy = '当前网络归属（' + edge.asOrganization + '）暂无法仅凭边缘库直接归类为家宽或机房。';
      ipNext = '可点下方 Scamalytics / IPPure 交叉核验实际属性，不要只凭单一网站打分下结论。';
    }

    var ipLinks = [];
    if (ipinfo && ipinfo.ip) {
      ipLinks.push({ text: 'Scamalytics 免费复核 (' + maskCandidateIp(ipinfo.ip) + ') ↗', url: 'https://scamalytics.com/ip/' + encodeURIComponent(ipinfo.ip), ext: true });
    }
    ipLinks.push({ text: 'IPPure 免费复核 ↗', url: 'https://ippure.com/', ext: true });
    if (ipState === 'warn') {
      ipLinks.push({ text: '查看住宅网络与线路成本对比（含合作说明） →', url: '/ip/', ext: false, solution: true });
    } else {
      ipLinks.push({ text: '了解住宅网络与线路对比 →', url: '/ip/', ext: false, solution: true });
    }

    var ipRow = {
      key: 'ip_exit',
      title: '网络出口与 IP 属性',
      shortMid: ipShort,
      state: ipState,
      badge: ipBadge,
      what: '核对当前出口国家/城市是否在支持范围、ASN 组织归属（宽带 ISP / 机房）及纯净度复核线索。',
      why: ipWhy,
      next: ipNext,
      boundary: '网页仅能基于公开 ASN 库做初筛，无法查出同一出口 IP 被多少人同时共享，也不等于 Anthropic 内部风控分值。',
      tech: edge && edge.ok
        ? ('归属=' + (locStr || '-') + ' · ' + edge.asn + ' (' + edge.asOrganization + ') · 掩码IP=' + (edge.maskedIp || '-'))
        : 'api/env-check unavailable',
      links: ipLinks
    };

    // 2. Anti-Leak (IPv6 / WebRTC)
    var hasIpv6Edge = !!(edge && edge.isIpv6);
    var maskedRtcIps = rtc.ips.map(maskCandidateIp);
    var rtcHasV6 = rtc.ips.some(function (ip) { return ip.indexOf(':') !== -1; });
    var hasPublicRtc = rtc.ips.length > 0;

    var leakState = 'ok';
    var leakBadge = '无明显泄漏';
    var leakShort = '未检出 IPv6 绕过与 WebRTC 公网地址暴露';
    var leakWhy = '当前连接走 IPv4 出口，浏览器 WebRTC STUN 未探测到额外公网或 IPv6 候选地址。';
    var leakNext = '继续保持代理软件 Tun 模式接管，勿轻易开启系统原生 IPv6 通道。';
    if (!edge) {
      leakState = 'unknown';
      leakBadge = '无法判断';
      leakShort = '未能连接检测接口，无法比对出口与 WebRTC 泄漏';
      leakWhy = '因检测接口未连通，仅凭浏览器的本地候选探测无法对比是否发生真实分流泄漏。';
      leakNext = '恢复连接后重新检测；若用代理软件，建议先检查 Tun 模式并关闭系统 IPv6。';
    } else if (rtcHasV6 || hasIpv6Edge) {
      leakState = 'warn';
      leakBadge = '注意 IPv6';
      leakShort = rtcHasV6 ? 'WebRTC 检出 IPv6 地址，可能绕过代理' : '当前通过 IPv6 连入出口，需确认代理接管完整';
      leakWhy = rtcHasV6
        ? '浏览器 WebRTC 探测到 IPv6 公网候选地址（' + maskedRtcIps.join(', ') + '），部分代理规则默认不接管 IPv6，容易导致真实地址直连暴露。'
        : '当前边缘连接走了 IPv6 通道。若你使用的机场或本地网络对 IPv6 分流不完整，可能造成 IPv4/IPv6 双出口地区不一致。';
      leakNext = '建议在代理软件与系统网卡设置中关闭 IPv6，并确认开启 Tun 全局接管后重新体检。';
    } else if (hasPublicRtc) {
      leakState = 'warn';
      leakBadge = '检出候选 IP';
      leakShort = 'WebRTC 检出公网地址 (' + maskedRtcIps.join(', ') + ')，需核对一致';
      leakWhy = '浏览器 WebRTC STUN 探测到了公网候选地址（' + maskedRtcIps.join(', ') + '），请确认该地址与当前出口（' + (edge.maskedIp || '-') + '）一致，而非本机直连宽带 IP。';
      leakNext = '若与你的国内/本地真实 IP 段接近，说明存在 UDP WebRTC 泄漏，请在代理工具中开启 Tun 模式或禁用 WebRTC 非代理 UDP。';
    }

    var leakLinks = [{ text: '查看免费 Tun 模式与关 IPv6 教程 →', url: '/tun-ipv6/', ext: false }];
    if (leakState === 'warn') {
      leakLinks.push({ text: '分流配置没搞定？加入交流群找维护者协助 →', openWechat: true, solution: true });
    }

    var leakRow = {
      key: 'leak',
      title: '防泄漏 (IPv6 / WebRTC)',
      shortMid: leakShort,
      state: leakState,
      badge: leakBadge,
      what: '排查连接是否经由 IPv6 直连，以及浏览器 WebRTC STUN 是否暴露额外公网候选 IP。',
      why: leakWhy,
      next: leakNext,
      boundary: '若浏览器已安装防 WebRTC 插件或被公司网关拦截 UDP，探测会返回已屏蔽/无公开候选。',
      tech: 'edgeIPv6=' + hasIpv6Edge + ' · WebRTC=' + (hasPublicRtc ? maskedRtcIps.join(',') : rtc.status),
      links: leakLinks
    };

    // 3. Timezone & Browser Features
    var edgeTz = (edge && edge.timezone) || '';
    var tzMismatch = !!(edgeTz && sysTz && edgeTz !== sysTz);
    var tzText = '出口 ' + (edgeTz || '未知') + ' / 本机 ' + (sysTz || '未知');

    var brState = 'ok';
    var brBadge = '正常';
    var brShort = '时区与原生浏览器特征正常 · ' + (sysTz || '未知时区');
    var brWhy = '系统时区与当前出口时区一致，且未检出自动化测试标识或虚拟软件渲染器特征。';
    var brNext = '保持使用真机原生日常 Chrome / Edge / Safari 即可，无需盲目安装伪装指纹插件。';
    if (flags.suspicious) {
      brState = 'warn';
      brBadge = '存在指纹异常';
      brShort = '检测到自动化控制标识或虚拟渲染特征';
      brWhy = '浏览器暴露了 webdriver 自动化标识或虚拟图形渲染器特征，风控系统对此类环境较敏感。';
      brNext = '避免在指纹浏览器或自动化窗口中操作主力账号，建议改用干净日常原版浏览器登录。';
    } else if (tzMismatch) {
      brState = 'warn';
      brBadge = '时区不一致';
      brShort = '本机时区 (' + sysTz + ') 与出口 (' + edgeTz + ') 不一致';
      brWhy = '当前系统时区为 ' + sysTz + '，而网络出口位于 ' + edgeTz + '。已稳定老号通常不敏感，但新开号或敏感风控期时区长期错位会增加人机验证概率。';
      brNext = '若频繁出现人机验证，可在独享/隔离环境或桌面端统一时区，平时普通排障则不必反复更改主机系统时间。';
    } else if (!edgeTz && sysTz) {
      brShort = '原生浏览器特征正常（当前未能比对出口时区）';
      brWhy = '未检出自动化控制标识或虚拟渲染特征；因未拿到出口时区，暂未对比时区差异。';
    }

    var brLinks = [];
    if (flags.suspicious) brLinks.push({ text: '指纹浏览器风险拆解 →', url: '/faq-fingerprint/', ext: false });
    if (tzMismatch) brLinks.push({ text: '新手 7 步防封自检清单 →', url: '/beginner/', ext: false });
    if (brState === 'ok') {
      brLinks.push({ text: '了解 Pro / Max 与官方订阅方案对比 →', url: '/start/', ext: false, solution: true });
    }

    var browserRow = {
      key: 'browser',
      title: '时区与浏览器特征',
      shortMid: brShort,
      state: brState,
      badge: brBadge,
      what: '对比系统时区与网络出口地区是否一致，并排查 webdriver 自动化标识与虚拟渲染特征。',
      why: brWhy,
      next: brNext,
      boundary: '仅读取浏览器标准 JS 属性与时区字符串，不读取扩展列表或本地 Cookie。',
      tech: 'webdriver=' + flags.webdriver + ' · tz(' + tzText + ')' + (flags.renderer ? ' · gl=' + flags.renderer.slice(0, 44) : ''),
      links: brLinks
    };

    // 4. Official Service Status & Connectivity
    var statusOk = !!(statusData && statusData.status);
    var statusInd = statusOk ? String(statusData.status.indicator || '').toLowerCase() : '';
    var degraded = statusOk
      ? (statusData.components || []).filter(function (c) { return String(c.status || '').toLowerCase() !== 'operational'; }).map(function (c) { return c.name; })
      : [];
    var officialDegraded = statusOk && (statusInd !== 'none' || degraded.length > 0);

    var connState = 'ok';
    var connBadge = edge && edge.ok ? (rtt + 'ms') : '连接异常';
    var connShort = '';
    var connWhy = '';
    var connNext = '';
    if (!edge || !edge.ok) {
      connState = 'warn';
      connBadge = '连接异常';
      connShort = '未能连接检测接口，请先检查代理连通性';
      connWhy = '当前浏览器无法访问检测接口，可能是本地断网、代理节点失效或端口未接管；' + (officialDegraded ? ('同时官方状态页正在报告异常（' + (degraded.join('、') || statusInd) + '）。') : '');
      connNext = '检查代理软件与节点连接后点击「重新检测」，或切换到「本机检测」排查终端配置。';
    } else if (officialDegraded) {
      connState = 'warn';
      connBadge = '官方存在波动';
      connShort = '官方状态页正在报告局部异常 · 节点延迟 ' + rtt + 'ms';
      connWhy = '虽然节点连通正常（' + rtt + 'ms），但官方 status.claude.com 正在报告故障或降级（' + (degraded.join('、') || statusData.status.description || statusInd) + '）。';
      connNext = '官方服务波动期间切勿反复退出重登、换 IP 或删改配置，以免加剧风控触发。';
    } else if (rtt > 1800) {
      connState = 'warn';
      connBadge = '延迟偏高 (' + rtt + 'ms)';
      connShort = (statusOk ? '官方运行正常 · ' : '') + '往返耗时 ' + rtt + 'ms 偏高';
      connWhy = '当前链路往返延迟较高（' + rtt + 'ms），授权回调或 Claude 对话容易出现超时中断。';
      connNext = '可考虑更换低延迟稳定节点，避免在超长耗时下反复点击登录重试。';
    } else {
      connShort = (statusOk ? '官方主要组件正常 · 节点延迟 ' + rtt + 'ms' : '节点连通正常 (' + rtt + 'ms) · 官方状态暂未读到');
      connWhy = statusOk
        ? 'Anthropic 官方网页、API 与认证组件当前运行正常，浏览器连通延迟 ' + rtt + 'ms。'
        : '浏览器检测接口连通正常（' + rtt + 'ms），但当前环境未能直接读取 status.claude.com 状态公告。';
      connNext = '如网页正常但 Claude Code 终端报 403/反复登录，说明并非大面积停服，请直接切到「本机检测」排查代理与环境变量。';
    }

    var connLinks = [{ text: '打开官方状态页 ↗', url: 'https://status.claude.com/', ext: true }];
    if (!edge || !edge.ok || rtt > 1800) {
      connLinks.push({ text: '查看中转加速与线路成本对比 →', url: '/ip/', ext: false, solution: true });
    }

    var connRow = {
      key: 'connectivity',
      title: '官方状态与连通性',
      shortMid: connShort,
      state: connState,
      badge: connBadge,
      what: '同时查询 Anthropic 官方 status.claude.com 实时公告与当前浏览器 HTTPS 往返耗时。',
      why: connWhy,
      next: connNext,
      boundary: '延迟为浏览器到本站边缘节点的 RTT，官方状态直连失败时可点下方链接手动确认。',
      tech: 'status=' + (statusOk ? statusInd : 'unreachable') + ' · edge_rtt=' + rtt + 'ms · colo=' + ((edge && edge.colo) || '-'),
      links: connLinks
    };

    // 5. Claude Code Local Config
    var localRow = {
      key: 'claude_code',
      title: 'Claude Code 本机防冲突',
      shortMid: '排查代理端口、环境变量覆盖与多配置串号风险',
      state: 'unknown',
      badge: '需本机检测',
      what: '检查 claude 命令多版本路径、settings.json 覆写、ANTHROPIC_* 冲突变量、HTTP_PROXY 与 NO_PROXY 本地回调规则。',
      why: '浏览器受沙盒限制，无法读取你本机的终端环境变量、本地代理端口与配置隔离目录。',
      next: '如果你正遇到网页能用但终端报 403 / 无限 /login，或担心同机多账号串号，请切到「本机检测」运行只读脚本 doctor.py。',
      boundary: '本机检测同样严格只读，仅检测键名与端口连通性，绝不读取或上传密钥内容。',
      tech: '需要切换到「本机检测」在终端执行只读检查',
      links: [
        { text: '切换到本机检测 →', url: '#diag-stage', openLocal: true },
        { text: 'Claude Code 报错速查 →', url: '/claude-code-errors/', ext: false },
        { text: '人工排障 / 加群求助 →', openWechat: true, solution: true }
      ]
    };

    // 6. Account Risk & Boundary Note (Strict non-pushy rescue links)
    var accountRow = {
      key: 'account',
      title: '账号风控与边界说明',
      shortMid: '账号权重/是否触发 KYC 无法外测，附申诉与退款急救',
      state: 'unknown',
      badge: '无法判断',
      what: '你的账号历史权重、付款卡账单归属、是否会弹手机号/Persona KYC 验证以及当前扣费来源。',
      why: 'ClaudeSOS 不索取你的账号、密码或 Cookie，无法也不能在外部代查 Anthropic 内部风控分。任何工具都无法保证 100% 不封号。',
      next: '账号状态以 claude.ai 登录页为准；若已显示 restricted，请先导出对话记录再按情况提交申诉或办理 Apple 内购退款。',
      boundary: '切勿相信“包过防封/百分百不封”的虚假承诺；本报告仅协助你排除客观可见的网络与配置诱因。',
      tech: 'account_state=unknown · billing_source=unknown',
      links: [
        { text: '账号受限官方申诉指南 →', url: '/appeal/', ext: false },
        { text: 'Apple 内购退款教程 →', url: '/apple-refund/', ext: false }
      ]
    };

    return [ipRow, leakRow, browserRow, connRow, localRow, accountRow];
  }

  function renderResultView(rows, hardError) {
    var warnRows = rows.filter(function (r) { return r.state === 'warn'; });

    if (rescanBtn) rescanBtn.hidden = false;
    if (reportBar) reportBar.hidden = false;

    if (hardError) {
      setSheetHeaderState('warn', '连接接口失败');
    } else if (warnRows.length > 0) {
      setSheetHeaderState('warn', warnRows.length + ' 项需要确认');
    } else {
      setSheetHeaderState('ok', '浏览器环境正常');
    }

    if (conclBox && conclTitle && conclDesc && conclActionBtn && conclIcon) {
      conclBox.hidden = false;
      conclBox.className = 'result-conclusion';
      if (hardError) {
        conclBox.classList.add('is-warn');
        conclIcon.innerHTML = svgStateIcon('warn');
        conclTitle.textContent = '当前网络连接检测接口失败';
        conclDesc.textContent = '浏览器未能连上官方状态和网络检测接口，建议检查代理后重试或改用本机命令排查。';
        conclActionBtn.textContent = '重试检测';
        conclActionBtn.onclick = function () { runOnlineDiagnostic(); };
      } else if (warnRows.length > 0) {
        conclBox.classList.add('is-warn');
        conclIcon.innerHTML = svgStateIcon('warn');
        conclTitle.textContent = '发现 ' + warnRows.length + ' 项需要进一步确认的问题';
        conclDesc.textContent = '建议优先展开下方标注项查看具体处理建议，或生成脱敏报告交给 AI 继续排查。';
        conclActionBtn.textContent = '查看处理建议';
        conclActionBtn.onclick = function () {
          var firstWarn = resultRowsEl && resultRowsEl.querySelector('.check-row[data-state="warn"]');
          if (firstWarn) {
            firstWarn.open = true;
            firstWarn.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        };
      } else {
        conclBox.classList.add('is-ok');
        conclIcon.innerHTML = svgStateIcon('ok');
        conclTitle.textContent = '当前浏览器未发现明显连接异常';
        conclDesc.textContent = '如果 Claude Code 仍然无法登录或报 403，问题通常在本机配置，建议继续检查本机终端。';
        conclActionBtn.textContent = '继续本机检测';
        conclActionBtn.onclick = function () { switchStageTab('local'); };
      }
    }

    if (resultRowsEl) {
      var firstWarnIdx = rows.findIndex(function (x) { return x.state === 'warn'; });
      resultRowsEl.innerHTML = rows.map(function (r, idx) {
        var linksHtml = (r.links || []).map(function (lk) {
          var cls = lk.solution ? ' class="is-solution-link"' : '';
          var trackAttr = lk.solution ? ' data-track="report_solution_click"' : '';
          if (lk.openLocal) {
            return '<button type="button" data-open-local' + trackAttr + '>' + escapeHtml(lk.text) + '</button>';
          }
          if (lk.openWechat) {
            return '<button type="button"' + cls + ' data-wechat-open' + trackAttr + '>' + escapeHtml(lk.text) + '</button>';
          }
          return '<a' + cls + ' href="' + escapeHtml(lk.url) + '"' + trackAttr + (lk.ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + escapeHtml(lk.text) + '</a>';
        }).join('');
        var openAttr = (r.state === 'warn' && idx === firstWarnIdx) ? ' open' : '';
        return (
          '<details class="check-row" data-row="' + r.key + '" data-state="' + r.state + '"' + openAttr + '>' +
            '<summary class="check-summary">' +
              '<span class="check-name">' +
                '<span class="check-ic" aria-hidden="true">' + (ROW_ICONS[r.key] || '') + '</span>' +
                '<span>' + escapeHtml(r.title) + '</span>' +
              '</span>' +
              '<span class="check-mid">' + escapeHtml(r.shortMid) + '</span>' +
              '<span class="check-right">' +
                '<span class="state-pill is-' + r.state + '">' +
                  '<span class="state-circle is-' + r.state + '" aria-hidden="true">' + svgStateIcon(r.state) + '</span>' +
                  '<span>' + escapeHtml(r.badge) + '</span>' +
                '</span>' +
                '<svg class="row-chev" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
              '</span>' +
            '</summary>' +
            '<div class="check-detail">' +
              '<div class="detail-kv"><span class="detail-k">检测了什么</span><span>' + escapeHtml(r.what) + '</span></div>' +
              '<div class="detail-kv"><span class="detail-k">当前说明</span><span>' + escapeHtml(r.why) + '</span></div>' +
              '<div class="detail-kv"><span class="detail-k">下一步建议</span><span>' + escapeHtml(r.next) + '</span></div>' +
              '<div class="detail-kv"><span class="detail-k">检测边界</span><span>' + escapeHtml(r.boundary) + '</span></div>' +
              '<div class="detail-tech">' + escapeHtml(r.tech) + '</div>' +
              (linksHtml ? '<div class="detail-links">' + linksHtml + '</div>' : '') +
            '</div>' +
          '</details>'
        );
      }).join('');
    }
  }

  if (goStartBtn) goStartBtn.addEventListener('click', runOnlineDiagnostic);
  if (rescanBtn) rescanBtn.addEventListener('click', runOnlineDiagnostic);

  /* --------------------------------------------------------------------------
     Report Preview Dialog (Sample / AI / Group — Never Auto-Writes Clipboard)
  -------------------------------------------------------------------------- */
  var reportDialog = document.getElementById('report-dialog');
  var reportDlgTitle = document.getElementById('report-dlg-title');
  var reportSymptomWrap = document.getElementById('report-symptom-wrap');
  var reportSymptomInput = document.getElementById('report-symptom-input');
  var reportPreviewPre = document.getElementById('report-preview-pre');
  var reportDlgHint = document.getElementById('report-dlg-hint');
  var reportConfirmCopy = document.getElementById('report-confirm-copy');
  var sampleRunReal = document.getElementById('sample-run-real');

  var currentDialogMode = 'ai';

  function stateSymbol(state) {
    if (state === 'ok') return '[正常]';
    if (state === 'warn') return '[需确认]';
    return '[未知]';
  }

  function buildReportText(kind, rows, symptomRaw) {
    var symptom = sanitizeUserSymptom(symptomRaw) || '（请补充现象：例如网页可用但 Claude Code 报 403）';
    var okN = rows.filter(function (x) { return x.state === 'ok'; }).length;
    var warnN = rows.filter(function (x) { return x.state === 'warn'; }).length;
    var unkN = rows.filter(function (x) { return x.state === 'unknown'; }).length;

    if (kind === 'ai') {
      var lines = [
        '请根据以下 ClaudeSOS 在线检测结果，帮我排查 Claude / Claude Code 问题：',
        '',
        '【检测汇总】',
        '- 检测方式：浏览器在线检测（未执行本机终端命令）',
        '- 检查结果：' + okN + ' 项正常 / ' + warnN + ' 项需确认 / ' + unkN + ' 项无法在网页判断',
        '',
        '【分项事实（敏感信息已过滤）】'
      ];
      rows.forEach(function (r) {
        lines.push('- ' + stateSymbol(r.state) + ' ' + r.title + '（' + r.badge + '）：' + r.why);
      });
      lines.push(
        '',
        '【我的现象】',
        '- ' + symptom,
        '',
        '【排查要求】',
        '1. 基于上述已确认事实和待确认项分析最可能原因。',
        '2. 优先给出只读检查步骤（如 /status、查看配置，不要直接删目录）。',
        '3. 修改任何代理或配置前，先说明影响与恢复方法。',
        '4. 不要索要我的 API Key、Token、Cookie、密码或验证码。'
      );
      return lines.join('\n');
    }

    var warnSummary = rows.filter(function (x) { return x.state === 'warn'; }).map(function (x) {
      return x.title + '(' + x.badge + ')';
    });
    var glines = [
      '【Claude 防封与求助环境摘要】（网页在线检测）',
      '- 现象：' + symptom,
      '- 结果：' + okN + ' 正常 / ' + warnN + ' 需确认 / ' + unkN + ' 网页端未知',
      '- IP 出口：' + rows[0].badge + ' | 防泄漏：' + rows[1].badge + ' | 时区/浏览器：' + rows[2].badge + ' | 官方与连通：' + rows[3].badge,
      (warnSummary.length ? '- 待确认项：' + warnSummary.join('、') : '- 浏览器在线项暂无明显异常'),
      '- 说明：已过滤完整 IP 与账号信息；终端配置冲突与账号/账单状态需另外核对。',
      '检测工具：ClaudeSOS.com'
    ];
    return glines.join('\n');
  }

  function refreshReportPreview() {
    if (!reportPreviewPre) return;
    if (currentDialogMode === 'sample') {
      reportPreviewPre.textContent = [
        '【示例报告预览 — 请点击下方「立即为我的电脑检测」获取真实结果】',
        '',
        '请根据以下 ClaudeSOS 在线检测结果，帮我排查 Claude / Claude Code 问题：',
        '',
        '【检测汇总】',
        '- 检测方式：浏览器在线检测（未执行本机终端命令）',
        '- 检查结果：3 项正常 / 1 项需确认 / 2 项无法在网页判断',
        '',
        '【分项事实（敏感信息已过滤）】',
        '- [正常] 网络出口与 IP 属性（正常）：US · Los Angeles 出口在支持范围，ASN 属常见宽带运营商。',
        '- [正常] 防泄漏 (IPv6 / WebRTC)（无明显泄漏）：未检出 IPv6 绕过与 WebRTC 公网地址暴露。',
        '- [需确认] 时区与浏览器特征（时区不一致）：系统时区与出口时区存在跨区差异，新开号建议保持一致。',
        '- [正常] 官方状态与连通性（218ms）：Anthropic 官方运行正常，节点延迟 218ms。',
        '- [未知] Claude Code 本机防冲突（需本机检测）：网页无法读取本机终端变量与 settings.json。',
        '- [未知] 账号风控与边界说明（无法判断）：需登录 claude.ai 或在终端 /status 亲自核对。'
      ].join('\n');
      return;
    }
    var rows = latestCheckData ? latestCheckData.rows : [];
    reportPreviewPre.textContent = buildReportText(currentDialogMode, rows, reportSymptomInput ? reportSymptomInput.value : '');
  }

  function openReportDialog(mode) {
    if (!reportDialog) return;
    currentDialogMode = mode;
    if (mode === 'sample') {
      if (reportDlgTitle) reportDlgTitle.textContent = '示例诊断报告';
      if (reportSymptomWrap) reportSymptomWrap.hidden = true;
      if (reportConfirmCopy) reportConfirmCopy.hidden = true;
      if (sampleRunReal) sampleRunReal.hidden = false;
      if (reportDlgHint) reportDlgHint.textContent = '以上仅为示例结构，实际内容会根据你当前环境的实测结果动态生成。';
    } else {
      if (reportDlgTitle) reportDlgTitle.textContent = mode === 'ai' ? '复制给 AI 的排障报告' : '群聊求助脱敏报告';
      if (reportSymptomWrap) reportSymptomWrap.hidden = false;
      if (reportConfirmCopy) reportConfirmCopy.hidden = false;
      if (sampleRunReal) sampleRunReal.hidden = true;
      if (reportDlgHint) reportDlgHint.textContent = '确认下方内容无误后再点复制，绝不自动覆盖你的剪贴板。';
      trackEvent(mode === 'ai' ? 'ai_report_preview' : 'group_report_preview');
    }
    refreshReportPreview();
    if (!reportDialog.open) reportDialog.showModal();
  }

  if (btnAiReport) btnAiReport.addEventListener('click', function () { openReportDialog('ai'); });
  if (btnGroupReport) btnGroupReport.addEventListener('click', function () { openReportDialog('group'); });
  if (btnSampleReport) btnSampleReport.addEventListener('click', function () { openReportDialog('sample'); });
  if (reportSymptomInput) reportSymptomInput.addEventListener('input', refreshReportPreview);

  if (reportConfirmCopy) {
    reportConfirmCopy.addEventListener('click', function () {
      if (!reportPreviewPre) return;
      var text = reportPreviewPre.textContent;
      if (currentDialogMode === 'ai') trackEvent('ai_report_copy');
      if (currentDialogMode === 'group') trackEvent('group_report_copy');
      copyText(text, currentDialogMode === 'ai' ? '已复制 AI 排障报告' : '已复制群聊脱敏求助报告');
      if (reportDialog && reportDialog.open) reportDialog.close();
    });
  }

  if (sampleRunReal) {
    sampleRunReal.addEventListener('click', function () {
      if (reportDialog && reportDialog.open) reportDialog.close();
      switchStageTab('online');
      runOnlineDiagnostic();
    });
  }

  /* --------------------------------------------------------------------------
     All-Guides Drawer Toggle & Dialog Close / Escape
  -------------------------------------------------------------------------- */
  var allGuidesToggle = document.getElementById('all-guides-toggle');
  var allGuidesDrawer = document.getElementById('all-guides-drawer');
  if (allGuidesToggle && allGuidesDrawer) {
    allGuidesToggle.addEventListener('click', function () {
      var nextOpen = allGuidesDrawer.hidden;
      allGuidesDrawer.hidden = !nextOpen;
      allGuidesToggle.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    });
  }

  document.addEventListener('click', function (e) {
    var closeBtn = e.target.closest('[data-dialog-close]');
    if (closeBtn) {
      var dlg = closeBtn.closest('dialog');
      if (dlg) dlg.close();
      return;
    }
    if (e.target.hasAttribute('data-backdrop-close')) {
      var bdDlg = e.target.closest('dialog');
      if (bdDlg) bdDlg.close();
    }
  });

  /* --------------------------------------------------------------------------
     Global Search Modal (`/` shortcut)
  -------------------------------------------------------------------------- */
  var searchDialog = document.getElementById('search-dialog');
  var searchInput = document.getElementById('search-input');
  var searchResults = document.getElementById('search-results');

  var searchIndex = Object.keys(DATA.articles || {}).map(function (key) {
    var a = DATA.articles[key];
    var hay = [a.title, a.cat, a.lead || '', (a.paragraphs || []).join(' '), (a.points || []).join(' ')].join(' ').toLowerCase();
    return {
      key: key,
      title: a.title,
      sub: a.lead || (a.paragraphs && a.paragraphs[0]) || '',
      cat: a.cat || '指南',
      url: a.url || '/#triage',
      hay: hay
    };
  });

  function renderSearch(q) {
    if (!searchResults) return;
    var query = (q || '').trim().toLowerCase();
    var matches = query
      ? searchIndex.filter(function (it) { return it.hay.indexOf(query) !== -1; })
      : searchIndex.slice(0, 7);

    if (!matches.length) {
      searchResults.innerHTML = '<p style="color:#57524C;font-size:13.5px;margin:8px 0;">未找到直接匹配内容，可尝试搜索：403、KYC、退款、环境变量、清理命令。</p>';
      return;
    }

    searchResults.innerHTML = matches.slice(0, 10).map(function (it) {
      return (
        '<a class="search-item" href="' + escapeHtml(it.url) + '">' +
          '<div><strong>' + escapeHtml(it.title) + '</strong><span>' + escapeHtml(it.sub) + '</span></div>' +
          '<span class="search-cat">' + escapeHtml(it.cat) + '</span>' +
        '</a>'
      );
    }).join('');
  }

  function openSearch() {
    if (!searchDialog) return;
    if (!searchDialog.open) searchDialog.showModal();
    if (searchInput) {
      searchInput.value = '';
      renderSearch('');
      setTimeout(function () { searchInput.focus(); }, 20);
    }
  }

  document.querySelectorAll('[data-search-open]').forEach(function (btn) {
    btn.addEventListener('click', openSearch);
  });

  if (searchInput) {
    searchInput.addEventListener('input', function () { renderSearch(searchInput.value); });
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (searchDialog && searchDialog.open) searchDialog.close();
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && (!searchDialog || !searchDialog.open)) {
        e.preventDefault();
        openSearch();
      }
    }
  });

  /* --------------------------------------------------------------------------
     Subpage Compatibility: [data-copy-code] & Clean WeChat Contact Modal
  -------------------------------------------------------------------------- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy-code]');
    if (!btn) return;
    var box = btn.closest('.code-box');
    var pre = box && box.querySelector('pre');
    if (pre) copyText(pre.textContent, '已复制到剪贴板');
  });

  (function initWechatBridge() {
    var wxId = String.fromCharCode(55, 50, 54, 50, 55);
    var tgGroupUrl = 'https://t.me/+yzhnVUBsHeRlNGIx';
    var wxDialog = null;

    function ensureWxDialog() {
      if (wxDialog) return wxDialog;
      var d = document.createElement('dialog');
      d.id = 'wx-dialog';
      d.className = 'dlg modal';
      d.setAttribute('aria-labelledby', 'wx-title');
      d.innerHTML =
        '<div class="dlg-center" data-backdrop-close>' +
          '<div class="dlg-card" style="width:min(420px,100%);">' +
            '<div class="dlg-head">' +
              '<h3 class="dlg-title" id="wx-title">ClaudeSOS 交流与互助</h3>' +
              '<button class="dlg-close" type="button" data-dialog-close aria-label="关闭弹窗">×</button>' +
            '</div>' +
            '<div class="dlg-body">' +
              '<p class="wx-modal-sub">环境检测 · 故障排查 · 使用交流</p>' +
              '<p class="wx-modal-desc">添加维护者微信（<strong>' + wxId + '</strong>）申请入群，或先对比 <a href="/start/" style="color:var(--brand-btn);text-decoration:underline;">订阅方案 →</a></p>' +
              '<div class="wx-qr-wrap">' +
                '<img src="/assets/wechat-qr.jpg?v=1.0" alt="添加维护者微信二维码" loading="lazy" />' +
              '</div>' +
              '<div class="wx-code-row">' +
                '<input class="wx-id-input" id="wx-id-field" type="text" readonly value="' + wxId + '" aria-label="维护者微信号" />' +
                '<button class="btn btn-primary btn-sm" type="button" id="wx-copy-btn">复制微信号</button>' +
              '</div>' +
              '<p class="wx-safety">请勿向任何人发送账号密码、验证码或 API Key。</p>' +
            '</div>' +
            '<div class="dlg-foot">' +
              '<button class="btn btn-outline btn-sm" type="button" data-dialog-close>关闭</button>' +
              '<a class="btn btn-outline btn-sm" href="' + tgGroupUrl + '" target="_blank" rel="noopener noreferrer" data-track="telegram_click">加入 Telegram ↗</a>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(d);

      d.addEventListener('click', function (ev) {
        if (ev.target.closest('#wx-id-field')) {
          var field = d.querySelector('#wx-id-field');
          if (field && field.select) field.select();
        }
        if (ev.target.closest('#wx-copy-btn')) {
          trackEvent('wechat_copy');
          copyText(wxId, '已复制微信号 ' + wxId + '（若内置浏览器受限可点击上方数字长按复制）');
        }
      });
      wxDialog = d;
      return d;
    }

    document.addEventListener('click', function (ev) {
      var trigger = ev.target.closest('[data-wechat-open]');
      if (!trigger) return;
      ev.preventDefault();
      trackEvent('wechat_open');
      var d = ensureWxDialog();
      if (!d.open) d.showModal();
    });
  })();
})();
