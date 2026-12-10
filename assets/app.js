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
     Knowledge Base Category Filter
  -------------------------------------------------------------------------- */
  var kbFilters = document.getElementById('kb-filters');
  var kbItems = document.querySelectorAll('#kb-grid .kb-item');
  if (kbFilters) {
    kbFilters.addEventListener('click', function (e) {
      var pill = e.target.closest('[data-cat]');
      if (!pill) return;
      var cat = pill.getAttribute('data-cat');
      kbFilters.querySelectorAll('[data-cat]').forEach(function (p) {
        p.classList.toggle('is-active', p === pill);
      });
      kbItems.forEach(function (item) {
        var show = cat === 'all' || item.getAttribute('data-cat') === cat;
        item.classList.toggle('is-hidden', !show);
      });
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

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy-code]');
    if (!btn) return;
    var box = btn.closest('.code-box');
    var pre = box && box.querySelector('pre');
    if (pre) copyText(pre.textContent, '已复制到剪贴板');
  });
})();
