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
     Console Tabs (Online Check / CLI Deep Check / SOS Triage)
  -------------------------------------------------------------------------- */
  var tabBtns = document.querySelectorAll('[data-ctab]');
  var panels = {
    diag: document.getElementById('panel-diag'),
    cli: document.getElementById('panel-cli'),
    sos: document.getElementById('panel-sos')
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
      var targetTab = btn.getAttribute('data-jump-tab');
      switchConsoleTab(targetTab);
      var frame = document.querySelector('.console-frame');
      if (frame) frame.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (btn.hasAttribute('data-auto-scan') && envScanBtn && !envScanBtn.disabled) {
        envScanBtn.click();
      }
    });
  });

  document.querySelectorAll('[data-os-tab]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var os = btn.getAttribute('data-os-tab');
      document.querySelectorAll('[data-os-tab]').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
      });
      document.querySelectorAll('[data-os-panel]').forEach(function (p) {
        p.hidden = p.getAttribute('data-os-panel') !== os;
      });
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
        qaCta.textContent = '开始环境检测 →';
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
     ClaudeSOS Doctor V2.0 Browser Scanner (3-State: 🟢 Normal / 🟡 Warn / ⚪ Unknown)
     Strictly no invented scores, no ban prediction, no automatic clipboard overwrite.
  -------------------------------------------------------------------------- */
  var envScanBtn = document.getElementById('env-scan-btn');
  var envGrid = document.getElementById('env-scan-results');
  var envSummaryBar = document.getElementById('doctor-summary-bar');
  var envSummaryCounts = document.getElementById('doctor-summary-counts');
  var envVerifyBar = document.getElementById('env-verify-bar');
  var envNextBox = document.getElementById('env-next-box');
  var envScamLink = document.getElementById('env-link-scam');

  var reportPanel = document.getElementById('doctor-report-panel');
  var reportPreviewPre = document.getElementById('doctor-report-pre');
  var reportConfirmBtn = document.getElementById('doctor-report-confirm-copy');
  var btnPreviewAi = document.getElementById('btn-preview-ai');
  var btnPreviewGroup = document.getElementById('btn-preview-group');
  var symptomGroup = document.getElementById('doctor-symptom-group');

  var selectedSymptom = '网页正常，Claude Code 报 403 或反复要求登录';
  var lastReports = { ai: '', group: '' };
  var activeReportKind = 'ai';
  var lastItemsForReport = null;

  function renderActiveReportPreview() {
    if (!reportPreviewPre || !lastItemsForReport) return;
    lastReports = buildDoctorReports(lastItemsForReport, selectedSymptom);
    reportPreviewPre.textContent = lastReports[activeReportKind] || '';
    reportPreviewPre.hidden = false;
    if (reportConfirmBtn) {
      reportConfirmBtn.hidden = false;
      reportConfirmBtn.textContent = activeReportKind === 'ai' ? '确认复制给 AI' : '确认复制群聊求助报告';
    }
  }

  if (symptomGroup) {
    symptomGroup.addEventListener('click', function (e) {
      var pill = e.target.closest('[data-symptom]');
      if (!pill) return;
      symptomGroup.querySelectorAll('[data-symptom]').forEach(function (p) {
        p.classList.toggle('is-active', p === pill);
      });
      selectedSymptom = pill.getAttribute('data-symptom') || '';
      if (lastItemsForReport && reportPreviewPre && !reportPreviewPre.hidden) {
        renderActiveReportPreview();
      }
    });
  }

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
          var fields = cand.trim().split(/\s+/);
          var candIp = fields.length >= 5 ? fields[4] : '';
          if (candIp && /^(?:\d{1,3}(?:\.\d{1,3}){3}|[a-f0-9:]*:[a-f0-9:]*:[a-f0-9:]*)$/i.test(candIp) && !isPrivateOrLocalIp(candIp)) {
            ips[candIp] = true;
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

  function stateMeta(state) {
    if (state === 'ok') return { pillClass: 'env-pill-ok', label: '🟢 正常' };
    if (state === 'warn') return { pillClass: 'env-pill-warn', label: '🟡 需要确认' };
    return { pillClass: 'env-pill-unknown', label: '⚪ 无法判断' };
  }

  function buildDoctorReports(items, symptom) {
    var okCount = items.filter(function (x) { return x.state === 'ok'; }).length;
    var warnCount = items.filter(function (x) { return x.state === 'warn'; }).length;
    var unkCount = items.filter(function (x) { return x.state === 'unknown'; }).length;
    var sym = symptom || '（请补充现象：例如 Claude Code 报 403 / 网页无法登录）';

    var aiLines = [
      '请根据以下 ClaudeSOS 在线检测结果，帮我排查 Claude 问题：',
      '',
      '【运行环境】',
      '- 检测方式：浏览器在线检测（未运行本机终端脚本）',
      '- 统计汇总：' + okCount + ' 项正常 / ' + warnCount + ' 项需要确认 / ' + unkCount + ' 项无法判断',
      '',
      '【实测结果（敏感信息已脱敏）】'
    ];
    items.forEach(function (it) {
      aiLines.push('- ' + stateMeta(it.state).label + ' ' + it.title + '：' + it.val);
    });
    aiLines.push(
      '',
      '【用户现象】',
      '- ' + sym,
      '',
      '【排查要求】',
      '1. 严格基于上述已确认项与待确认项给出最可能原因。',
      '2. 若涉及终端 Claude Code / 环境变量，请先建议我运行本机只读诊断命令核对。',
      '3. 修改任何系统/代理/配置前先说明影响和恢复方法。',
      '4. 禁止索要密码、API Key、Token、Cookie 或验证码。',
      '5. 给出处理后的验证步骤。',
      '',
      '—— 由 ClaudeSOS (https://claudesos.com/) 在线检测生成（已过滤完整 IP）'
    );

    var warnSummary = items.filter(function (x) { return x.state === 'warn'; }).map(function (x) {
      return x.title + '（' + x.val + '）';
    });
    var groupLines = [
      '【Claude 求助环境摘要】（浏览器在线检测）',
      '- 现象：' + sym,
      '- 结果：' + okCount + ' 项正常 / ' + warnCount + ' 项需确认 / ' + unkCount + ' 项网页端无法判断',
      '- 官方状态：' + items[0].val,
      '- 浏览器出口：' + items[1].val + ' | WebRTC/IPv6：' + items[2].val
    ];
    if (warnSummary.length) {
      groupLines.push('- 待确认项：' + warnSummary.join('；'));
    } else {
      groupLines.push('- 待确认项：浏览器基础项未见冲突，如需查终端 403/配置冲突建议补跑本机终端命令');
    }
    groupLines.push('- 注：已脱敏完整 IP；终端环境变量、账号封禁与账单状态网页端无法直接判断。');

    return { ai: aiLines.join('\n'), group: groupLines.join('\n') };
  }

  if (envScanBtn && envGrid) {
    envScanBtn.addEventListener('click', function () {
      var origLabel = envScanBtn.textContent;
      envScanBtn.disabled = true;
      envScanBtn.textContent = '正在检测官方状态、出口与 WebRTC...';

      Promise.all([
        fetch('https://status.claude.com/api/v2/summary.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; }),
        fetch('/api/env-check', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; }),
        detectWebRtcLeaks(),
        fetch('https://ipinfo.io/json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return null; })
      ]).then(function (res) {
        var statusData = res[0];
        var edge = res[1];
        var rtc = res[2];
        var ipinfo = res[3];
        var sysTz = '';
        try { sysTz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
        var fp = detectWebGlHint();

        // 1. Official Service Status
        var statusItem = {
          code: '01',
          title: '官方服务状态',
          state: 'unknown',
          val: '未能拉取 status.claude.com（请点击上方外链直接核对）',
          desc: '当前网络环境下浏览器未能直连官方状态接口，无法断定是否全局波动。'
        };
        if (statusData && statusData.status) {
          var ind = String(statusData.status.indicator || '').toLowerCase();
          var degraded = (statusData.components || []).filter(function (c) {
            return String(c.status || '').toLowerCase() !== 'operational';
          }).map(function (c) { return c.name; });
          if (ind === 'none' && !degraded.length) {
            statusItem = {
              code: '01',
              title: '官方服务状态',
              state: 'ok',
              val: 'status.claude.com 未公布正在进行的故障',
              desc: 'Anthropic 各主要组件运行正常，可排除官网大面积停服。'
            };
          } else {
            statusItem = {
              code: '01',
              title: '官方服务状态',
              state: 'warn',
              val: '官方状态页提示异常：' + (degraded.slice(0, 3).join('、') || statusData.status.description || ind),
              desc: '可能正在经历官方服务波动，建议先打开 status.claude.com 查看事故进展。'
            };
          }
        }

        // 2. Browser Edge ASN
        var edgeItem = {
          code: '02',
          title: '浏览器出口网络',
          state: 'unknown',
          val: '读取失败（可能本地离线或边缘接口被拦截）',
          desc: '请确认当前页面通过 claudesos.com 正常打开后重试。'
        };
        if (edge && edge.ok) {
          var loc = [edge.country, edge.city].filter(Boolean).join(' · ');
          var asnStr = edge.asn + ' · ' + edge.asOrganization + (loc ? ' (' + loc + ')' : '') + '（' + (edge.maskedIp || '-') + '）';
          if (edge.networkType === 'cn_direct' || edge.networkType === 'unsupported_region' || edge.networkType === 'datacenter') {
            edgeItem = {
              code: '02',
              title: '浏览器出口网络',
              state: 'warn',
              val: asnStr,
              desc: edge.riskHint
            };
          } else if (edge.networkType === 'isp_likely') {
            edgeItem = {
              code: '02',
              title: '浏览器出口网络',
              state: 'ok',
              val: asnStr,
              desc: 'ASN 初筛属于常见宽带运营商；注：网页无法测出历史欺诈分与同 IP 共享人数。'
            };
          } else {
            edgeItem = {
              code: '02',
              title: '浏览器出口网络',
              state: 'warn',
              val: asnStr,
              desc: edge.riskHint
            };
          }
        }

        // 3. WebRTC & IPv6
        var hasIpv6Edge = !!(edge && edge.isIpv6);
        var edgeUnsupported = !!(edge && (edge.networkType === 'cn_direct' || edge.networkType === 'unsupported_region'));
        var maskedRtcIps = rtc.ips.map(maskCandidateIp);
        var rtcHasV6 = rtc.ips.some(function (ip) { return ip.indexOf(':') !== -1; });
        var hasPublicRtc = rtc.ips.length > 0;
        var rtcItem = {
          code: '03',
          title: 'WebRTC & IPv6',
          state: 'ok',
          val: rtc.status === 'blocked' ? 'WebRTC 已被浏览器阻断，未见 IPv6 旁路' : '未探测到额外公网候选 IP',
          desc: '当前浏览器未发现通过 STUN 暴露额外真实公网地址。'
        };
        if (rtcHasV6 || (hasIpv6Edge && edgeUnsupported)) {
          rtcItem = {
            code: '03',
            title: 'WebRTC & IPv6',
            state: 'warn',
            val: (rtcHasV6 ? 'WebRTC 暴露 IPv6 地址' : '非支持地区 IPv6 直连边缘') + (maskedRtcIps.length ? ' (' + maskedRtcIps.join(', ') + ')' : ''),
            desc: '若代理只接管 IPv4，公网 IPv6 极易绕过代理裸连，建议关闭网卡与代理内核 IPv6。'
          };
        } else if (hasIpv6Edge || hasPublicRtc) {
          rtcItem = {
            code: '03',
            title: 'WebRTC & IPv6',
            state: 'warn',
            val: hasIpv6Edge ? ('经 IPv6 连入边缘 (' + ((edge && edge.country) || '-') + ')') : ('STUN 返回：' + maskedRtcIps.join(', ')),
            desc: '请核对返回段与上方浏览器出口 IP 是否同区一致，若只想纯单栈建议关闭 IPv6。'
          };
        }

        // 4. Timezone & Browser Env
        var tzMatch = !!(edge && edge.timezone && sysTz && edge.timezone === sysTz);
        var envItem = {
          code: '04',
          title: '浏览器时区与运行特征',
          state: fp.suspicious ? 'warn' : ((!edge || !edge.timezone) ? 'unknown' : 'ok'),
          val: (fp.webdriver ? '检测到 webdriver 自动化标志；' : '') + '出口 ' + ((edge && edge.timezone) || '未知') + ' / 本地 ' + (sysTz || '未知'),
          desc: fp.suspicious
            ? '检测到自动化标志或软件虚拟显卡特征，建议使用原生真机浏览器。'
            : (tzMatch ? '系统时区与出口一致，未见自动化标志。' : '时区有差异（注：正常跨区时区本身通常不是故障主因，保持网络与特征原生更重要）。')
        };

        // 5 & 6. Explicit Unknowns (Browser Sandbox Boundaries!)
        var cliUnknownItem = {
          code: '05',
          title: '终端 / Claude Code 配置',
          state: 'unknown',
          val: '浏览器沙盒无法读取本机终端（需点「本机深度检测」）',
          desc: '网页测不出 Tun 网卡、ANTHROPIC_* 冲突变量、settings.json 覆盖与 NO_PROXY 本地回调规则。'
        };
        var accountUnknownItem = {
          code: '06',
          title: '账号风控 / 账单归属状态',
          state: 'unknown',
          val: '无法从浏览器网页端直接判断',
          desc: '账号是否被限制/KYC 需以 claude.ai 提示为准；是否走订阅还是 API 计费请在终端 /status 或官网账单核对。'
        };

        var items = [statusItem, edgeItem, rtcItem, envItem, cliUnknownItem, accountUnknownItem];
        lastItemsForReport = items;

        var okCount = items.filter(function (x) { return x.state === 'ok'; }).length;
        var warnCount = items.filter(function (x) { return x.state === 'warn'; }).length;
        var unkCount = items.filter(function (x) { return x.state === 'unknown'; }).length;

        if (envSummaryBar && envSummaryCounts) {
          envSummaryCounts.innerHTML =
            '<span class="env-pill env-pill-ok">🟢 ' + okCount + ' 项正常</span>' +
            '<span class="env-pill env-pill-warn">🟡 ' + warnCount + ' 项需要确认</span>' +
            '<span class="env-pill env-pill-unknown">⚪ ' + unkCount + ' 项未知</span>';
          envSummaryBar.hidden = false;
        }

        envGrid.innerHTML = items.map(function (it) {
          var meta = stateMeta(it.state);
          return (
            '<div class="env-card">' +
              '<div class="env-card-top"><span>' + it.code + ' ' + escapeHtml(it.title) + '</span><span class="env-pill ' + meta.pillClass + '">' + meta.label + '</span></div>' +
              '<div class="env-card-val">' + escapeHtml(it.val) + '</div>' +
              '<div class="env-card-desc">' + escapeHtml(it.desc) + '</div>' +
            '</div>'
          );
        }).join('');
        envGrid.hidden = false;

        if (envVerifyBar) envVerifyBar.hidden = false;
        if (reportPanel) {
          reportPanel.hidden = false;
          renderActiveReportPreview();
        }

        if (envNextBox) {
          var isBadExit = edgeItem.state === 'warn';
          var nextTitle = isBadExit
            ? '检测到浏览器出口或网络存在需确认项：'
            : '浏览器基础项已检测完毕；若你是终端 Claude Code 报错，请继续做本机深度检测：';
          var nextDesc = isBadExit
            ? '若刚弹验证或连不上，先核对出口地区/IPv6；如果是「网页能用、Claude Code 报 403/无限登录」，问题多半在终端环境变量或 Tun 没接管。'
            : '浏览器能连通不代表终端 Claude Code 没冲突；点右侧按钮复制一行只读命令跑完就能查清 settings.json 与环境变量。';
          var nextLinks =
            '<button class="btn btn-aurora btn-sm" type="button" data-jump-tab="cli">去跑本机只读诊断命令 →</button>' +
            '<a class="btn btn-glass btn-sm" href="/claude-code-errors/">403 / 登录排障指南 →</a>' +
            '<a class="btn btn-glass btn-sm" href="/apple-refund/">被封申诉与 Apple 退款 →</a>';

          envNextBox.innerHTML =
            '<div class="env-next-copy"><strong>' + escapeHtml(nextTitle) + '</strong><span>' + escapeHtml(nextDesc) + '</span></div>' +
            '<div class="env-next-actions">' + nextLinks + '</div>';
          envNextBox.hidden = false;
          envNextBox.querySelectorAll('[data-jump-tab]').forEach(function (b) {
            b.addEventListener('click', function () {
              switchConsoleTab(b.getAttribute('data-jump-tab'));
            });
          });
        }

        if (envScamLink && ipinfo && ipinfo.ip) {
          envScamLink.href = 'https://scamalytics.com/ip/' + encodeURIComponent(ipinfo.ip);
          envScamLink.textContent = 'Scamalytics 直查 (' + maskCandidateIp(ipinfo.ip) + ') ↗';
        }
      }).finally(function () {
        envScanBtn.disabled = false;
        envScanBtn.textContent = origLabel;
      });
    });
  }

  if (btnPreviewAi) {
    btnPreviewAi.addEventListener('click', function () {
      activeReportKind = 'ai';
      renderActiveReportPreview();
    });
  }
  if (btnPreviewGroup) {
    btnPreviewGroup.addEventListener('click', function () {
      activeReportKind = 'group';
      renderActiveReportPreview();
    });
  }
  if (reportConfirmBtn) {
    reportConfirmBtn.addEventListener('click', function () {
      var txt = lastReports[activeReportKind];
      if (txt) {
        copyText(
          txt,
          activeReportKind === 'ai' ? '已复制给 AI 的结构化排障报告' : '已复制群聊脱敏求助报告（无敏感信息、无广告）'
        );
      }
    });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy-code]');
    if (!btn) return;
    var box = btn.closest('.code-box');
    var pre = box && box.querySelector('pre');
    if (pre) copyText(pre.textContent, '已复制到剪贴板');
  });

  var copySiteBtn = document.getElementById('copy-site-btn');
  if (copySiteBtn) {
    copySiteBtn.addEventListener('click', function () {
      copyText('https://claudesos.com', '已复制 https://claudesos.com');
    });
  }

  // ------------------------------------------------------------------------
  // 8. Clean Author WeChat Modal (triggered only by explicit contact links)
  // ------------------------------------------------------------------------
  (function initWechatBridge() {
    var wxId = String.fromCharCode(55, 50, 54, 50, 55);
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
              '<span class="qa-cat">作者微信 · Se7en_lab</span>' +
              '<button class="qa-close" type="button" data-wx-close aria-label="关闭弹窗">×</button>' +
            '</div>' +
            '<div class="wx-body">' +
              '<h3 id="wx-title" style="margin:0; font-size:19px; font-weight:800; color:var(--ink);">微信号：' + wxId + '</h3>' +
              '<p class="wx-lead">站内指南和自检脚本已经覆盖了大部分基础问题。如果想省去折腾、直接对接稳定可用方案，可以加我微信号 ' + wxId + '；自助选购直接去 86ai.net。</p>' +
              '<div class="wx-qq-box">' +
                '<div class="wx-step-lbl">微信号（打开微信 → 添加朋友搜索）</div>' +
                '<div class="wx-qq-row">' +
                  '<span class="wx-qq-num" id="wx-qq-val">' + wxId + '</span>' +
                  '<button class="btn btn-aurora btn-sm" type="button" id="wx-copy-btn">复制微信号</button>' +
                '</div>' +
                '<div class="wx-copy-status" id="wx-copy-status" hidden></div>' +
              '</div>' +
              '<div class="wx-qr-wrap">' +
                '<div class="wx-step-lbl">或直接扫码添加</div>' +
                '<img class="wx-qr-img" src="/assets/wechat-qr.jpg?v=1.0" alt="作者微信 Se7en_lab 二维码" loading="lazy" />' +
              '</div>' +
            '</div>' +
            '<div class="qa-foot">' +
              '<button class="qa-dismiss" type="button" data-wx-close>关闭</button>' +
              '<a class="qa-dismiss" href="https://86ai.net/?utm_source=claudesos&amp;utm_medium=wechat_modal" target="_blank" rel="noopener">查看 86ai.net 方案 ↗</a>' +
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
          copyText(wxId, '已复制微信号 ' + wxId);
          var statusEl = d.querySelector('#wx-copy-status');
          if (statusEl) {
            statusEl.textContent = '✓ 已复制微信号 ' + wxId + '，打开微信搜索添加即可（Se7en_lab）';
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
  })();
})();
