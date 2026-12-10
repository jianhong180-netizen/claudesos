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
     Interactive 3D Voxel Clawd Mascot Canvas
  -------------------------------------------------------------------------- */
  (function initClawdCanvas() {
    var canvas = document.getElementById('clawd-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var W = canvas.width;
    var H = canvas.height;
    var voxels = [];

    // Build Clawd voxel body (width 11, height 6, depth 4)
    // Coordinates centered around (0, 0, 0)
    for (var z = -1.5; z <= 1.5; z += 1) {
      for (var y = -2; y <= 3; y += 1) {
        for (var x = -5; x <= 5; x += 1) {
          var isTop = y === 3;
          var isEye = z === 1.5 && (y === 0 || y === 1) && (x === -3 || x === 3);
          voxels.push({
            bx: x, by: y, bz: z,
            isTop: isTop,
            isEye: isEye,
            phase: Math.random() * Math.PI * 2,
            rx: (Math.random() - 0.5) * 0.9,
            ry: (Math.random() - 0.5) * 0.9,
            ox: (Math.random() - 0.5) * 0.35,
            oy: Math.random() * 0.6 + 0.15,
            oz: (Math.random() - 0.5) * 0.35
          });
        }
      }
    }

    // Arms (left & right ears/hands)
    [-6, 6].forEach(function (ax) {
      for (var y = 0; y <= 1; y += 1) {
        for (var z = -0.5; z <= 0.5; z += 1) {
          voxels.push({ bx: ax, by: y, bz: z, isTop: false, isEye: false, phase: 0 });
        }
      }
    });

    // 4 Legs
    [-4, -2, 2, 4].forEach(function (lx) {
      for (var y = -4; y <= -3; y += 1) {
        voxels.push({ bx: lx, by: y, bz: 0.5, isTop: false, isEye: false, phase: 0 });
        voxels.push({ bx: lx, by: y, bz: -0.5, isTop: false, isEye: false, phase: 0 });
      }
    });

    var targetYaw = 0.08;
    var targetPitch = -0.16;
    var curYaw = targetYaw;
    var curPitch = targetPitch;
    var scatter = 0.72;
    var scatterTarget = 0.72;

    canvas.parentElement.addEventListener('mousemove', function (e) {
      var rect = canvas.getBoundingClientRect();
      var nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      var ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetYaw = nx * 0.38;
      targetPitch = -0.16 + ny * 0.22;
    });

    canvas.parentElement.addEventListener('mouseleave', function () {
      targetYaw = 0.08;
      targetPitch = -0.16;
    });

    canvas.parentElement.addEventListener('click', function () {
      scatterTarget = scatterTarget > 0.3 ? 0 : 0.85;
    });

    function rotatePt(x, y, z, yaw, pitch) {
      var cy = Math.cos(yaw), sy = Math.sin(yaw);
      var x1 = x * cy - z * sy;
      var z1 = x * sy + z * cy;
      var cp = Math.cos(pitch), sp = Math.sin(pitch);
      var y2 = y * cp - z1 * sp;
      var z2 = y * sp + z1 * cp;
      return { x: x1, y: y2, z: z2 };
    }

    function project(p) {
      var fov = 620;
      var dist = 19.5;
      var scale = fov / (dist - p.z);
      return {
        x: W / 2 + p.x * scale,
        y: H / 2 - p.y * scale + 18,
        z: p.z,
        s: scale
      };
    }

    // Cube local corners & faces
    var corners = [
      [-0.47, -0.47, -0.47], [0.47, -0.47, -0.47], [0.47, 0.47, -0.47], [-0.47, 0.47, -0.47],
      [-0.47, -0.47, 0.47],  [0.47, -0.47, 0.47],  [0.47, 0.47, 0.47],  [-0.47, 0.47, 0.47]
    ];
    var faces = [
      { idx: [4, 5, 6, 7], shade: 1.0 },   // front
      { idx: [3, 2, 6, 7], shade: 1.14 },  // top
      { idx: [1, 5, 6, 2], shade: 0.86 },  // right
      { idx: [0, 4, 7, 3], shade: 0.82 },  // left
      { idx: [0, 1, 5, 4], shade: 0.72 },  // bottom
      { idx: [0, 1, 2, 3], shade: 0.78 }   // back
    ];

    function shadeColor(isEye, mult) {
      if (isEye) {
        var v = Math.round(32 * mult);
        return 'rgb(' + v + ',' + v + ',' + (v + 4) + ')';
      }
      var r = Math.min(255, Math.round(234 * mult));
      var g = Math.min(255, Math.round(138 * mult));
      var b = Math.min(255, Math.round(104 * mult));
      return 'rgb(' + r + ',' + g + ',' + b + ')';
    }

    function drawFrame(ts) {
      var t = ts * 0.001;
      curYaw += (targetYaw - curYaw) * 0.08;
      curPitch += (targetPitch - curPitch) * 0.08;
      scatter += (scatterTarget - scatter) * 0.06;

      ctx.clearRect(0, 0, W, H);

      // Soft ground shadow
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      var grad = ctx.createRadialGradient(W / 2, H * 0.79, 10, W / 2, H * 0.79, 195);
      grad.addColorStop(0, isDark ? 'rgba(0,0,0,0.55)' : 'rgba(0,0,0,0.12)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(W / 2, H * 0.79, 195, 28, 0, 0, Math.PI * 2);
      ctx.fill();

      var bob = Math.sin(t * 2.1) * 0.14;
      var drawList = [];

      for (var i = 0; i < voxels.length; i++) {
        var v = voxels[i];
        var vx = v.bx;
        var vy = v.by + bob;
        var vz = v.bz;
        var localYaw = curYaw;
        var localPitch = curPitch;

        if (v.isTop && scatter > 0.01) {
          vx += v.ox * scatter;
          vy += (v.oy + Math.sin(t * 2.6 + v.phase) * 0.16) * scatter;
          vz += v.oz * scatter;
          localYaw += v.rx * scatter;
          localPitch += v.ry * scatter;
        }

        var centerRot = rotatePt(vx, vy, vz, curYaw, curPitch);
        var pts = corners.map(function (c) {
          var rc = rotatePt(c[0], c[1], c[2], localYaw, localPitch);
          return project({ x: centerRot.x + rc.x, y: centerRot.y + rc.y, z: centerRot.z + rc.z });
        });

        for (var f = 0; f < faces.length; f++) {
          var face = faces[f];
          var p0 = pts[face.idx[0]], p1 = pts[face.idx[1]], p2 = pts[face.idx[2]], p3 = pts[face.idx[3]];
          var cross = (p1.x - p0.x) * (p2.y - p0.y) - (p1.y - p0.y) * (p2.x - p0.x);
          if (f === 0 || f === 1 || f === 2 || f === 3 || f === 4 || f === 5) {
            var avgZ = (p0.z + p1.z + p2.z + p3.z) * 0.25;
            if (avgZ > centerRot.z - 0.05 || v.isTop) {
              drawList.push({
                z: avgZ,
                pts: [p0, p1, p2, p3],
                fill: shadeColor(v.isEye, face.shade),
                stroke: v.isEye ? 'rgba(0,0,0,0.45)' : 'rgba(130,55,30,0.22)'
              });
            }
          }
        }
      }

      drawList.sort(function (a, b) { return a.z - b.z; });

      ctx.lineWidth = 1;
      for (var d = 0; d < drawList.length; d++) {
        var poly = drawList[d];
        ctx.beginPath();
        ctx.moveTo(poly.pts[0].x, poly.pts[0].y);
        ctx.lineTo(poly.pts[1].x, poly.pts[1].y);
        ctx.lineTo(poly.pts[2].x, poly.pts[2].y);
        ctx.lineTo(poly.pts[3].x, poly.pts[3].y);
        ctx.closePath();
        ctx.fillStyle = poly.fill;
        ctx.fill();
        ctx.strokeStyle = poly.stroke;
        ctx.stroke();
      }

      requestAnimationFrame(drawFrame);
    }

    requestAnimationFrame(drawFrame);
  })();
})();
