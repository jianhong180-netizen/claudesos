(function () {
  'use strict';

  var DATA = window.CLAUDEASY_DATA || { articles: {}, diagIssues: {} };

  /* --------------------------------------------------------------------------
     Toast helper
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

  /* --------------------------------------------------------------------------
     Announcement Bar Dismiss
  -------------------------------------------------------------------------- */
  var bannerClose = document.querySelector('[data-banner-close]');
  if (bannerClose) {
    bannerClose.addEventListener('click', function () {
      document.documentElement.setAttribute('data-banner', 'off');
      try { sessionStorage.setItem('claudeasy-banner', 'off'); } catch (e) {}
    });
  }

  /* --------------------------------------------------------------------------
     Theme Toggle (Light / Dark)
  -------------------------------------------------------------------------- */
  var themeBtn = document.querySelector('[data-theme-toggle]');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var html = document.documentElement;
      html.classList.add('theme-anim');
      var isDark = html.getAttribute('data-theme') === 'dark';
      if (isDark) {
        html.removeAttribute('data-theme');
        try { localStorage.setItem('claudeasy-theme', 'light'); } catch (e) {}
      } else {
        html.setAttribute('data-theme', 'dark');
        try { localStorage.setItem('claudeasy-theme', 'dark'); } catch (e) {}
      }
      setTimeout(function () { html.classList.remove('theme-anim'); }, 320);
    });
  }

  /* --------------------------------------------------------------------------
     Mobile Drawer
  -------------------------------------------------------------------------- */
  var mobileBtn = document.querySelector('[data-mobile-toggle]');
  var mobileDrawer = document.querySelector('[data-mobile-drawer]');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', function () {
      mobileDrawer.classList.toggle('is-open');
    });
    mobileDrawer.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') mobileDrawer.classList.remove('is-open');
    });
  }

  /* --------------------------------------------------------------------------
     Quick-View Modal (.qa)
  -------------------------------------------------------------------------- */
  var qaDialog = document.getElementById('qa-dialog');
  var qaCat = document.getElementById('qa-cat');
  var qaBody = document.getElementById('qa-body');
  var qaReadFull = document.getElementById('qa-read-full');

  function openQA(key) {
    var item = DATA.articles[key];
    if (!item || !qaDialog) return;

    qaCat.textContent = item.cat || '指南要点';
    var html = '<h3 id="qa-title">' + escapeHtml(item.title) + '</h3>';
    if (item.lead) html += '<p class="qa-lead">' + escapeHtml(item.lead) + '</p>';
    if (item.paragraphs) {
      item.paragraphs.forEach(function (p) {
        html += '<p>' + escapeHtml(p) + '</p>';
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
    if (!qaDialog.open) qaDialog.showModal();
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  document.addEventListener('click', function (e) {
    var qaTrigger = e.target.closest('[data-qa]');
    if (qaTrigger) {
      e.preventDefault();
      openQA(qaTrigger.getAttribute('data-qa'));
      return;
    }

    var wxTrigger = e.target.closest('[data-wx-open]');
    if (wxTrigger) {
      e.preventDefault();
      var wxDialog = document.getElementById('wx-dialog');
      if (wxDialog && !wxDialog.open) wxDialog.showModal();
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
     Global Search Modal (`/` shortcut + Hot pills)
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
      : searchIndex.slice(0, 6);

    searchLabel.textContent = query ? ('找到 ' + matches.length + ' 条相关内容：') : '大家常搜的：';
    if (!matches.length) {
      searchResults.innerHTML = '<p style="color:var(--muted);font-size:14px;padding:12px 4px;margin:0;">没有找到匹配的指南，换个关键词试试（如 KYC、家宽、礼品卡、申诉）。</p>';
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

  document.querySelectorAll('[data-search-query]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openSearch(btn.getAttribute('data-search-query'));
    });
  });

  document.querySelectorAll('[data-fill-search]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      searchInput.value = btn.getAttribute('data-fill-search');
      renderSearch(searchInput.value);
      searchInput.focus();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      renderSearch(searchInput.value);
    });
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
      barEl.style.background = 'var(--crimson)';
      summaryEl.textContent = '当前组合存在多项 Anthropic 高权重风控信号，极易触发 KYC 或直接停号，建议先按下方清单整改再升级高价套餐。';
    } else if (total >= 25) {
      currentLevelText = '中风险区';
      levelEl.classList.add('level-mid');
      barEl.style.background = 'var(--warn-dot)';
      summaryEl.textContent = '基础环境有一定防护，但仍存在明显短板；补齐下面几项后稳定性会显著提升。';
    } else {
      currentLevelText = '较稳健';
      levelEl.classList.add('level-low');
      barEl.style.background = 'var(--ok-dot)';
      summaryEl.textContent = '当前环境已覆盖核心防封要点，保持固定出口与单机单号即可长期稳定使用。';
    }
    levelEl.textContent = currentLevelText;

    if (!issues.length) {
      issuesEl.innerHTML = '<div class="diag-issue"><strong>未发现明显短板：</strong>你当前的配置已经非常接近我们的生产推荐标准，保持现状即可。</div>';
    } else {
      issuesEl.innerHTML = issues.map(function (it) {
        return (
          '<div class="diag-issue">' +
            '<strong>' + escapeHtml(it.strong) + '</strong>' +
            escapeHtml(it.text) +
            '<a href="#guide" data-qa="' + it.qa + '">' + escapeHtml(it.linkText) + '</a>' +
          '</div>'
        );
      }).join('');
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
      var msg = '我在 ClaudeSOS（claudesos.com）测了一下 Claude 防封环境，参考风控指数：' + currentScore + '（' + currentLevelText + '）。你也来测测：' + window.location.href;
      copyText(msg, '诊断结果已复制到剪贴板');
    });
  }

  /* --------------------------------------------------------------------------
     Copy Site Link
  -------------------------------------------------------------------------- */
  var copySiteBtn = document.getElementById('copy-site-btn');
  if (copySiteBtn) {
    copySiteBtn.addEventListener('click', function () {
      copyText(window.location.href, '本站链接已复制');
    });
  }

  /* --------------------------------------------------------------------------
     ClaudeSOS Original 3D Orbital Security Beacon Canvas
  -------------------------------------------------------------------------- */
  (function initBeaconCanvas() {
    var canvas = document.getElementById('beacon-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var W = canvas.width;
    var H = canvas.height;
    var cx = W / 2;
    var cy = H / 2;
    var fast = false;
    var mouseX = 0;
    var mouseY = 0;

    canvas.parentElement.addEventListener('mousemove', function (e) {
      var r = canvas.getBoundingClientRect();
      mouseX = ((e.clientX - r.left) / r.width - 0.5) * 2;
      mouseY = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    canvas.parentElement.addEventListener('mouseleave', function () {
      mouseX = 0;
      mouseY = 0;
    });
    canvas.parentElement.addEventListener('click', function () {
      fast = !fast;
    });

    function drawOrbit(radius, tiltX, tiltY, rot, color, dash) {
      ctx.save();
      ctx.beginPath();
      var steps = 90;
      for (var i = 0; i <= steps; i++) {
        var a = (i / steps) * Math.PI * 2;
        var x = Math.cos(a) * radius;
        var y = Math.sin(a) * radius * Math.cos(tiltX);
        var z = Math.sin(a) * radius * Math.sin(tiltX);
        var rx = x * Math.cos(rot) - y * Math.sin(rot);
        var ry = x * Math.sin(rot) + y * Math.cos(rot);
        var px = cx + rx + mouseX * 10;
        var py = cy + ry * Math.cos(tiltY) + z * 0.25 + mouseY * 10;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      if (dash) ctx.setLineDash(dash);
      ctx.stroke();
      ctx.restore();
    }

    function frame(ts) {
      var t = ts * (fast ? 0.0018 : 0.0008);
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      ctx.clearRect(0, 0, W, H);

      // Soft ambient glow
      var glow = ctx.createRadialGradient(cx, cy, 18, cx, cy, 185);
      glow.addColorStop(0, isDark ? 'rgba(59,130,246,0.28)' : 'rgba(29,78,216,0.16)');
      glow.addColorStop(1, 'rgba(29,78,216,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 185, 0, Math.PI * 2);
      ctx.fill();

      // Expanding SOS pulse wave
      var pulse = (t * 0.7) % 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 68 + pulse * 130, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(220,38,38,' + ((1 - pulse) * 0.35).toFixed(3) + ')';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // 3D Orbital Rings
      drawOrbit(162, 1.05, 0.35, t, isDark ? 'rgba(96,165,250,0.55)' : 'rgba(29,78,216,0.45)', [14, 10]);
      drawOrbit(138, 0.95, -0.45, -t * 1.25 + 1.1, isDark ? 'rgba(148,163,184,0.35)' : 'rgba(15,23,42,0.2)', null);
      drawOrbit(114, 1.15, 0.2, t * 0.8 + 2.2, 'rgba(239,68,68,0.45)', [6, 12]);

      // Central precision shield badge
      var ox = cx + mouseX * 6;
      var oy = cy + mouseY * 6 + Math.sin(t * 2.4) * 5;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ox, oy - 62);
      ctx.lineTo(ox + 52, oy - 38);
      ctx.lineTo(ox + 52, oy + 6);
      ctx.bezierCurveTo(ox + 52, oy + 42, ox + 26, oy + 62, ox, oy + 74);
      ctx.bezierCurveTo(ox - 26, oy + 62, ox - 52, oy + 42, ox - 52, oy + 6);
      ctx.lineTo(ox - 52, oy - 38);
      ctx.closePath();

      var sg = ctx.createLinearGradient(ox - 52, oy - 62, ox + 52, oy + 74);
      sg.addColorStop(0, '#132445');
      sg.addColorStop(1, '#081020');
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Crisp Swiss Rescue Cross inside shield
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(ox - 8, oy - 24, 16, 48, 4);
      ctx.roundRect(ox - 24, oy - 8, 48, 16, 4);
      ctx.fill();

      // Active red beacon indicator
      ctx.beginPath();
      ctx.arc(ox + 44, oy - 48, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.restore();

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  })();
})();
