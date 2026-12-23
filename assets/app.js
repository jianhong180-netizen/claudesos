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
    // Clash / Mihomo Tun Fake-IP (198.18.0.0/15) & CGNAT (100.64.0.0/10)
    if (/^198\.1[89]\./.test(ip) || /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(ip)) return true;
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

  var exposureCard = document.getElementById('exposure-card');
  var expRingFg = document.getElementById('exp-ring-fg');
  var expRingDot = document.getElementById('exp-ring-dot');
  var expTicksEl = document.getElementById('exp-ticks');
  var expScoreNum = document.getElementById('exp-score-num');
  var expLevelPill = document.getElementById('exp-level-pill');
  var expSubText = document.getElementById('exp-sub-text');
  var expChipsEl = document.getElementById('exp-chips');
  var expDetailBtn = document.getElementById('exp-detail-btn');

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

  var UNSUPPORTED_LOCS = ['CN', 'HK', 'MO', 'RU', 'BY', 'IR', 'KP', 'CU', 'SY', 'VE'];
  var CN_TIMEZONES = /^(Asia\/(Shanghai|Urumqi|Chongqing|Chungking|Harbin|Kashgar|Hong_Kong|Macau|Taipei))$/i;
  var CN_FONT_LIST = [
    'Microsoft YaHei', 'Microsoft YaHei UI', 'SimSun', 'NSimSun', 'SimHei',
    'KaiTi', 'DengXian', 'PingFang SC', 'Hiragino Sans GB', 'STHeiti',
    'Songti SC', 'Source Han Sans CN', 'Noto Sans CJK SC', 'WenQuanYi Micro Hei',
    'Microsoft JhengHei'
  ];

  function probeClaudeTrace(host) {
    return fetchWithTimeout('https://' + host + '/cdn-cgi/trace', 2600)
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (txt) {
        if (!txt) return null;
        var map = {};
        txt.split(/\r?\n/).forEach(function (line) {
          var idx = line.indexOf('=');
          if (idx > 0) map[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
        });
        if (!map.ip && !map.colo) return null;
        return { host: host, ip: map.ip || '', colo: map.colo || '', loc: map.loc || '' };
      })
      .catch(function () { return null; });
  }

  function resolverSubnetKey(ip) {
    if (!ip) return '';
    if (ip.indexOf(':') !== -1) {
      return ip.split(':').slice(0, 4).join(':');
    }
    var parts = ip.split('.');
    return parts.length === 4 ? parts.slice(0, 3).join('.') : ip;
  }

  function isCnDnsResolver(entry) {
    if (!entry) return false;
    var cc = String(entry.CountryCode || '').toUpperCase();
    if (cc === 'CN') return true;
    var isp = String(entry.ISP || '');
    return /china telecom|chinanet|china unicom|china mobile|cmnet|alidns|dnspod|114dns|cnnic|tencent|alibaba/i.test(isp);
  }

  function detectDnsLeaks() {
    var urls = [0, 1].map(function (idx) {
      var rand = Date.now().toString(36) + idx + Math.random().toString(36).slice(2, 9);
      return 'https://' + rand + '.ipv4.surfsharkdns.com/';
    });
    return Promise.all(urls.map(function (u) {
      return fetchWithTimeout(u, 2800)
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    })).then(function (results) {
      var seen = {};
      var resolvers = [];
      var anyOk = false;
      results.forEach(function (obj) {
        if (!obj || typeof obj !== 'object') return;
        anyOk = true;
        Object.keys(obj).forEach(function (k) {
          var item = obj[k];
          if (!item || !item.IP || isPrivateOrLocalIp(item.IP)) return;
          var key = resolverSubnetKey(item.IP);
          if (seen[key]) return;
          seen[key] = true;
          resolvers.push({
            maskedIp: maskCandidateIp(item.IP),
            countryCode: String(item.CountryCode || '').toUpperCase(),
            country: item.Country || '',
            isp: item.ISP || '',
            isCn: isCnDnsResolver(item)
          });
        });
      });
      var cnResolvers = resolvers.filter(function (x) { return x.isCn; });
      var foreignResolvers = resolvers.filter(function (x) { return !x.isCn; });
      return {
        status: resolvers.length ? 'ok' : (anyOk ? 'empty' : 'unreachable'),
        resolvers: resolvers,
        cnResolvers: cnResolvers,
        foreignResolvers: foreignResolvers
      };
    });
  }

  function detectChineseFonts() {
    var matched = [];
    try {
      var canvas = document.createElement('canvas');
      var ctx = canvas.getContext && canvas.getContext('2d');
      if (!ctx) return matched;
      var sample = '中文字体检测ABCabc012';
      var baseFamilies = ['monospace', 'sans-serif', 'serif'];
      var baseWidths = {};
      baseFamilies.forEach(function (base) {
        ctx.font = '72px ' + base;
        baseWidths[base] = ctx.measureText(sample).width;
      });
      CN_FONT_LIST.forEach(function (fontName) {
        for (var i = 0; i < baseFamilies.length; i++) {
          var base = baseFamilies[i];
          ctx.font = '72px "' + fontName + '", ' + base;
          if (Math.abs(ctx.measureText(sample).width - baseWidths[base]) > 0.5) {
            matched.push(fontName);
            break;
          }
        }
      });
    } catch (_) {}
    return matched;
  }

  function formatUtcOffset() {
    try {
      var mins = -new Date().getTimezoneOffset();
      var sign = mins >= 0 ? '+' : '-';
      var abs = Math.abs(mins);
      var hh = Math.floor(abs / 60);
      var mm = abs % 60;
      return 'UTC' + sign + hh + (mm ? ':' + (mm < 10 ? '0' + mm : mm) : '');
    } catch (_) {
      return 'UTC?';
    }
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

  function computeExposureIndex(profile, edgeTz) {
    var tzPts = 0;
    var sysTz = profile.sysTz || '';
    var offsetMin = -new Date().getTimezoneOffset();
    if (/^Asia\/(Shanghai|Urumqi|Chongqing|Chungking|Harbin|Kashgar)$/i.test(sysTz)) {
      tzPts = 35;
    } else if (/^Asia\/(Hong_Kong|Macau|Taipei)$/i.test(sysTz) || offsetMin === 480) {
      tzPts = 25;
    } else if (edgeTz && sysTz && edgeTz !== sysTz) {
      tzPts = 15;
    }

    var langPts = 0;
    var firstLang = (profile.langs[0] || '').toLowerCase();
    if (/^zh(?:-cn|-hans)?$/i.test(firstLang)) {
      langPts = 25;
    } else if (/^zh/i.test(firstLang)) {
      langPts = 15;
    } else if (profile.langs.some(function (l) { return /^zh/i.test(l); })) {
      langPts = 10;
    }

    var fontPts = 0;
    if (profile.cnFonts.length > 0) {
      fontPts = Math.min(25, 13 + Math.min(6, profile.cnFonts.length) * 2);
    }

    var localePts = 0;
    var loc = (profile.intlLocale || '').toLowerCase();
    if (/^zh(?:-cn|-hans)?$/i.test(loc)) {
      localePts = 15;
    } else if (/^zh/i.test(loc)) {
      localePts = 8;
    }

    var score = Math.min(100, tzPts + langPts + fontPts + localePts);
    var level = score >= 65 ? 'high' : (score >= 31 ? 'mid' : 'low');
    var levelLabel = score >= 65 ? '高度暴露' : (score >= 31 ? '中度暴露' : '低暴露');
    var subText = score >= 65
      ? '基于本机时区、语言、中文字体与区域实测（非封号概率；新开号/换号建议建英文 Profile 压到 30 以下）。'
      : (score >= 31
        ? '浏览器已部分隔离但仍留有明显中文环境信号（非封号概率；新开号可继续排查未对齐项）。'
        : '本机中文特征暴露较少（非封号概率；日常仍需结合出口纯净度与本地代理一致性）。');

    return {
      score: score,
      level: level,
      levelLabel: levelLabel,
      subText: subText,
      chips: [
        { label: '系统时区', pts: tzPts },
        { label: '首选语言', pts: langPts },
        { label: '中文字体', pts: fontPts },
        { label: 'Intl 区域', pts: localePts }
      ]
    };
  }

  function ensureDialTicks() {
    if (!expTicksEl || expTicksEl.childNodes.length) return;
    var parts = [];
    for (var i = 0; i < 24; i++) {
      var deg = i * 15;
      var rad = (deg - 90) * Math.PI / 180;
      var isMajor = (i % 6 === 0);
      var rOuter = 53.5;
      var rInner = isMajor ? 49.5 : 51;
      var x1 = (60 + rInner * Math.cos(rad)).toFixed(2);
      var y1 = (60 + rInner * Math.sin(rad)).toFixed(2);
      var x2 = (60 + rOuter * Math.cos(rad)).toFixed(2);
      var y2 = (60 + rOuter * Math.sin(rad)).toFixed(2);
      parts.push('<line' + (isMajor ? ' class="is-major"' : '') + ' x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>');
    }
    expTicksEl.innerHTML = parts.join('');
  }

  function renderExposureCard(exposure) {
    if (!exposureCard || !exposure) return;
    ensureDialTicks();
    exposureCard.hidden = false;
    exposureCard.className = 'exposure-card is-' + exposure.level;
    if (expScoreNum) expScoreNum.textContent = String(exposure.score);
    if (expLevelPill) expLevelPill.textContent = exposure.levelLabel;
    if (expSubText) expSubText.textContent = exposure.subText;
    var clamped = Math.max(0, Math.min(100, exposure.score));
    if (expRingFg) {
      var r = 46;
      var circ = 2 * Math.PI * r;
      var offset = circ * (1 - clamped / 100);
      expRingFg.style.strokeDasharray = circ.toFixed(1);
      expRingFg.style.strokeDashoffset = offset.toFixed(1);
    }
    if (expRingDot) {
      if (clamped <= 0) {
        expRingDot.style.opacity = '0';
      } else {
        expRingDot.style.opacity = '1';
        var rad = ((clamped / 100) * 360 - 90) * Math.PI / 180;
        expRingDot.setAttribute('cx', (60 + 46 * Math.cos(rad)).toFixed(2));
        expRingDot.setAttribute('cy', (60 + 46 * Math.sin(rad)).toFixed(2));
      }
    }
    if (expChipsEl) {
      expChipsEl.innerHTML = exposure.chips.map(function (c) {
        var hit = c.pts > 0;
        return '<button class="exp-chip ' + (hit ? 'is-hit' : 'is-clean') + '" type="button" data-open-browser-row>' +
          '<span>' + escapeHtml(c.label) + '</span>' +
          '<strong>' + (hit ? ('+' + c.pts) : '0') + '</strong>' +
        '</button>';
      }).join('');
    }
  }

  function collectBrowserProfile() {
    var sysTz = '';
    var intlLocale = '';
    try {
      var opts = Intl.DateTimeFormat().resolvedOptions();
      sysTz = opts.timeZone || '';
      intlLocale = opts.locale || '';
    } catch (_) {}
    var offsetMin = -new Date().getTimezoneOffset();
    var offsetStr = formatUtcOffset();
    var langs = [];
    try {
      langs = (navigator.languages && navigator.languages.length ? Array.prototype.slice.call(navigator.languages) : [navigator.language || '']).filter(Boolean);
    } catch (_) {}
    var cnFonts = detectChineseFonts();
    var flags = detectBrowserFlags();
    var tzCn = CN_TIMEZONES.test(sysTz) || offsetMin === 480;
    var langCn = langs.some(function (l) { return /^zh\b/i.test(l); });
    var localeCn = /^zh\b/i.test(intlLocale);
    var fontCn = cnFonts.length > 0;
    var cnHits = [tzCn, langCn, localeCn, fontCn].filter(Boolean).length;
    return {
      sysTz: sysTz,
      offsetStr: offsetStr,
      intlLocale: intlLocale,
      langs: langs,
      cnFonts: cnFonts,
      flags: flags,
      tzCn: tzCn,
      langCn: langCn,
      localeCn: localeCn,
      fontCn: fontCn,
      cnHits: cnHits
    };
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
    if (exposureCard) exposureCard.hidden = true;
    if (reportBar) reportBar.hidden = true;
    if (rescanBtn) rescanBtn.hidden = true;
    setSheetHeaderState('scanning', '正在检查防封环境…');

    setRowRunning('ip_exit', '识别出口与 claude.ai 分流…');
    setRowRunning('leak', '探测 IPv6 / WebRTC / DNS…');
    setRowRunning('browser', '比对时区与中文特征…');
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

    var pAiTrace = probeClaudeTrace('claude.ai');
    var pComTrace = probeClaudeTrace('claude.com');

    var pRtc = detectWebRtcLeaks().then(function (r) {
      if (resultRowsEl) {
        var leakRight = resultRowsEl.querySelector('[data-row="leak"] .check-right');
        if (leakRight && leakRight.querySelector('.is-running')) {
          leakRight.innerHTML = '<span class="state-pill is-running">' + spinnerSvg('sheet-spinner') + '<span>核查 DNS 泄露…</span></span>';
        }
      }
      return r;
    });
    var pDns = detectDnsLeaks();
    var pIpinfo = fetchWithTimeout('https://ipinfo.io/json', 3000)
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });

    Promise.all([pStatus, pEdge, pAiTrace, pComTrace, pRtc, pDns, pIpinfo]).then(function (res) {
      var statusData = res[0];
      var edgeWrap = res[1];
      var edge = edgeWrap && edgeWrap.data;
      var rtt = edgeWrap ? edgeWrap.rtt : 0;
      var aiTrace = res[2];
      var comTrace = res[3];
      var rtc = res[4];
      var dns = res[5];
      var ipinfo = res[6];
      var profile = collectBrowserProfile();

      applyStatusSummary(statusData);

      var rows = buildResultRows(statusData, edge, rtt, aiTrace, comTrace, rtc, dns, ipinfo, profile);
      var exposure = computeExposureIndex(profile, (edge && edge.timezone) || '');
      latestCheckData = { rows: rows, exposure: exposure };

      var anyHardError = !edge && !statusData;
      if (anyHardError) {
        trackEvent('online_check_error');
      } else {
        trackEvent('online_check_complete');
      }

      renderResultView(rows, anyHardError, exposure);
    }).finally(function () {
      isScanning = false;
      if (goStartBtn) {
        goStartBtn.disabled = false;
        goStartBtn.querySelector('span').textContent = '重新防封体检';
      }
      if (heroSvg) heroSvg.classList.remove('is-scanning');
    });
  }

  function buildResultRows(statusData, edge, rtt, aiTrace, comTrace, rtc, dns, ipinfo, profile) {
    var locStr = edge ? [edge.country, edge.city].filter(Boolean).join(' · ') : '';
    var isUnsupported = !!(edge && (edge.networkType === 'cn_direct' || edge.networkType === 'unsupported_region'));
    var isDc = !!(edge && edge.networkType === 'datacenter');
    var isUnknownNet = !edge || edge.networkType === 'unknown';

    var aiMasked = aiTrace && aiTrace.ip ? maskCandidateIp(aiTrace.ip) : '';
    var comMasked = comTrace && comTrace.ip ? maskCandidateIp(comTrace.ip) : '';
    var aiUnsupported = !!(aiTrace && aiTrace.loc && UNSUPPORTED_LOCS.indexOf(aiTrace.loc.toUpperCase()) !== -1);
    var aiMismatch = !!(edge && edge.ok && edge.maskedIp && aiMasked && aiMasked !== edge.maskedIp);
    var aiUnreachable = !!(edge && edge.ok && !aiMasked);

    // 1. Network Exit & IP Attributes (+ claude.ai / claude.com split-routing check)
    var ipState = 'ok';
    var ipBadge = '正常';
    var ipShort = (locStr || '支持地区') + (aiMasked ? (' · claude.ai 同出口 (' + aiMasked + ')') : ' · 未见明显地区或机房异常');
    var ipWhy = '当前出口地区位于 Anthropic 官方支持范围，ASN 归属（' + ((edge && edge.asOrganization) || '-') + '）不属于常见纯云主机/机房段' +
      (aiMasked ? ('，且直连 claude.ai 实测走同一出口（' + aiMasked + (aiTrace.colo ? ' · ' + aiTrace.colo : '') + '）。') : '。');
    var ipNext = '保持出口地区稳定，避免登录过程中频繁切换不同国家节点；新开号前建议点下方 IP 库交叉复核纯净度。';
    if (!edge) {
      ipState = 'unknown';
      ipBadge = '无法判断';
      ipShort = aiMasked
        ? ('本站接口未通，但直连 claude.ai 出口为 ' + aiMasked + (aiTrace.colo ? ' (' + aiTrace.colo + ')' : ''))
        : '连接检测接口失败，未能获取出口地区与 IP 属性';
      ipWhy = '因未能连上 /api/env-check，暂无法识别当前出口地区、ASN 与归属信息' + (aiMasked ? ('（直连 claude.ai 实测边缘节点 ' + (aiTrace.colo || '-') + '）。') : '。');
      ipNext = '检查代理是否开启或网络恢复后点击「重新检测」。';
    } else if (isUnsupported || aiUnsupported) {
      ipState = 'warn';
      ipBadge = '地区不支持';
      var badCode = aiUnsupported ? aiTrace.loc : (edge.country || '-');
      ipShort = (aiUnsupported && !isUnsupported)
        ? ('claude.ai 实测走到非支持地区 (' + badCode + ')')
        : ('当前出口地区 (' + badCode + ') 不在官方支持范围');
      ipWhy = (aiUnsupported && !isUnsupported)
        ? ('访问本站出口在 ' + (edge.country || '-') + '，但直连 claude.ai 实测落在了非支持地区（' + badCode + '），说明你的代理分流规则把 claude.ai 漏进了直连或不支持地区。')
        : ('当前出口地区（' + (edge.country || '未知') + '）不在 Anthropic 官方支持地区列表内，登录或请求极易被直接拦截或触发验证。');
      ipNext = '请将代理软件切换为美国等官方受支持地区节点，并确认 claude.ai / anthropic.com 全量走同一代理出口。';
    } else if (aiMismatch) {
      ipState = 'warn';
      ipBadge = '分流不一致';
      ipShort = '本站出口 (' + edge.maskedIp + ') 与 claude.ai (' + aiMasked + ') 不同';
      ipWhy = '浏览器访问本站的出口为 ' + edge.maskedIp + '（' + (edge.colo || '-') + '），但直连 claude.ai/cdn-cgi/trace 实测出口为 ' + aiMasked + '（' + (aiTrace.colo || '-') + '）。两端走了不同出口 IP，说明分流规则可能未统一。';
      ipNext = '检查代理规则中 claude.ai、claude.com、anthropic.com 是否落在同一策略组，避免切分多节点引发异常跳区。';
    } else if (aiUnreachable) {
      ipState = 'warn';
      ipBadge = 'claude.ai 未通';
      ipShort = (locStr || '-') + ' · 但直连 claude.ai/cdn-cgi/trace 未响应';
      ipWhy = '虽然能连上本站接口（' + edge.maskedIp + '），但浏览器未能直连 claude.ai 官方链路，可能是代理规则未覆盖 claude.ai 或当前节点阻断了该域名。';
      ipNext = '确认代理规则已包含 claude.ai / claude.com，或开启全局 / Tun 模式后点击「重新检测」。';
    } else if (isDc) {
      ipState = 'warn';
      ipBadge = '机房 / 云主机';
      ipShort = (locStr || '-') + ' · 机房/云主机' + (aiMasked ? (' · claude.ai 同出口') : '');
      ipWhy = '当前网络归属偏向数据中心/云主机类组织（' + edge.asOrganization + '）' + (aiMasked ? ('，直连 claude.ai 也走同一节点（' + aiMasked + '）') : '') + '。已有老号日常对话可能正常，但新开号或绑卡付钱时较易触发手机号/KYC 验证。';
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
      ipLinks.push({ text: 'Scamalytics 交叉复核 (' + maskCandidateIp(ipinfo.ip) + ') ↗', url: 'https://scamalytics.com/ip/' + encodeURIComponent(ipinfo.ip), ext: true });
    }
    ipLinks.push({ text: 'IPPure 深度复核 ↗', url: 'https://ippure.com/', ext: true });
    if (ipState === 'warn') {
      ipLinks.push({ text: '查看住宅网络与线路成本对比（含合作说明） →', url: '/ip/', ext: false, solution: true });
    } else {
      ipLinks.push({ text: '了解住宅网络与线路对比 →', url: '/ip/', ext: false, solution: true });
    }

    var ipProbes = [
      {
        label: '本站检测出口',
        tag: edge && edge.ok ? (isUnsupported ? '受限地区' : (isDc ? '机房 ASN' : '已识读')) : '未通',
        state: !edge ? 'idle' : (isUnsupported || isDc ? 'warn' : 'ok'),
        val: edge && edge.ok ? ((locStr || '-') + ' · ' + (edge.maskedIp || '-') + (edge.colo ? ' (' + edge.colo + ')' : '')) : '接口未连通'
      },
      {
        label: 'claude.ai 实测出口',
        tag: aiMasked ? (aiUnsupported ? '受限地区' : (aiMismatch ? '出口不同' : '与主出口一致')) : '未响应',
        state: !aiMasked || aiUnsupported || aiMismatch ? 'warn' : 'ok',
        val: aiMasked ? (aiMasked + (aiTrace.colo ? ' (' + aiTrace.colo + ')' : '') + (aiTrace.loc ? ' [' + aiTrace.loc + ']' : '')) : '未能直连 claude.ai/cdn-cgi/trace'
      },
      {
        label: 'claude.com 实测出口',
        tag: comMasked ? ((edge && edge.maskedIp && comMasked !== edge.maskedIp) ? '出口不同' : '连通正常') : '未响应',
        state: !comMasked || (edge && edge.maskedIp && comMasked !== edge.maskedIp) ? 'warn' : 'ok',
        val: comMasked ? (comMasked + (comTrace.colo ? ' (' + comTrace.colo + ')' : '') + (comTrace.loc ? ' [' + comTrace.loc + ']' : '')) : '未能直连 claude.com/cdn-cgi/trace'
      }
    ];

    var ipRow = {
      key: 'ip_exit',
      title: '网络出口与 IP 属性',
      shortMid: ipShort,
      state: ipState,
      badge: ipBadge,
      what: '核对出口地区、ASN 归属，并直测 claude.ai / claude.com 官方节点，排查“测速走美国、访问 Claude 走别处”的分流串线问题。',
      why: ipWhy,
      next: ipNext,
      boundary: '网页仅能基于公开 ASN 库与 Cloudflare trace 做初筛，无法查出同一出口 IP 被多少人同时共享，也不等于官方内部风控分值。',
      probes: ipProbes,
      tech: edge && edge.ok
        ? ('归属=' + (locStr || '-') + ' · ' + edge.asn + ' (' + edge.asOrganization + ') · 掩码IP=' + (edge.maskedIp || '-') + ' · claude.ai=' + (aiMasked || 'unreachable') + (aiTrace && aiTrace.colo ? '(' + aiTrace.colo + ')' : ''))
        : ('api/env-check unavailable · claude.ai=' + (aiMasked || 'unreachable')),
      links: ipLinks
    };

    // 2. Anti-Leak (IPv6 / WebRTC / DNS)
    var hasIpv6Edge = !!(edge && edge.isIpv6);
    var maskedRtcIps = rtc.ips.map(maskCandidateIp);
    var rtcHasV6 = rtc.ips.some(function (ip) { return ip.indexOf(':') !== -1; });
    var hasPublicRtc = rtc.ips.length > 0;
    var dnsCn = (dns && dns.cnResolvers) || [];
    var dnsForeign = (dns && dns.foreignResolvers) || [];
    var hasDnsLeak = dnsCn.length > 0;
    var dnsCnText = dnsCn.map(function (d) { return (d.isp || 'CN DNS') + ' (' + d.maskedIp + ')'; }).slice(0, 3).join('、');
    var dnsForeignText = dnsForeign.map(function (d) { return (d.countryCode || '-') + (d.isp ? ' · ' + d.isp : ''); }).slice(0, 2).join('、');

    var leakState = 'ok';
    var leakBadge = '无明显泄漏';
    var leakShort = dnsForeign.length
      ? ('未见 IPv6 绕过、WebRTC 暴露与国内 DNS 泄露 (' + dnsForeignText + ')')
      : '未检出 IPv6 绕过与 WebRTC 公网地址暴露';
    var leakWhy = '当前连接走 IPv4 出口，浏览器 WebRTC 未暴露多余公网或 IPv6 地址' +
      (dnsForeign.length ? ('，且实测 DNS 解析节点位于境外（' + dnsForeignText + '）。') : '，DNS 探测接口本次未返回解析记录（可能受代理/拦截影响）。');
    var leakNext = '继续保持代理软件 Tun 模式与 DNS 接管开启，勿轻易打开系统原生 IPv6 通道。';
    if (!edge && !hasDnsLeak && !rtcHasV6) {
      leakState = 'unknown';
      leakBadge = '无法判断';
      leakShort = '未能连接检测接口，无法完整比对出口与泄漏';
      leakWhy = '因检测接口未连通，仅凭浏览器的本地候选探测无法对比是否发生真实分流泄漏。';
      leakNext = '恢复连接后重新检测；若用代理软件，建议先检查 Tun 模式并关闭系统 IPv6。';
    } else if (hasDnsLeak && (rtcHasV6 || hasIpv6Edge || hasPublicRtc)) {
      leakState = 'warn';
      leakBadge = '多项泄漏风险';
      leakShort = '同时检出国内 DNS 泄露与 IPv6/WebRTC 暴露风险';
      leakWhy = '浏览器 DNS 请求经由国内解析节点（' + dnsCnText + '），同时 ' + (rtcHasV6 ? ('WebRTC 探测到 IPv6 候选地址（' + maskedRtcIps.join(', ') + '）') : ('WebRTC/链路暴露候选地址（' + (maskedRtcIps.join(', ') || 'IPv6') + '）')) + '。';
      leakNext = '建议开启代理软件 Tun 全局接管与 Fake-IP / DoH DNS 劫持，并在系统网卡关闭 IPv6 后重测。';
    } else if (hasDnsLeak) {
      leakState = 'warn';
      leakBadge = 'DNS 漏回国内';
      leakShort = 'DNS 解析检出国内节点 (' + dnsCnText + ')';
      leakWhy = '随机域名探测显示你的 DNS 查询经过了国内运营商/公共 DNS（' + dnsCnText + '）。即使网页流量走了代理，本地 DNS 直连解析仍可能暴露地区或引发分流错乱。';
      leakNext = '建议在代理软件（Clash/Mihomo/Surge）开启 Fake-IP 或「DNS 劫持 / 代理远程解析」，避免直连 114 / 本地宽带 DNS。';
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

    var leakLinks = [{ text: '查看 Tun 模式与关 IPv6 教程 →', url: '/tun-ipv6/', ext: false }];
    if (leakState === 'warn') {
      leakLinks.push({ text: '分流配置没搞定？加入 QQ 交流群 (556896868) 协助 →', openWechat: true, solution: true });
    }

    var leakProbes = [
      {
        label: 'IPv6 出口通道',
        tag: (hasIpv6Edge || rtcHasV6) ? '检出 IPv6' : '未走 IPv6',
        state: (hasIpv6Edge || rtcHasV6) ? 'warn' : 'ok',
        val: (hasIpv6Edge || rtcHasV6) ? '存在 IPv6 连入或候选，注意旁路分流' : '当前仅走 IPv4 链路'
      },
      {
        label: 'WebRTC STUN',
        tag: hasPublicRtc ? '检出候选 IP' : (rtc.status === 'blocked' ? '已屏蔽' : '无多余暴露'),
        state: hasPublicRtc ? 'warn' : 'ok',
        val: hasPublicRtc ? ('公网候选：' + maskedRtcIps.join(', ')) : '未见公网 IP 泄露（已忽略 Fake-IP/局域网段）'
      },
      {
        label: 'DNS 区域解析',
        tag: hasDnsLeak ? '国内 DNS 泄露' : (dnsForeign.length ? '境外解析' : '未测到'),
        state: hasDnsLeak ? 'warn' : (dnsForeign.length ? 'ok' : 'idle'),
        val: hasDnsLeak ? dnsCnText : (dnsForeign.length ? dnsForeignText : '探测超时或受网络拦截')
      }
    ];

    var leakRow = {
      key: 'leak',
      title: '防泄漏 (IPv6 / WebRTC / DNS)',
      shortMid: leakShort,
      state: leakState,
      badge: leakBadge,
      what: '排查连接是否经由 IPv6 旁路直连、浏览器 WebRTC STUN 是否暴露公网候选 IP，以及 DNS 是否漏回国内运营商解析。',
      why: leakWhy,
      next: leakNext,
      boundary: '已自动忽略 198.18.x.x 等 Fake-IP 保留段避免误报；若启用了防 WebRTC 扩展或拦截外部探测域名，对应项会显示已屏蔽或未测到。',
      probes: leakProbes,
      tech: 'edgeIPv6=' + hasIpv6Edge + ' · WebRTC=' + (hasPublicRtc ? maskedRtcIps.join(',') : rtc.status) + ' · DNS=' + (hasDnsLeak ? ('CN:' + dnsCn.length) : (dnsForeign.length ? ('Foreign:' + dnsForeign.length) : (dns ? dns.status : 'none'))),
      links: leakLinks
    };

    // 3. Browser & Chinese Environment Signals (Factual exposure inventory, ZERO fake ban score)
    var sysTz = profile.sysTz;
    var edgeTz = (edge && edge.timezone) || '';
    var tzMismatch = !!(edgeTz && sysTz && edgeTz !== sysTz);
    var tzText = '出口 ' + (edgeTz || '未知') + ' / 本机 ' + (sysTz || '未知');
    var langText = profile.langs.join(', ') || '未知';
    var fontText = profile.cnFonts.length
      ? ('检出 ' + profile.cnFonts.length + ' 款：' + profile.cnFonts.slice(0, 4).join(', ') + (profile.cnFonts.length > 4 ? ' 等' : ''))
      : '未检出常见简繁中文字体';

    var brState = 'ok';
    var brBadge = (edgeTz ? '时区对齐' : '未见异常') + ' · ' + profile.cnHits + '/4 中文特征';
    var brShort = '时区与原生特征正常 · 命中 ' + profile.cnHits + '/4 项中文环境特征';
    var brWhy = '未检出自动化测试标识或虚拟软件渲染器特征，本机系统时区（' + (sysTz || '未知') + '）' + (edgeTz ? '与出口时区一致' : '暂未比对出口') + '；网页客观读取到 ' + profile.cnHits + ' 项中文环境特征（如语言、区域或中文字体）。';
    var brNext = '老号日常使用无需为中文字体或中文浏览器换系统；若准备注册全新高敏账号或刚被风控重开，建议新建独立英文 Chrome Profile 保持语言与时区对齐。';
    if (profile.flags.suspicious) {
      brState = 'warn';
      brBadge = '存在指纹异常';
      brShort = '检测到自动化控制标识或虚拟渲染特征';
      brWhy = '浏览器暴露了 webdriver 自动化标识或虚拟图形渲染器特征（' + (profile.flags.renderer || 'software') + '），风控系统对此类环境较敏感。';
      brNext = '避免在指纹浏览器或自动化窗口中操作主力账号，建议改用干净日常原版浏览器登录。';
    } else if (tzMismatch) {
      brState = 'warn';
      brBadge = '时区不匹配 · ' + profile.cnHits + '/4 中文特征';
      brShort = '本机时区 (' + sysTz + ') 与出口 (' + edgeTz + ') 不一致 · 命中 ' + profile.cnHits + ' 项中文特征';
      brWhy = 'Claude Code / 网页端均可通过 Intl.DateTimeFormat 直接读到你的系统时区（' + sysTz + '，' + profile.offsetStr + '），当前与出口所在地（' + edgeTz + '）不一致；同时浏览器共暴露 ' + profile.cnHits + '/4 项中文特征（语言/区域/字体）。已稳定老号通常不敏感，但新开号或绑卡风控期较易触发验证。';
      brNext = '日常排障无需反复改宿主系统时间；若是新开号或频繁弹 KYC，建议在独立浏览器 Profile 或隔离环境中将语言调为 en-US、时区对齐出口地区。';
    } else if (!edgeTz && sysTz) {
      brShort = '原生设备正常 · ' + sysTz + ' (' + profile.offsetStr + ') · ' + profile.cnHits + '/4 中文特征';
      brWhy = '未检出自动化标识或虚拟渲染特征；因未拿到出口时区，暂未对比时区差异。客观读取到 ' + profile.cnHits + '/4 项中文特征（时区/语言/Intl区域/中文字体）。';
    }

    var brProbes = [
      {
        label: '系统时区 (Claude 同款读取)',
        tag: tzMismatch ? '与出口不一致' : (profile.tzCn ? '国内/东八区' : '已对齐'),
        state: tzMismatch || profile.tzCn ? 'warn' : 'ok',
        val: (sysTz || '未知') + ' (' + profile.offsetStr + ')' + (edgeTz ? (' · 出口 ' + edgeTz) : '')
      },
      {
        label: '浏览器语言',
        tag: profile.langCn ? '含中文语言' : '非中文',
        state: profile.langCn ? 'warn' : 'ok',
        val: langText
      },
      {
        label: 'Intl 区域格式',
        tag: profile.localeCn ? '中文区域' : '非中文区域',
        state: profile.localeCn ? 'warn' : 'ok',
        val: profile.intlLocale || '未知'
      },
      {
        label: '本地中文字体 (Canvas)',
        tag: profile.fontCn ? ('命中 ' + profile.cnFonts.length + ' 款') : '未命中',
        state: profile.fontCn ? 'warn' : 'ok',
        val: fontText
      },
      {
        label: '设备与自动化特征',
        tag: profile.flags.suspicious ? '发现异常' : '原生设备',
        state: profile.flags.suspicious ? 'warn' : 'ok',
        val: profile.flags.suspicious
          ? ('webdriver=' + profile.flags.webdriver + ' · ' + (profile.flags.renderer || 'software'))
          : ('未见 webdriver / 虚拟渲染' + (profile.flags.renderer ? (' · ' + (profile.flags.renderer.length > 38 ? profile.flags.renderer.slice(0, 38) + '…' : profile.flags.renderer)) : ''))
      }
    ];

    var brLinks = [];
    if (profile.flags.suspicious) brLinks.push({ text: '指纹浏览器风险拆解 →', url: '/faq-fingerprint/', ext: false });
    if (tzMismatch || profile.cnHits >= 2) brLinks.push({ text: '新手 7 步防封与 Profile 隔离清单 →', url: '/beginner/', ext: false });
    if (brState === 'ok') {
      brLinks.push({ text: '了解 Pro / Max 与官方订阅方案对比 →', url: '/start/', ext: false, solution: true });
    }

    var browserRow = {
      key: 'browser',
      title: '浏览器与中文环境特征',
      shortMid: brShort,
      state: brState,
      badge: brBadge,
      what: '实测系统时区（与 Claude Code 读取口径一致）、浏览器语言、Intl 区域、Canvas 中文字体与自动化特征，不做虚构恐吓评分。',
      why: brWhy,
      next: brNext,
      boundary: '中文字体或中文浏览器不等于“必封号”，仅作为新开号与清场时的环境排查参考；不读取扩展列表或本地 Cookie。',
      probes: brProbes,
      tech: 'cnSignals=' + profile.cnHits + '/4 · tz(' + tzText + ') · lang=' + (profile.langs[0] || '-') + ' · locale=' + (profile.intlLocale || '-') + ' · cnFonts=' + profile.cnFonts.length + ' · webdriver=' + profile.flags.webdriver,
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
        { text: '人工排障 / QQ 交流群 556896868 →', openWechat: true, solution: true }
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
        { text: 'Apple 内购退款教程 →', url: '/apple-refund/', ext: false },
        { text: '没外币卡/懒得自己开？86ai.net 成品与直充方案 ↗', url: 'https://86ai.net/?utm_source=claudesos&utm_medium=diag_result&utm_content=account', ext: true, solution: true }
      ]
    };

    return [ipRow, leakRow, browserRow, connRow, localRow, accountRow];
  }

  function renderResultView(rows, hardError, exposure) {
    var warnRows = rows.filter(function (r) { return r.state === 'warn'; });

    if (rescanBtn) rescanBtn.hidden = false;
    if (reportBar) reportBar.hidden = false;
    if (exposure) renderExposureCard(exposure);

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
        var probesHtml = (r.probes && r.probes.length)
          ? ('<div class="detail-probes">' + r.probes.map(function (p) {
              var pState = p.state === 'warn' ? 'is-warn' : (p.state === 'ok' ? 'is-ok' : '');
              return (
                '<div class="probe-item' + (p.state === 'warn' ? ' is-warn' : '') + '">' +
                  '<div class="probe-head">' +
                    '<span class="probe-label">' + escapeHtml(p.label) + '</span>' +
                    '<span class="probe-tag ' + pState + '">' + escapeHtml(p.tag) + '</span>' +
                  '</div>' +
                  '<div class="probe-val">' + escapeHtml(p.val) + '</div>' +
                '</div>'
              );
            }).join('') + '</div>')
          : '';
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
              probesHtml +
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

  function openBrowserSignalsRow() {
    var brRow = resultRowsEl && resultRowsEl.querySelector('.check-row[data-row="browser"]');
    if (brRow) {
      brRow.open = true;
      brRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
  if (expDetailBtn) expDetailBtn.addEventListener('click', openBrowserSignalsRow);
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-open-browser-row]')) openBrowserSignalsRow();
  });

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

  function buildReportText(kind, rows, symptomRaw, exposure) {
    var symptom = sanitizeUserSymptom(symptomRaw) || '（请补充现象：例如网页可用但 Claude Code 报 403）';
    var okN = rows.filter(function (x) { return x.state === 'ok'; }).length;
    var warnN = rows.filter(function (x) { return x.state === 'warn'; }).length;
    var unkN = rows.filter(function (x) { return x.state === 'unknown'; }).length;
    var expText = exposure ? (exposure.score + '/100（' + exposure.levelLabel + '）') : '';

    if (kind === 'ai') {
      var lines = [
        '请根据以下 ClaudeSOS 在线检测结果，帮我排查 Claude / Claude Code 问题：',
        '',
        '【检测汇总】',
        '- 检测方式：浏览器在线检测（未执行本机终端命令）',
        '- 检查结果：' + okN + ' 项正常 / ' + warnN + ' 项需确认 / ' + unkN + ' 项无法在网页判断' + (expText ? (' | 环境暴露指数：' + expText) : ''),
        '',
        '【分项事实（敏感信息已过滤）】'
      ];
      rows.forEach(function (r) {
        var extra = (r.probes && r.probes.length)
          ? (' [' + r.probes.map(function (p) { return p.label + '=' + p.tag; }).join('；') + ']')
          : '';
        lines.push('- ' + stateSymbol(r.state) + ' ' + r.title + '（' + r.badge + '）：' + r.why + extra);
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
      '- 结果：' + okN + ' 正常 / ' + warnN + ' 需确认 / ' + unkN + ' 网页端未知' + (expText ? (' | 环境暴露指数：' + expText) : ''),
      '- IP 出口：' + rows[0].badge + ' | 防泄漏(IPv6/WebRTC/DNS)：' + rows[1].badge + ' | 浏览器特征：' + rows[2].badge + ' | 官方与连通：' + rows[3].badge,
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
        '- [正常] 网络出口与 IP 属性（正常）：US · Los Angeles 出口在支持范围，直连 claude.ai 实测走同一出口。',
        '- [正常] 防泄漏 (IPv6 / WebRTC / DNS)（无明显泄漏）：未检出 IPv6 绕过、WebRTC 公网暴露与国内 DNS 解析泄露。',
        '- [需确认] 浏览器与中文环境特征（时区不匹配 · 4/4 中文特征）：系统时区 Asia/Shanghai 与美国出口不一致，新开号建议换英文独立 Profile。',
        '- [正常] 官方状态与连通性（218ms）：Anthropic 官方运行正常，节点延迟 218ms。',
        '- [未知] Claude Code 本机防冲突（需本机检测）：网页无法读取本机终端变量与 settings.json。',
        '- [未知] 账号风控与边界说明（无法判断）：需登录 claude.ai 或在终端 /status 亲自核对。'
      ].join('\n');
      return;
    }
    var rows = latestCheckData ? latestCheckData.rows : [];
    var exposure = latestCheckData ? latestCheckData.exposure : null;
    reportPreviewPre.textContent = buildReportText(currentDialogMode, rows, reportSymptomInput ? reportSymptomInput.value : '', exposure);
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
    var qqGroupId = '556896868';
    var wxId = String.fromCharCode(55, 50, 54, 50, 55);
    var tgContactUrl = 'https://t.me/duoduo1684';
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
              '<h3 class="dlg-title" id="wx-title">ClaudeSOS QQ 交流群</h3>' +
              '<button class="dlg-close" type="button" data-dialog-close aria-label="关闭弹窗">×</button>' +
            '</div>' +
            '<div class="dlg-body">' +
              '<p class="wx-modal-sub">QQ 交流群：' + qqGroupId + ' · 环境排查与使用互助</p>' +
              '<div class="wx-qr-wrap">' +
                '<img src="/assets/qq-group-qr.jpg?v=1.0" alt="ClaudeSOS QQ 交流群二维码（群号 556896868）" loading="lazy" />' +
              '</div>' +
              '<div class="wx-code-row">' +
                '<input class="wx-id-input" id="qq-group-field" type="text" readonly value="' + qqGroupId + '" aria-label="ClaudeSOS QQ 交流群号" />' +
                '<button class="btn btn-primary btn-sm" type="button" id="qq-copy-btn">复制 QQ 群号</button>' +
              '</div>' +
              '<p class="wx-modal-desc">微信/QQ 扫码或搜索群号 <strong>' + qqGroupId + '</strong> 加入；也可先看 <a href="/start/" style="color:var(--brand-btn);text-decoration:underline;">订阅方案 →</a> 或前往 <a href="https://86ai.net/?utm_source=claudesos&utm_medium=wx_modal&utm_content=home" target="_blank" rel="noopener noreferrer" style="color:var(--brand-btn);text-decoration:underline;">86ai.net 发卡网 ↗</a></p>' +
              '<details class="wx-alt-details">' +
                '<summary>一对一人工协助：维护者微信 ' + wxId + '</summary>' +
                '<div class="wx-qr-wrap" style="margin-top:8px;">' +
                  '<img src="/assets/wechat-qr.jpg?v=1.0" alt="添加维护者微信二维码" loading="lazy" />' +
                '</div>' +
                '<div class="wx-code-row" style="margin-top:8px;">' +
                  '<input class="wx-id-input" id="wx-id-field" type="text" readonly value="' + wxId + '" aria-label="维护者微信号" />' +
                  '<button class="btn btn-outline btn-sm" type="button" id="wx-copy-btn">复制微信号</button>' +
                '</div>' +
              '</details>' +
              '<p class="wx-safety">请勿向任何人发送账号密码、验证码或 API Key。</p>' +
            '</div>' +
            '<div class="dlg-foot">' +
              '<button class="btn btn-outline btn-sm" type="button" data-dialog-close>关闭</button>' +
              '<a class="btn btn-outline btn-sm" href="' + tgContactUrl + '" target="_blank" rel="noopener noreferrer" data-track="telegram_click">TG @duoduo1684 ↗</a>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(d);

      d.addEventListener('click', function (ev) {
        if (ev.target.closest('#qq-group-field')) {
          var qField = d.querySelector('#qq-group-field');
          if (qField && qField.select) qField.select();
        }
        if (ev.target.closest('#qq-copy-btn')) {
          trackEvent('qq_copy');
          copyText(qqGroupId, '已复制 QQ 群号 ' + qqGroupId + '（若内置浏览器受限可点击上方数字长按复制）');
        }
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

    var bannerCopyBtn = document.getElementById('banner-qq-copy-btn');
    if (bannerCopyBtn) {
      bannerCopyBtn.addEventListener('click', function () {
        trackEvent('qq_copy');
        copyText(qqGroupId, '已复制 QQ 群号 ' + qqGroupId);
      });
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
