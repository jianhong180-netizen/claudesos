(function () {
  'use strict';

  var DATA = window.CLAUDESOS_DATA || { articles: {}, diagIssues: {} };

  /* --------------------------------------------------------------------------
     Toast & Clipboard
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
    }, 2200);
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast(okMsg); },
        function () { fallbackCopy(text, okMsg); }
      );
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(okMsg);
    } catch (e) {
      showToast('复制失败，请手动复制');
    }
    document.body.removeChild(ta);
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* --------------------------------------------------------------------------
     Console Tabs (30s Diagnostic / 4-Step SOS / Live Radar)
  -------------------------------------------------------------------------- */
  var tabBtns = document.querySelectorAll('[data-ctab]');
  var panels = {
    diag: document.getElementById('panel-diag'),
    sos: document.getElementById('panel-sos'),
    radar: document.getElementById('panel-radar')
  };

  function switchConsoleTab(name) {
    tabBtns.forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-ctab') === name);
    });
    Object.keys(panels).forEach(function (k) {
      if (panels[k]) panels[k].classList.toggle('is-active', k === name);
    });
  }

  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchConsoleTab(btn.getAttribute('data-ctab'));
    });
  });

  document.querySelectorAll('[data-jump-tab]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchConsoleTab(btn.getAttribute('data-jump-tab'));
      var frame = document.querySelector('.console-frame');
      if (frame) frame.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  /* --------------------------------------------------------------------------
     Bento Mouse-Tracking Spotlight Glow
  -------------------------------------------------------------------------- */
  document.querySelectorAll('.bento-card').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* --------------------------------------------------------------------------
     Knowledge Base Category Filter & Expand Toggle
  -------------------------------------------------------------------------- */
  var kbFilters = document.getElementById('kb-filters');
  var kbItems = document.querySelectorAll('#kb-grid .kb-item');
  var kbMoreWrap = document.getElementById('kb-more-wrap');
  var kbExpandBtn = document.getElementById('kb-expand-btn');
  var kbExpanded = false;

  if (kbExpandBtn) {
    kbExpandBtn.addEventListener('click', function () {
      kbExpanded = true;
      kbItems.forEach(function (item) {
        item.classList.remove('is-collapsed');
      });
      if (kbMoreWrap) kbMoreWrap.hidden = true;
    });
  }

  if (kbFilters) {
    kbFilters.addEventListener('click', function (e) {
      var pill = e.target.closest('[data-cat]');
      if (!pill) return;
      var cat = pill.getAttribute('data-cat');
      kbFilters.querySelectorAll('[data-cat]').forEach(function (p) {
        p.classList.toggle('is-active', p === pill);
      });
      kbItems.forEach(function (item, idx) {
        if (cat !== 'all' || kbExpanded) {
          item.classList.remove('is-collapsed');
        } else if (idx >= 6) {
          item.classList.add('is-collapsed');
        }
        var show = cat === 'all' || item.getAttribute('data-cat') === cat;
        item.classList.toggle('is-hidden', !show);
      });
      if (kbMoreWrap) {
        kbMoreWrap.hidden = (cat !== 'all') || kbExpanded;
      }
    });
  }

  /* --------------------------------------------------------------------------
     Quick-View Modal (.qa)
  -------------------------------------------------------------------------- */
  var qaDialog = document.getElementById('qa-dialog');
  var qaCat = document.getElementById('qa-cat');
  var qaBody = document.getElementById('qa-body');
  var qaCta = document.getElementById('qa-cta');

  function openQA(key) {
    var item = DATA.articles[key];
    if (!item || !qaDialog) return;

    qaCat.textContent = item.cat || 'GUIDE';
    var html = '<h3 id="qa-title">' + escapeHtml(item.title) + '</h3>';
    if (item.lead) html += '<p class="qa-lead">' + escapeHtml(item.lead) + '</p>';
    if (item.paragraphs) {
      item.paragraphs.forEach(function (p) {
        html += '<p>' + escapeHtml(p) + '</p>';
      });
    }
    if (item.sections && item.sections.length) {
      item.sections.forEach(function (sec) {
        html += '<h4 style="margin:18px 0 8px;font-size:15px;font-weight:700;color:var(--ink);">' + escapeHtml(sec.h) + '</h4>';
        (sec.body || []).forEach(function (p) {
          html += '<p style="margin:0 0 10px;">' + escapeHtml(p) + '</p>';
        });
      });
    }
    if (item.points && item.points.length) {
      html += '<ul class="qa-points">' + item.points.map(function (pt) {
        return '<li>' + escapeHtml(pt) + '</li>';
      }).join('') + '</ul>';
    }
    if (item.code) {
      html += '<pre class="qa-code">' + escapeHtml(item.code) + '</pre>';
    }
    qaBody.innerHTML = html;
    qaBody.scrollTop = 0;
    if (qaCta) {
      if (item.url && item.url !== '#console') {
        qaCta.setAttribute('href', item.url);
        qaCta.removeAttribute('data-dialog-close');
        qaCta.textContent = item.ctaText || '阅读全文 →';
      } else {
        qaCta.setAttribute('href', '#console');
        qaCta.setAttribute('data-dialog-close', '');
        qaCta.textContent = '去测封号风险 →';
      }
    }
    if (!qaDialog.open) qaDialog.showModal();
  }

  document.addEventListener('click', function (e) {
    var qaTrigger = e.target.closest('[data-qa]');
    if (qaTrigger) {
      e.preventDefault();
      openQA(qaTrigger.getAttribute('data-qa'));
      return;
    }

    var closeBtn = e.target.closest('[data-dialog-close]');
    if (closeBtn) {
      var dlg = closeBtn.closest('dialog');
      if (dlg) dlg.close();
      return;
    }

    if (e.target.hasAttribute('data-backdrop-close')) {
      var parentDlg = e.target.closest('dialog');
      if (parentDlg) parentDlg.close();
    }
  });

  /* --------------------------------------------------------------------------
     Global Search Modal (`/` shortcut)
  -------------------------------------------------------------------------- */
  var searchDialog = document.getElementById('search-dialog');
  var searchInput = document.getElementById('search-input');
  var searchResults = document.getElementById('search-results');
  var searchLabel = document.getElementById('search-label');

  var searchIndex = Object.keys(DATA.articles).map(function (key) {
    var a = DATA.articles[key];
    var hay = [a.title, a.cat, a.lead || '', (a.paragraphs || []).join(' '), (a.points || []).join(' ')].join(' ').toLowerCase();
    return { key: key, title: a.title, sub: a.lead || (a.paragraphs && a.paragraphs[0]) || '', cat: a.cat, hay: hay };
  });

  function renderSearch(q) {
    var query = (q || '').trim().toLowerCase();
    var matches = query
      ? searchIndex.filter(function (it) { return it.hay.indexOf(query) !== -1; })
      : searchIndex.slice(0, 7);

    searchLabel.textContent = query ? ('找到 ' + matches.length + ' 条相关内容：') : '快速检索推荐：';
    if (!matches.length) {
      searchResults.innerHTML = '<p style="color:var(--muted);font-size:13.5px;padding:12px 4px;margin:0;">未找到匹配内容，试试搜索 KYC、家宽、礼品卡、申诉或退款。</p>';
      return;
    }

    searchResults.innerHTML = matches.slice(0, 10).map(function (it) {
      return (
        '<button class="search-res-item" type="button" data-search-pick="' + it.key + '">' +
          '<div>' +
            '<div class="search-res-title">' + escapeHtml(it.title) + '</div>' +
            '<div class="search-res-sub">' + escapeHtml(it.sub) + '</div>' +
          '</div>' +
          '<span class="search-res-cat">' + escapeHtml(it.cat) + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function openSearch(prefill) {
    if (!searchDialog) return;
    if (!searchDialog.open) searchDialog.showModal();
    searchInput.value = prefill || '';
    renderSearch(searchInput.value);
    setTimeout(function () { searchInput.focus(); }, 20);
  }

  document.querySelectorAll('[data-search-open]').forEach(function (btn) {
    btn.addEventListener('click', function () { openSearch(''); });
  });

  if (searchInput) {
    searchInput.addEventListener('input', function () { renderSearch(searchInput.value); });
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        searchDialog.close();
      }
    });
  }

  if (searchResults) {
    searchResults.addEventListener('click', function (e) {
      var pick = e.target.closest('[data-search-pick]');
      if (!pick) return;
      var key = pick.getAttribute('data-search-pick');
      searchDialog.close();
      openQA(key);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && !searchDialog.open) {
        e.preventDefault();
        openSearch('');
      }
    }
  });

  /* --------------------------------------------------------------------------
     Interactive 30s Risk Diagnostic Calculator
  -------------------------------------------------------------------------- */
  var diagForm = document.getElementById('diag-form');
  var scoreEl = document.getElementById('diag-score');
  var levelEl = document.getElementById('diag-level');
  var barEl = document.getElementById('diag-bar');
  var summaryEl = document.getElementById('diag-summary');
  var issuesEl = document.getElementById('diag-issues');
  var copyDiagBtn = document.getElementById('diag-copy');
  var diagHelperBox = document.getElementById('diag-helper-box');
  var diagHelperTitle = document.getElementById('diag-helper-title');
  var diagHelperDesc = document.getElementById('diag-helper-desc');

  var currentScore = 85;
  var currentLevelText = '高危封号区';

  function updateDiagnostic() {
    if (!diagForm) return;
    var total = 0;
    var issues = [];

    diagForm.querySelectorAll('.diag-q').forEach(function (qEl) {
      var qKey = qEl.getAttribute('data-q');
      var sel = qEl.querySelector('.diag-opt.is-selected');
      if (!sel) return;
      total += parseInt(sel.getAttribute('data-score') || '0', 10);
      var val = sel.getAttribute('data-val');
      var issueCfg = DATA.diagIssues[qKey] && DATA.diagIssues[qKey][val];
      if (issueCfg) issues.push(issueCfg);
    });

    total = Math.min(100, Math.max(0, total));
    currentScore = total;
    scoreEl.textContent = String(total);
    barEl.style.width = total + '%';

    levelEl.className = 'diag-level';
    if (total >= 55) {
      currentLevelText = '高危封号区';
      levelEl.classList.add('level-high');
      barEl.style.background = 'var(--sos)';
      summaryEl.textContent = '当前组合存在多项高权重风控信号，极易触发 KYC 或直接停号，建议先按下方短板整改。';
    } else if (total >= 25) {
      currentLevelText = '中风险区';
      levelEl.classList.add('level-mid');
      barEl.style.background = 'var(--warn)';
      summaryEl.textContent = '基础环境有一定防护，但仍存在明显短板；补齐下面几项后稳定性会显著提升。';
    } else {
      currentLevelText = '较稳健';
      levelEl.classList.add('level-low');
      barEl.style.background = 'var(--ok)';
      summaryEl.textContent = '当前环境已覆盖核心防封要点，保持固定出口与单机单号即可长期稳用。';
    }
    levelEl.textContent = currentLevelText;

    if (!issues.length) {
      issuesEl.innerHTML = '<div class="diag-issue"><strong>未发现明显短板：</strong>你当前的配置已经达到生产推荐标准，保持现状即可。</div>';
    } else {
      issuesEl.innerHTML = issues.map(function (it) {
        return (
          '<div class="diag-issue">' +
            '<strong>' + escapeHtml(it.strong) + '</strong>' +
            escapeHtml(it.text) +
            '<a href="#knowledge" data-qa="' + it.qa + '">' + escapeHtml(it.linkText) + '</a>' +
          '</div>'
        );
      }).join('');
    }

    if (diagHelperBox) {
      if (total < 25) {
        diagHelperBox.hidden = true;
      } else {
        diagHelperBox.hidden = false;
        if (diagHelperTitle && diagHelperDesc) {
          if (total >= 55) {
            diagHelperTitle.textContent = '不想自己配家宽，或暂时没有美区 PayPal / 礼品卡？';
            diagHelperDesc.textContent = '可直接查看 86ai.net 现成官方直充与成品方案，免除外区支付与开号试错门槛。';
          } else {
            diagHelperTitle.textContent = '环境还有加固空间；懒得折腾外区支付？';
            diagHelperDesc.textContent = '如果暂时没有美区 PayPal / 礼品卡，也可直接查看 86ai.net 现成官方直充方案。';
          }
        }
      }
    }
  }

  if (diagForm) {
    diagForm.addEventListener('click', function (e) {
      var opt = e.target.closest('.diag-opt');
      if (!opt) return;
      var group = opt.closest('.diag-q');
      group.querySelectorAll('.diag-opt').forEach(function (b) { b.classList.remove('is-selected'); });
      opt.classList.add('is-selected');
      updateDiagnostic();
    });
    updateDiagnostic();
  }

  if (copyDiagBtn) {
    copyDiagBtn.addEventListener('click', function () {
      var msg = '我在 ClaudeSOS（https://claudesos.com）测了一下 Claude 防封环境，参考风控指数：' + currentScore + '（' + currentLevelText + '）。';
      copyText(msg, '诊断结果已复制到剪贴板');
    });
  }

  var copySiteBtn = document.getElementById('copy-site-btn');
  if (copySiteBtn) {
    copySiteBtn.addEventListener('click', function () {
      copyText('https://claudesos.com', '已复制 https://claudesos.com');
    });
  }

  /* --------------------------------------------------------------------------
     3-Second Browser Edge ASN + WebRTC STUN + Timezone Auto Scanner
  -------------------------------------------------------------------------- */
  var envScanBtn = document.getElementById('env-scan-btn');
  var envCopyBtn = document.getElementById('env-scan-copy');
  var envGrid = document.getElementById('env-scan-results');
  var envVerifyBar = document.getElementById('env-verify-bar');
  var envNextBox = document.getElementById('env-next-box');
  var envScamLink = document.getElementById('env-link-scam');
  var lastEnvReport = '';

  function isPrivateOrLocalIp(ip) {
    if (!ip) return true;
    if (ip.indexOf('.local') !== -1) return true;
    if (ip === '127.0.0.1' || ip === '::1') return true;
    if (/^10\./.test(ip) || /^192\.168\./.test(ip) || /^169\.254\./.test(ip)) return true;
    if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return true;
    if (/^(fe80|fc00|fd[0-9a-f]{2}):/i.test(ip)) return true;
    return false;
  }

  function maskCandidateIp(ip) {
    if (!ip) return '';
    if (ip.indexOf(':') !== -1) {
      return ip.split(':').filter(Boolean).slice(0, 2).join(':') + ':*:*';
    }
    var parts = ip.split('.');
    return parts.length === 4 ? (parts[0] + '.' + parts[1] + '.*.*') : ip;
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
          var m = cand.match(/(\d{1,3}(?:\.\d{1,3}){3}|[a-f0-9:]+:[a-f0-9:]+)/i);
          if (m && m[1] && !isPrivateOrLocalIp(m[1])) {
            ips[m[1]] = true;
          }
        };
        pc.createOffer().then(function (offer) {
          return pc.setLocalDescription(offer);
        }).catch(function () { done('blocked'); });
        setTimeout(function () { done('ok'); }, 1800);
      } catch (_) {
        done('blocked');
      }
    });
  }

  function detectWebGlHint() {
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

  function selectDiagOpt(qKey, val) {
    if (!diagForm) return;
    var group = diagForm.querySelector('.diag-q[data-q="' + qKey + '"]');
    if (!group) return;
    var target = group.querySelector('.diag-opt[data-val="' + val + '"]');
    if (!target) return;
    group.querySelectorAll('.diag-opt').forEach(function (b) { b.classList.remove('is-selected'); });
    target.classList.add('is-selected');
  }

  if (envScanBtn && envGrid) {
    envScanBtn.addEventListener('click', function () {
      var origLabel = envScanBtn.textContent;
      envScanBtn.disabled = true;
      envScanBtn.textContent = '正在扫描出口与 WebRTC...';

      Promise.all([
        fetch('/api/env-check', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; }),
        detectWebRtcLeaks(),
        fetch('https://ipinfo.io/json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; })
      ]).then(function (res) {
        var edge = res[0];
        var rtc = res[1];
        var ipinfo = res[2];
        var sysTz = '';
        try { sysTz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
        var fp = detectWebGlHint();

        var asnPill = 'env-pill-warn';
        var asnPillText = '需复核';
        var asnVal = '读取失败（可能本地离线或被拦截）';
        var asnDesc = '请确认当前页面通过 claudesos.com 打开。';
        if (edge && edge.ok) {
          var loc = [edge.country, edge.city].filter(Boolean).join(' · ');
          asnVal = edge.asn + ' · ' + edge.asOrganization + (loc ? ' (' + loc + ')' : '');
          asnDesc = edge.riskHint;
          if (edge.networkType === 'cn_direct' || edge.networkType === 'unsupported_region' || edge.networkType === 'datacenter') {
            asnPill = 'env-pill-bad';
            asnPillText = edge.networkType === 'datacenter' ? '疑似机房' : '非支持地区';
            selectDiagOpt('ip', edge.networkType === 'datacenter' ? 'vps' : 'airport');
          } else if (edge.networkType === 'isp_likely') {
            asnPill = 'env-pill-ok';
            asnPillText = '初筛 ISP';
            selectDiagOpt('ip', 'res');
          } else {
            asnPill = 'env-pill-warn';
            asnPillText = '待复核';
          }
        }

        var hasIpv6Edge = !!(edge && edge.isIpv6);
        var edgeUnsupported = !!(edge && (edge.networkType === 'cn_direct' || edge.networkType === 'unsupported_region'));
        var maskedRtcIps = rtc.ips.map(maskCandidateIp);
        var rtcHasV6 = rtc.ips.some(function (ip) { return ip.indexOf(':') !== -1; });
        var hasPublicRtc = rtc.ips.length > 0;
        var rtcPill = 'env-pill-ok';
        var rtcPillText = '未见泄漏';
        var rtcVal = rtc.status === 'blocked' ? 'WebRTC 已被浏览器/策略阻断' : '未探测到额外公网候选 IP';
        var rtcDesc = '未发现额外公网 IPv4/IPv6 通过 STUN 旁路回传。';

        if (rtcHasV6 || (hasIpv6Edge && edgeUnsupported)) {
          rtcPill = 'env-pill-bad';
          rtcPillText = 'IPv6 风险';
          rtcVal = (rtcHasV6 ? 'WebRTC 暴露 IPv6 候选地址' : '非支持地区 IPv6 直连边缘节点') + (maskedRtcIps.length ? ' (' + maskedRtcIps.join(', ') + ')' : '');
          rtcDesc = '若代理仅管 IPv4，公网 IPv6 极易绕过代理裸连，请立即关闭系统与内核 IPv6。';
          selectDiagOpt('leak', 'none');
        } else if (hasIpv6Edge) {
          rtcPill = 'env-pill-warn';
          rtcPillText = '代理双栈 IPv6';
          rtcVal = '浏览器经 IPv6 连入边缘节点 (' + ((edge && edge.country) || '支持的地区') + ')';
          rtcDesc = '若本机物理网卡已关闭 IPv6 且此 IPv6 属落地节点同区双栈出口，则未绕过代理；如想纯单栈可关节点 IPv6。';
          selectDiagOpt('leak', 'partial');
        } else if (hasPublicRtc) {
          rtcPill = 'env-pill-warn';
          rtcPillText = '探测到公网 IP';
          rtcVal = 'STUN 返回：' + maskedRtcIps.join(', ');
          rtcDesc = '请核对返回段与上方边缘出口 IP（' + ((edge && edge.maskedIp) || '当前出口') + '）是否完全一致。';
        } else if (edge && !edgeUnsupported) {
          selectDiagOpt('leak', 'partial');
        }
        updateDiagnostic();

        var tzMatch = !!(edge && edge.timezone && sysTz && edge.timezone === sysTz);
        var tzPill = (!edge || !edge.timezone) ? 'env-pill-warn' : (tzMatch ? 'env-pill-ok' : 'env-pill-warn');
        var tzPillText = (!edge || !edge.timezone) ? '未知' : (tzMatch ? '一致' : '存在差异');
        var tzVal = '出口 ' + ((edge && edge.timezone) || '-') + ' / 本地 ' + (sysTz || '-');
        var tzDesc = tzMatch
          ? '出口 IP 时区与系统时区一致；注：正常开发者跨时区不是封号主因，仅作参考。'
          : '出口与系统时区不同；正常真实电脑不会仅因时区被封，保持出口干净更重要。';

        var fpPill = fp.suspicious ? 'env-pill-bad' : 'env-pill-ok';
        var fpPillText = fp.suspicious ? '检测到异常线索' : '原生态正常';
        var fpVal = fp.webdriver ? 'navigator.webdriver = true' : (fp.renderer ? fp.renderer.slice(0, 42) : '原生浏览器特征正常');
        var fpDesc = fp.suspicious
          ? '检测到自动化标志或软件/虚拟显卡渲染线索，请使用真机原版 Chrome。'
          : '未发现 webdriver 自动化标志或典型软件虚拟显卡痕迹。';

        envGrid.innerHTML =
          '<div class="env-card">' +
            '<div class="env-card-top"><span>01 边缘出口 ASN</span><span class="env-pill ' + asnPill + '">' + asnPillText + '</span></div>' +
            '<div class="env-card-val">' + escapeHtml(asnVal) + '</div>' +
            '<div class="env-card-desc">' + escapeHtml(asnDesc) + '</div>' +
          '</div>' +
          '<div class="env-card">' +
            '<div class="env-card-top"><span>02 WebRTC &amp; IPv6</span><span class="env-pill ' + rtcPill + '">' + rtcPillText + '</span></div>' +
            '<div class="env-card-val">' + escapeHtml(rtcVal) + '</div>' +
            '<div class="env-card-desc">' + escapeHtml(rtcDesc) + '</div>' +
          '</div>' +
          '<div class="env-card">' +
            '<div class="env-card-top"><span>03 时区与协议</span><span class="env-pill ' + tzPill + '">' + tzPillText + '</span></div>' +
            '<div class="env-card-val">' + escapeHtml(tzVal) + '</div>' +
            '<div class="env-card-desc">' + escapeHtml(tzDesc) + '</div>' +
          '</div>' +
          '<div class="env-card">' +
            '<div class="env-card-top"><span>04 浏览器指纹</span><span class="env-pill ' + fpPill + '">' + fpPillText + '</span></div>' +
            '<div class="env-card-val">' + escapeHtml(fpVal) + '</div>' +
            '<div class="env-card-desc">' + escapeHtml(fpDesc) + '</div>' +
          '</div>';

        envGrid.hidden = false;
        if (envCopyBtn) envCopyBtn.hidden = false;
        if (envVerifyBar) envVerifyBar.hidden = false;
        if (envNextBox) {
          var isV6Leak = !!(rtcHasV6 || (hasIpv6Edge && edgeUnsupported));
          var isBadExit = !!(edge && (edge.networkType === 'datacenter' || edge.networkType === 'cn_direct' || edge.networkType === 'unsupported_region'));
          var nextTitle = '浏览器初筛未见高危泄漏，建议继续完成终检：';
          var nextDesc = '网页端正常不代表终端 Claude Code 不会漏连；开号或续费前请按 7 步清单逐项核对，并跑一次本机 3 秒脚本。';
          var nextLinks =
            '<button class="btn btn-wx btn-sm" type="button" data-wechat-open data-wx-src="env_scan">加微信免费看报告</button>' +
            '<a class="btn btn-aurora btn-sm" href="/beginner/">7 步防封自检清单 →</a>' +
            '<a class="btn btn-glass btn-sm" href="/mcp/">本机 3 秒脚本排查 →</a>' +
            '<a class="btn btn-glass btn-sm" href="https://86ai.net/?utm_source=claudesos&amp;utm_medium=env_scan" target="_blank" rel="noopener">看 86ai.net 现成方案 ↗</a>';

          if (isV6Leak) {
            nextTitle = '检测到 IPv6 旁路裸连风险，暂勿直接登录主力号：';
            nextDesc = '请先按教程彻底关闭系统与代理内核 IPv6，并开启全局 Tun 模式；也可以把截图发站长微信，帮你定位是哪一步漏了。';
            nextLinks =
              '<button class="btn btn-wx btn-sm" type="button" data-wechat-open data-wx-src="env_scan_v6">截图发微信免费排查</button>' +
              '<a class="btn btn-aurora btn-sm" href="/tun-ipv6/">30 秒关 IPv6 与开 Tun 教程 →</a>' +
              '<a class="btn btn-glass btn-sm" href="/mcp/">查本机 Tun 与环境变量 →</a>' +
              '<a class="btn btn-glass btn-sm" href="https://86ai.net/?utm_source=claudesos&amp;utm_medium=env_scan" target="_blank" rel="noopener">前往 86ai.net ↗</a>';
          } else if (isBadExit) {
            nextTitle = '当前出口属于' + asnPillText + '，直接开号或付款极易触发 KYC：';
            nextDesc = '建议换用洁净住宅家宽后再测；如果不想自己折腾家宽与外区支付，可直接加站长微信 1 对 1 对接稳定方案。';
            nextLinks =
              '<button class="btn btn-wx btn-sm" type="button" data-wechat-open data-wx-src="env_scan_ip">加微信拿家宽/现货建议</button>' +
              '<a class="btn btn-aurora btn-sm" href="/ip/">看家宽与中转配置指南 →</a>' +
              '<a class="btn btn-glass btn-sm" href="/mcp/">本机 3 秒深度体检 →</a>' +
              '<a class="btn btn-glass btn-sm" href="https://86ai.net/?utm_source=claudesos&amp;utm_medium=env_scan" target="_blank" rel="noopener">查看 86ai.net ↗</a>';
          }

          envNextBox.innerHTML =
            '<div class="env-next-copy"><strong>' + escapeHtml(nextTitle) + '</strong><span>' + escapeHtml(nextDesc) + '</span></div>' +
            '<div class="env-next-actions">' + nextLinks + '</div>';
          envNextBox.hidden = false;
        }
        if (envScamLink && ipinfo && ipinfo.ip) {
          envScamLink.href = 'https://scamalytics.com/ip/' + encodeURIComponent(ipinfo.ip);
          envScamLink.textContent = 'Scamalytics 直查 (' + maskCandidateIp(ipinfo.ip) + ') ↗';
        }
        lastEnvReport =
          '【ClaudeSOS 浏览器环境体检报告（已脱敏）】\n' +
          '• 边缘出口：' + asnVal + ' [' + asnPillText + ']（掩码 IP：' + ((edge && edge.maskedIp) || '-') + '）\n' +
          '• WebRTC / IPv6：' + rtcVal + ' [' + rtcPillText + ']\n' +
          '• 时区对比：' + tzVal + ' [' + tzPillText + ']\n' +
          '• 浏览器特征：' + fpVal + ' [' + fpPillText + ']\n' +
          '• 当前控制台参考风控指数：' + currentScore + ' / 100（' + currentLevelText + '）\n' +
          '—— 检测地址：https://claudesos.com/';
      }).finally(function () {
        envScanBtn.disabled = false;
        envScanBtn.textContent = origLabel;
      });
    });
  }

  if (envCopyBtn) {
    envCopyBtn.addEventListener('click', function () {
      if (lastEnvReport) copyText(lastEnvReport, '已复制脱敏体检报告（不含真实 IP）');
    });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy-code]');
    if (!btn) return;
    var box = btn.closest('.code-box');
    var pre = box && box.querySelector('pre');
    if (pre) copyText(pre.textContent, '已复制到剪贴板');
  });

  // ------------------------------------------------------------------------
  // 8. Global WeChat Direct Bridge (5-digit QQ search + QR Modal + Sticky Pill)
  // ------------------------------------------------------------------------
  (function initWechatBridge() {
    var wxSearchId = String.fromCharCode(55, 50, 54, 50, 55);
    var wxDialog = null;

    function ensureToastReady() {
      if (!document.getElementById('toast')) {
        var t = document.createElement('div');
        t.id = 'toast';
        t.className = 'toast';
        t.setAttribute('role', 'status');
        t.setAttribute('aria-live', 'polite');
        document.body.appendChild(t);
      }
    }

    function ensureWxDialog() {
      if (wxDialog) return wxDialog;
      ensureToastReady();
      var d = document.createElement('dialog');
      d.id = 'wx-dialog';
      d.className = 'modal';
      d.setAttribute('aria-labelledby', 'wx-title');
      d.innerHTML =
        '<div class="modal-center">' +
          '<div class="wx-card">' +
            '<div class="qa-head">' +
              '<span class="qa-cat">1 对 1 微信对接 · Se7en_lab</span>' +
              '<button class="qa-close" type="button" data-wx-close aria-label="关闭弹窗">×</button>' +
            '</div>' +
            '<div class="wx-body">' +
              '<h3 id="wx-title" style="margin:0; font-size:19px; font-weight:800; color:var(--ink);">加站长微信（5 位 QQ 号或扫码）</h3>' +
              '<p class="wx-lead">把体检截图或遇到的报错发过来，免费帮你看环境与选型；没外区卡 / 急用官方直充或成品现货，也可直接微信沟通质保与售后。</p>' +
              '<div class="wx-qq-box">' +
                '<div class="wx-step-lbl">方式一（手机浏览最快）：搜索 5 位 QQ 号加微信</div>' +
                '<div class="wx-qq-row">' +
                  '<span class="wx-qq-num" id="wx-qq-val">' + wxSearchId + '</span>' +
                  '<button class="btn btn-wx btn-sm" type="button" id="wx-copy-btn">一键复制 ' + wxSearchId + '</button>' +
                '</div>' +
                '<p class="wx-qq-tip">打开微信 → 右上角「+」→ 添加朋友 → 粘贴搜索。请认准头像与昵称「Se7en_lab」。</p>' +
                '<div class="wx-copy-status" id="wx-copy-status" hidden></div>' +
              '</div>' +
              '<div class="wx-qr-wrap">' +
                '<div class="wx-step-lbl">方式二（电脑端最省事）：微信扫一扫直接添加</div>' +
                '<img class="wx-qr-img" src="/assets/wechat-qr.jpg?v=1.0" alt="站长微信 Se7en_lab 二维码" loading="lazy" />' +
                '<p class="wx-qr-cap">微信号已同步支持 QQ 号 ' + wxSearchId + ' 搜索与扫码添加</p>' +
              '</div>' +
            '</div>' +
            '<div class="qa-foot">' +
              '<button class="qa-dismiss" type="button" data-wx-close>先自己逛逛</button>' +
              '<a class="btn btn-aurora btn-sm" href="https://86ai.net/?utm_source=claudesos&amp;utm_medium=wechat_modal" target="_blank" rel="noopener">前往 86ai.net 自助选方案 ↗</a>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(d);

      d.addEventListener('click', function (ev) {
        if (ev.target.closest('[data-wx-close]') || ev.target.classList.contains('modal-center')) {
          d.close();
          return;
        }
        var copyBtn = ev.target.closest('#wx-copy-btn');
        if (copyBtn) {
          copyText(wxSearchId, '已复制 5 位 QQ 号 ' + wxSearchId + '，去微信粘贴搜索添加');
          var statusEl = d.querySelector('#wx-copy-status');
          if (statusEl) {
            statusEl.textContent = '✓ 已复制 ' + wxSearchId + '！打开微信 → 添加朋友粘贴搜索，认准头像与昵称「Se7en_lab」';
            statusEl.hidden = false;
          }
        }
      });

      wxDialog = d;
      return d;
    }

    function openWxDialog() {
      var d = ensureWxDialog();
      var statusEl = d.querySelector('#wx-copy-status');
      if (statusEl) statusEl.hidden = true;
      if (typeof d.showModal === 'function') d.showModal();
      else d.setAttribute('open', '');
    }

    document.addEventListener('click', function (ev) {
      var trigger = ev.target.closest('[data-wechat-open]');
      if (!trigger) return;
      ev.preventDefault();
      openWxDialog();
    });

    // Inject compact WeChat button in nav-actions & bottom-right floating pill across all pages
    var navActions = document.querySelector('.nav-actions');
    if (navActions && !navActions.querySelector('[data-wechat-open]')) {
      var navWxBtn = document.createElement('button');
      navWxBtn.type = 'button';
      navWxBtn.className = 'btn btn-wx btn-sm nav-wx-btn';
      navWxBtn.setAttribute('data-wechat-open', '');
      navWxBtn.textContent = '加微信 ' + wxSearchId;
      navActions.insertBefore(navWxBtn, navActions.firstChild);
    }

    // Auto-inject WeChat button into any subpage dual-card-hi CTA block missing one
    document.querySelectorAll('.dual-card-hi').forEach(function (card) {
      if (card.querySelector('[data-wechat-open]')) return;
      var btnRow = card.querySelector('div[style*="flex"]') || card.querySelector('.cta-actions');
      var wxBtn = document.createElement('button');
      wxBtn.type = 'button';
      wxBtn.className = 'btn btn-wx btn-sm';
      wxBtn.setAttribute('data-wechat-open', '');
      wxBtn.textContent = '加站长微信 (' + wxSearchId + ' / 扫码)';
      if (btnRow) {
        btnRow.insertBefore(wxBtn, btnRow.firstChild);
      } else {
        var wrap = document.createElement('div');
        wrap.style.cssText = 'display:flex; gap:10px; flex-wrap:wrap; margin-top:10px;';
        wrap.appendChild(wxBtn);
        card.appendChild(wrap);
      }
    });

    if (!document.querySelector('.wx-fab')) {
      var fab = document.createElement('button');
      fab.type = 'button';
      fab.className = 'wx-fab';
      fab.setAttribute('data-wechat-open', '');
      fab.setAttribute('aria-label', '加站长微信 Se7en_lab');
      fab.innerHTML = '<span class="wx-fab-dot" aria-hidden="true"></span><span>加微信 ' + wxSearchId + ' · 1对1咨询</span>';
      document.body.appendChild(fab);
    }
  })();
})();
