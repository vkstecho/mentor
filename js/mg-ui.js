/* FEATURE MODULE: ui
 * Edit this file for related Mentor features. See AI_INDEX.md / HOW_AI_READS.md
 */
(function (MG) {
'use strict';
// ========== Free Flexible Packaging training modules + Learning Paths + Certificates ==========

MG._moduleById = function(id) {
  return (MG.FREE_PACK_MODULES || []).find(function(m){ return m.id === id; }) || null;
};

MG.renderLearningPaths = function() {
  var host = document.getElementById('learningPaths');
  if (!host) return;
  if (MG.state && MG.state.data) MG.ensureProgressFields(MG.state.data);

  var colorMap = {
    teal: { ring: 'border-teal-300 dark:border-teal-700', bar: 'bg-teal-500', badge: 'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200', iconBg: 'bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300' },
    indigo: { ring: 'border-indigo-300 dark:border-indigo-700', bar: 'bg-indigo-500', badge: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200', iconBg: 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300' },
    orange: { ring: 'border-orange-300 dark:border-orange-700', bar: 'bg-orange-500', badge: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200', iconBg: 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300' }
  };

  host.innerHTML = (MG.LEARNING_PATHS || []).map(function(path) {
    var prog = MG.getPathProgress(path);
    var c = colorMap[path.color] || colorMap.teal;
    var steps = path.moduleIds.map(function(mid, idx) {
      var mod = MG._moduleById(mid);
      var done = MG.isModuleComplete(mid);
      var label = mod ? mod.title : mid;
      var href = mod && mod.href ? mod.href : '#';
      var cls = 'inline-flex items-center gap-1 text-[11px] ' + (done ? 'text-emerald-600 font-semibold' : 'text-slate-600 dark:text-slate-300 hover:text-teal-600 hover:underline');
      return '<a href="' + href + '" class="' + cls + '">' +
        (done ? '<i class="fas fa-circle-check"></i> ' : '<span class="opacity-60">' + (idx + 1) + '.</span> ') +
        label + '</a>';
    }).join('<span class="text-slate-300 mx-1">→</span>');

    var certBtn = prog.complete
      ? '<button type="button" data-cert-path="' + path.id + '" class="mt-2 text-xs font-bold text-amber-700 dark:text-amber-300 hover:underline"><i class="fas fa-certificate mr-1"></i>View certificate</button>'
      : '';

    return '<div class="rounded-xl border-2 ' + c.ring + ' bg-white dark:bg-slate-800 p-4 shadow-sm" data-path-id="' + path.id + '">' +
      '<div class="flex items-start gap-3 mb-2">' +
      '<div class="w-11 h-11 rounded-xl ' + c.iconBg + ' flex items-center justify-center shrink-0"><i class="fas ' + path.icon + ' text-lg"></i></div>' +
      '<div class="min-w-0 flex-1">' +
      '<div class="font-bold text-sm text-slate-800 dark:text-slate-100">' + path.title + '</div>' +
      '<div class="text-[11px] mt-0.5 ' + c.badge + ' inline-block px-1.5 py-0.5 rounded">' + path.audience + '</div>' +
      '<p class="text-xs text-slate-500 mt-1.5 leading-relaxed">' + path.desc + '</p>' +
      '</div></div>' +
      '<div class="mt-2 flex flex-wrap items-center gap-y-1">' + steps + '</div>' +
      '<div class="mt-3 flex items-center gap-3">' +
      '<div class="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">' +
      '<div class="h-full ' + c.bar + ' transition-all" style="width:' + prog.pct + '%"></div></div>' +
      '<span class="text-xs font-bold tabular-nums ' + (prog.complete ? 'text-emerald-600' : 'text-slate-600 dark:text-slate-300') + '">' + prog.done + '/' + prog.total + '</span>' +
      '</div>' +
      certBtn +
      '</div>';
  }).join('');

  host.querySelectorAll('[data-cert-path]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      MG.showCertificate({ type: 'path', refId: btn.getAttribute('data-cert-path') });
    });
  });
};

MG.renderFreePackSection = function() {
  var host = document.getElementById('freePackModules');
  if (!host) return;
  if (MG.state && MG.state.data) MG.ensureProgressFields(MG.state.data);

  var modules = (MG.FREE_PACK_MODULES || []).filter(function(m){ return !m.external; });
  var calcs = (MG.FREE_PACK_MODULES || []).filter(function(m){ return !!m.external; });

  function cardHtml(m, isCalc) {
    try {
      if (m && m.href && /met_train_pro\.html/i.test(m.href) && m.href.indexOf('from=mentor') >= 0) {
        var lg = 'en';
        try { lg = window.MentorLocale?.language() || localStorage.getItem('mentor_lang') || 'en'; } catch (e0) {}
        if (m.href.indexOf('lang=') < 0) m.href += (m.href.indexOf('?') >= 0 ? '&' : '?') + 'lang=' + encodeURIComponent(lg);
      }
    } catch (eMt) {}

    var done = !isCalc && MG.isModuleComplete(m.id);
    var target = isCalc ? ' target="_blank" rel="noopener"' : '';
    var openLabel = isCalc ? (MG.t ? MG.t('openCalculator') : 'Open calculator') : (MG.t ? MG.t('openModule') : 'Open module');
    var iconBg = isCalc ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300' : 'bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300';
    var border = done
      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-900/10'
      : (isCalc ? 'border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-800' : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800');
    var statusBadge = isCalc
      ? '<span class="text-[10px] font-bold text-amber-700 dark:text-amber-300 uppercase">Calculator</span>'
      : (done
        ? '<span class="text-[10px] font-bold text-emerald-600 uppercase"><i class="fas fa-check-circle"></i> ' + (MG.t ? MG.t('completed') : 'Completed') + '</span>'
        : '<span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-900/30 px-1.5 py-0.5 rounded uppercase">' + (MG.t ? MG.t('freeBadge') : 'Free') + '</span>');
    var actions = '';
    if (!isCalc) {
      actions = done
        ? '<button type="button" data-cert-mod="' + m.id + '" class="text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:underline"><i class="fas fa-certificate mr-0.5"></i>Certificate</button>'
        : '<button type="button" data-mark-mod="' + m.id + '" class="text-[11px] font-semibold text-teal-700 dark:text-teal-300 hover:underline"><i class="fas fa-check mr-0.5"></i>Mark complete</button>';
    }
    return '<div class="block p-3 rounded-xl border ' + border + ' hover:border-teal-500 hover:shadow transition" data-module-id="' + m.id + '">' +
      '<div class="flex items-start gap-3">' +
      '<a href="' + m.href + '"' + target + ' class="w-10 h-10 rounded-lg ' + iconBg + ' flex items-center justify-center shrink-0"><i class="fas ' + m.icon + '"></i></a>' +
      '<div class="min-w-0 flex-1">' +
      '<div class="font-semibold text-sm flex flex-wrap items-center gap-2"><a href="' + m.href + '"' + target + ' class="hover:underline">' + m.title + '</a> ' + statusBadge + '</div>' +
      '<div class="text-xs text-slate-500 mt-0.5">' + m.desc + '</div>' +
      '<div class="mt-2 flex items-center gap-3">' +
      '<a href="' + m.href + '"' + target + ' class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-teal-600"><i class="fas fa-external-link-alt mr-0.5"></i>' + openLabel + '</a>' +
      actions +
      '</div></div></div></div>';
  }

  var html = '';
  if (modules.length) {
    html += modules.map(function(m){ return cardHtml(m, false); }).join('');
  }
  if (calcs.length) {
    html += '<div class="sm:col-span-2 mt-1 mb-0 pt-2 border-t border-slate-200 dark:border-slate-700">' +
      '<div class="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300 mb-2"><i class="fas fa-calculator mr-1"></i> Packaging calculators (vkstech.com)</div></div>';
    html += calcs.map(function(m){ return cardHtml(m, true); }).join('');
  }
  host.innerHTML = html;

  host.querySelectorAll('[data-mark-mod]').forEach(function(btn) {
    btn.addEventListener('click', async function(e) {
      e.preventDefault();
      var id = btn.getAttribute('data-mark-mod');
      btn.disabled = true;
      try {
        var res = await MG.markModuleComplete(id, { source: 'self' });
        if (res && res.ok) {
          MG.showToast(res.already ? 'Already marked complete' : 'Module marked complete ✓');
          if (res.pathJustCompleted) {
            var path = (MG.LEARNING_PATHS || []).find(function(p){ return p.id === res.pathJustCompleted; });
            setTimeout(function(){
              MG.showToast('Learning path completed: ' + (path ? path.title : res.pathJustCompleted) + ' — certificate ready!');
            }, 600);
          }
          MG.renderFreePackSection();
          MG.renderLearningPaths();
        }
      } catch (error) {
        MG.showToast((error && error.message) || 'Could not save learning completion.');
      } finally {
        btn.disabled = false;
      }
    });
  });
  host.querySelectorAll('[data-cert-mod]').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      MG.showCertificate({ type: 'module', refId: btn.getAttribute('data-cert-mod') });
    });
  });

  try { MG.renderLearningPaths(); } catch (e) {}
};

/** Digital certificate modal (printable) */
MG.showCertificate = function(opts) {
  opts = opts || {};
  var data = MG.ensureProgressFields(MG.state.data || {});
  var cert = (data.certificates || []).find(function(c) {
    return c.type === opts.type && c.refId === opts.refId;
  });
  // Allow viewing even if cert object missing but progress exists
  if (!cert) {
    if (MG.isSecureDataEnabled && MG.isSecureDataEnabled()) {
      MG.showToast('No server-issued certificate was found for this completion.');
      return;
    }
    var title = opts.refId;
    var name = (data.profile && (data.profile.name || data.profile.fullName)) || 'Learner';
    if (opts.type === 'module') {
      var mod = MG._moduleById(opts.refId);
      if (!mod || !MG.isModuleComplete(opts.refId)) {
        MG.showToast('Complete the module first to unlock the certificate');
        return;
      }
      title = mod.title;
    } else if (opts.type === 'path') {
      var path = (MG.LEARNING_PATHS || []).find(function(p){ return p.id === opts.refId; });
      if (!path || !MG.getPathProgress(path).complete) {
        MG.showToast('Finish all modules in the path to unlock the certificate');
        return;
      }
      title = path.title;
    }
    cert = { type: opts.type, refId: opts.refId, title: title, name: name, issuedAt: Date.now() };
  }

  var issued = new Date(cert.issuedAt || Date.now()).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'long', year: 'numeric'
  });
  var typeLabel = cert.type === 'path' ? 'Learning Path Certificate' : 'Module Completion Certificate';
  var old = document.getElementById('certModal');
  if (old) old.remove();

  var modal = document.createElement('div');
  modal.id = 'certModal';
  modal.className = 'fixed inset-0 z-[80] flex items-center justify-center p-3 bg-black/50';
  modal.innerHTML =
    '<div class="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden">' +
    '<div class="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700">' +
    '<span class="font-bold text-sm"><i class="fas fa-certificate text-amber-500 mr-1"></i> Certificate</span>' +
    '<div class="flex gap-2">' +
    '<button type="button" id="certPrintBtn" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-600 text-white hover:bg-teal-700"><i class="fas fa-print mr-1"></i>Print</button>' +
    '<button type="button" id="certCloseBtn" class="px-2 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600">Close</button>' +
    '</div></div>' +
    '<div id="certPrintArea" class="p-6 sm:p-8 text-center bg-gradient-to-b from-amber-50 to-white dark:from-slate-800 dark:to-slate-900">' +
    '<div class="border-4 border-double border-amber-400 rounded-xl p-6 sm:p-8 relative">' +
    /* Small creative logo row: VKS Tech + Mentor */
    '<div style="display:flex;align-items:center;justify-content:center;gap:14px;margin-bottom:12px">' +
    '<img src="icons/logo-vks.png" alt="VKS Tech" width="36" height="36" style="width:36px;height:36px;object-fit:contain;border-radius:8px;background:#fff;box-shadow:0 1px 4px rgba(15,23,42,.12)" onerror="this.style.display=\'none\'" />' +
    '<div style="width:1px;height:28px;background:linear-gradient(180deg,transparent,#f59e0b,transparent)"></div>' +
    '<img src="assets/mentor-icon.jpg" alt="Mentor" width="36" height="36" style="width:36px;height:36px;object-fit:contain;border-radius:10px;box-shadow:0 1px 4px rgba(15,23,42,.12)" />' +
    '</div>' +
    '<div class="text-[10px] uppercase tracking-[0.2em] text-amber-700 dark:text-amber-300 font-bold mb-1">VKS Tech · Mentor App</div>' +
    '<div class="text-lg sm:text-xl font-black text-slate-800 dark:text-slate-100 mb-1">' + typeLabel + '</div>' +
    '<div class="w-16 h-1 bg-amber-400 mx-auto mb-4 rounded"></div>' +
    '<p class="text-xs text-slate-500 mb-1">This certifies that</p>' +
    '<div class="text-xl sm:text-2xl font-bold text-teal-700 dark:text-teal-300 mb-2">' + (cert.name || 'Learner') + '</div>' +
    '<p class="text-xs text-slate-500 mb-1">has successfully completed</p>' +
    '<div class="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">“' + (cert.title || '') + '”</div>' +
    '<p class="text-[11px] text-slate-500">Issued on ' + issued + '</p>' +
    (cert.verificationId ? '<a class="inline-block mt-2 text-[10px] text-brand-600 underline" target="_blank" rel="noopener" href="https://asia-south1-' + encodeURIComponent(window.MENTOR_FIREBASE_CONFIG && window.MENTOR_FIREBASE_CONFIG.projectId || '') + '.cloudfunctions.net/verifyCertificate?certificateId=' + encodeURIComponent(cert.verificationId) + '">Verify certificate</a>' : '') +
    '<p class="text-[10px] text-slate-400 mt-3">Flexible Packaging · Competence evidence for plant skill matrix</p>' +
    '<div class="mt-4 text-[10px] text-slate-400">vkstech.com · Mentor by VKS Tech</div>' +
    '</div></div></div>';

  document.body.appendChild(modal);
  document.getElementById('certCloseBtn').onclick = function(){ modal.remove(); };
  modal.addEventListener('click', function(e){ if (e.target === modal) modal.remove(); });
  document.getElementById('certPrintBtn').onclick = function() {
    var area = document.getElementById('certPrintArea');
    var w = window.open('', '_blank');
    if (!w) { MG.showToast('Allow pop-ups to print certificate'); return; }
    var origin = location.origin + location.pathname.replace(/\/[^/]*$/, '/');
    var logoVks = origin + 'icons/logo-vks.png';
    var logoMentor = origin + 'assets/mentor-icon.jpg';
    w.document.write('<!DOCTYPE html><html><head><title>Certificate — ' + (cert.title || '') + '</title>' +
      '<style>body{font-family:system-ui,sans-serif;margin:40px;text-align:center;}' +
      '.box{border:6px double #f59e0b;padding:40px;max-width:560px;margin:0 auto;}' +
      '.logos{display:flex;align-items:center;justify-content:center;gap:14px;margin-bottom:12px}' +
      '.logos img{width:40px;height:40px;object-fit:contain;border-radius:8px}' +
      'h1{font-size:20px;margin:8px 0;} .name{font-size:28px;color:#0f766e;font-weight:800;margin:12px 0;}' +
      '.title{font-size:18px;font-weight:700;margin:12px 0;} .meta{color:#64748b;font-size:12px;}</style></head><body>' +
      '<div class="box"><div class="logos"><img src="' + logoVks + '" alt="VKS Tech"/><img src="' + logoMentor + '" alt="Mentor"/></div>' +
      '<div class="meta">VKS TECH · MENTOR APP</div>' +
      '<h1>' + typeLabel + '</h1><p class="meta">This certifies that</p>' +
      '<div class="name">' + (cert.name || 'Learner') + '</div>' +
      '<p class="meta">has successfully completed</p>' +
      '<div class="title">“' + (cert.title || '') + '”</div>' +
      '<p class="meta">Issued on ' + issued + '</p>' +
      '<p class="meta" style="margin-top:24px">Flexible Packaging · Competence evidence</p>' +
      '<p class="meta">vkstech.com</p></div>' +
      '<script>window.onload=function(){window.print();}<\/script></body></html>');
    w.document.close();
  };
};

/** Deep-link from Man Power / external: ?openModule=id  or  ?path=id */
MG.handleMentorDeepLink = function() {
  try {
    var params = new URLSearchParams(window.location.search || '');
    var openMod = params.get('openModule') || params.get('module');
    var pathId = params.get('path') || params.get('learningPath');
    if (pathId) {
      if (typeof MG.showCategory === 'function') MG.showCategory('packaging');
      setTimeout(function() {
        var el = document.querySelector('[data-path-id="' + pathId + '"]');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('ring-2', 'ring-offset-2', 'ring-teal-500');
        }
      }, 400);
    }
    if (openMod) {
      var mod = MG._moduleById(openMod);
      if (mod && mod.href) {
        // Open module in same tab after short delay so path highlight can show
        if (typeof MG.showCategory === 'function') MG.showCategory('packaging');
        setTimeout(function() {
          window.location.href = mod.href + (mod.href.indexOf('?') >= 0 ? '&' : '?') + 'from=manpower';
        }, pathId ? 900 : 200);
      }
    }
  } catch (e) { console.warn('[Mentor] deep link', e); }
};


// ========== Theme ==========
MG.applyTheme = function(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  localStorage.setItem(MG.THEME_KEY, theme);
}

// ========== UI Helpers ==========
MG.showToast = function(msg, duration) {
  const el = MG.$('#toast');
  if (!el) return;
  el.replaceChildren(window.MentorLocale?.label(msg) || msg);
  // Long errors need more time + ensure visible above bottom browser bars
  if (duration == null) duration = String(msg || '').length > 60 ? 5500 : 2800;
  el.classList.remove('translate-y-16', 'translate-y-24', 'opacity-0');
  el.classList.add('translate-y-0', 'opacity-100');
  clearTimeout(MG._toastTimer);
  MG._toastTimer = setTimeout(() => {
    el.classList.add('translate-y-24', 'opacity-0');
    el.classList.remove('translate-y-0', 'opacity-100');
  }, duration);
}

MG.formatDate = function(ts) {
  return new Date(ts).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

MG.youtubeId = function(url) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

// ========== Category navigation (Packaging vs Career & AI) ==========
MG.showCategory = function(cat) {
  if (MG.navigate && !MG.isRenderingMentorRoute?.()) return MG.navigate(cat ? { view:'track', track:cat } : { view:'home' });
  return MG.renderCategory(cat);
};
MG.renderCategory = function(cat) {
  var picker = document.getElementById('categoryPicker');
  var secP = document.getElementById('sectionPackaging');
  var secC = document.getElementById('sectionCareer');
  var eco = document.getElementById('vksEcosystem');
  var testi = document.getElementById('mentorTestimonials');
  var homeOnly = !cat;
  if (picker) picker.classList.toggle('hidden', !!cat);
  // Home-only blocks must hide when a path is open (was leaving empty-looking home)
  if (eco) eco.classList.toggle('hidden', !!cat);
  if (testi) testi.classList.toggle('hidden', !!cat);
  var ytBox = document.getElementById('vksYoutubeShowcase');
  if (ytBox) ytBox.classList.toggle('hidden', !!cat);
  if (secP) secP.classList.toggle('hidden', cat !== 'packaging');
  if (secC) secC.classList.toggle('hidden', cat !== 'career');
  var heroBtnC = document.getElementById('m3HeroBtnCareer');
  var heroBtnP = document.getElementById('m3HeroBtnPackaging');
  if (heroBtnC) heroBtnC.classList.toggle('m3-path-active', cat === 'career');
  if (heroBtnP) heroBtnP.classList.toggle('m3-path-active', cat === 'packaging');
  if (cat === 'packaging') {
    try { MG.renderFreePackSection(); } catch (e) {}
  }
  // Ensure topic grids are filled when opening a path (without re-binding nav)
  if (cat === 'packaging' || cat === 'career') {
    try {
      var gridCareer = MG.$('#topicsGrid');
      var gridPack = document.getElementById('topicsGridPackaging');
      var need = (cat === 'career' && gridCareer && !gridCareer.children.length) ||
                 (cat === 'packaging' && gridPack && !gridPack.children.length);
      if (need && typeof MG.renderCatalog === 'function') MG.renderCatalog();
    } catch (e3) {}
  }
  // Keep catalog intro visible only on home
  var intro = document.getElementById('catalogIntro');
  if (intro) intro.classList.toggle('hidden', !!cat);
};

MG.initCategoryNav = function() {
  if (MG._categoryNavBound) return;
  MG._categoryNavBound = true;
  var bp = document.getElementById('catBtnPackaging');
  var bc = document.getElementById('catBtnCareer');
  if (bp) bp.addEventListener('click', function () { MG.showCategory('packaging'); });
  if (bc) bc.addEventListener('click', function () { MG.showCategory('career'); });
  document.querySelectorAll('.back-to-cats').forEach(function (btn) {
    btn.addEventListener('click', function () { MG.showCategory(null); });
  });
};

MG._topicHourlyRate = function(topic) {
  var trackId = (topic && topic.track) || 'career_ai';
  if (MG.requireVerifiedPricing && !MG.liveTrackSettings?.has(trackId)) return null;
  var tr = (MG.TRACKS && MG.TRACKS[trackId]) || (MG.TRACKS && MG.TRACKS.career_ai) || { hourlyRate: 699 };
  return Number(tr.hourlyRate) || 699;
};

MG._buildTopicCard = function(topic, activeData) {
  const unlocked = !!(activeData && activeData.unlocked && activeData.unlocked[topic.id]);
  const card = document.createElement('div');
  card.className = 'topic-card';
  card.dataset.id = topic.id;
  card.dataset.track = topic.track || 'career_ai';

  const local = key => MG.launchText?.(key) || key;
  const rate = MG._topicHourlyRate(topic);
  const iconsHtml = (topic.icons || []).map(ic => {
    const title = (typeof ic === 'object' && ic.title) ? ic.title : '';
    if (typeof ic === 'object' && ic.img) {
      return `<span class="logo-badge logo-badge-img" title="${title}"><img src="${ic.img}" alt="${title}" width="28" height="28"/></span>`;
    }
    const isFa = typeof ic === 'object' && ic.icon && String(ic.icon).startsWith('fa-');
    const bg = (typeof ic === 'object' && ic.bg) ? ic.bg : '#ffffff';
    const content = (typeof ic === 'object')
      ? (isFa ? `<i class="${ic.icon}"></i>` : ic.icon)
      : ic;
    return `<span class="logo-badge" title="${title}" style="background:${bg};color:#fff;">${content}</span>`;
  }).join('');

  card.innerHTML = `
    <div class="card-banner" style="background:${topic.gradient}">
      ${iconsHtml}
      <span class="status-badge ${unlocked ? 'status-unlocked' : 'status-locked'}" ${unlocked ? '' : 'data-catalog-rate="' + (topic.track || 'career_ai') + '"'}>
        ${unlocked ? local('✓ Unlocked') : rate ? '₹' + Math.round(rate / 4).toLocaleString('en-IN') + ' / ' + local('15 min') : local('See live price')}
      </span>
    </div>
    <div class="card-body">
      <p class="text-xs text-slate-500 dark:text-slate-400">${MG.esc(MG.topicGroup?.(topic) || '')}</p>
      <h3 class="font-bold text-sm sm:text-[15px] leading-snug mb-1.5">${MG.esc(MG.topicTitle?.(topic) || topic.title)}</h3>
      <p class="text-xs text-slate-500 dark:text-slate-400 mb-2.5">${MG.esc(MG.topicSummary?.(topic) || topic.hook)}</p>
      <div class="ml-topic-scope text-xs">
        <span>${MG.esc(local(topic.track === 'packaging' ? 'For production and process teams' : 'For students and working professionals'))}</span>
        <span>${MG.esc(local('Guided practice'))} · ${MG.esc(local('Start with one focused question in 15 minutes.'))}</span>
      </div>
      <div class="flex gap-2">
        ${unlocked
          ? `<button class="flex-1 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold enter-ws-btn">
               <i class="fas fa-door-open mr-1"></i> ${local('Enter Workspace')}
             </button>`
          : `<button class="flex-1 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold book-btn">
               <i class="fas fa-calendar-check mr-1"></i> ${MG.t ? MG.t("bookPaid") : "Book paid 1:1"}
             </button>`
        }
      </div>
      ${MG.navigate ? '<button type="button" class="topic-detail-btn text-sm underline">' + (MG.launchText?.('Topic details') || 'Topic details') + '</button>' : ''}
    </div>
  `;

  card.querySelectorAll('.book-btn').forEach(btn => {
    if (MG.topicForNewBooking?.(topic.id) === false) { btn.remove(); return; }
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (MG.navigate && MG.SECURE_BOOKINGS_ENABLED) MG.navigate({ view:'book', topic:topic.id });
      else MG.openBooking(topic.id);
    });
  });
  const preview = MG.learningPreviewForTopic?.(topic.id);
  if (preview && MG.navigate) {
    const learn = document.createElement('button');
    learn.type = 'button';
    learn.className = 'mw-button';
    learn.textContent = local('Free preview');
    learn.addEventListener('click',event => {
      event.stopPropagation();
      MG.navigate({ view:'lesson', lesson:preview });
    });
    card.querySelector('.card-body')?.append(learn);
  }
  const bookmark = MG.learningSaveButton?.(topic);
  if (bookmark) card.querySelector('.card-body')?.append(bookmark);
  const enterBtn = card.querySelector('.enter-ws-btn');
  card.querySelector('.topic-detail-btn')?.addEventListener('click', event => {
    event.stopPropagation();
    MG.navigate({ view:'topic', topic:topic.id });
  });
  if (enterBtn) {
    enterBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      MG.openWorkspace(topic.id);
    });
  }
  if (MG.navigate) card.addEventListener('click', () => MG.navigate({ view:'topic', topic:topic.id }));
  else if (unlocked) card.addEventListener('click', () => MG.openWorkspace(topic.id));
  return card;
};

// ========== Render Catalog ==========
MG.renderCatalog = function() {
  const gridCareer = MG.$('#topicsGrid');
  const gridPack = document.getElementById('topicsGridPackaging');
  const activeData = MG.state.data || { unlocked: {} };

  if (MG.renderLearningCatalogue) {
    MG.renderLearningCatalogue(gridCareer,'career_ai',activeData);
    MG.renderLearningCatalogue(gridPack,'packaging',activeData);
  } else {
    for (const grid of [gridCareer,gridPack]) grid?.replaceChildren();
    for (const topic of MG.TOPICS || []) {
      if (MG.topicForNewBooking?.(topic.id) === false && !activeData.unlocked?.[topic.id]) continue;
      const grid = topic.track === 'packaging' ? gridPack : gridCareer;
      grid?.append(MG._buildTopicCard(topic,activeData));
    }
  }
  try { MG.renderFreePackSection(); } catch (e) {}
  try { MG.initCategoryNav(); } catch (e2) {}
  try { MG.initFastBooking(); } catch (e5) {}
}

// ========== In-app testimonials (GitHub shared library) ==========
MG.loadMentorTestimonials = async function () {
  var host = document.getElementById('mentorTestimonialsScroll');
  if (!host) return;
  var RAW = 'https://raw.githubusercontent.com/vkstecho/manpower/main/testimonials/';
  var CDN = 'https://cdn.jsdelivr.net/gh/vkstecho/manpower@main/testimonials/';
  var urls = [RAW + 'htmls/testimonials.html', CDN + 'htmls/testimonials.html'];
  var imgBase = [
    'https://cdn.jsdelivr.net/gh/vkstecho/manpower@main/testimonials/Images/',
    RAW + 'Images/'
  ];

  function starsHtml(rating) {
    var r = Math.max(0, Math.min(5, Number(rating) || 0));
    var full = Math.floor(r);
    var half = (r - full) >= 0.25;
    var html = '';
    for (var i = 1; i <= 5; i++) {
      if (i <= full) html += '<i class="fas fa-star text-amber-400 text-[10px]"></i>';
      else if (i === full + 1 && half) html += '<i class="fas fa-star-half-alt text-amber-400 text-[10px]"></i>';
      else html += '<i class="far fa-star text-slate-300 text-[10px]"></i>';
    }
    return html;
  }

  function avatarUrl(folder) {
    if (!folder || folder === 'placeholder') return '';
    return imgBase[0] + encodeURIComponent(folder) + '/avatar.jpg';
  }

  function parseList(html) {
    var m = html.match(/const\s+TESTIMONIALS\s*=\s*(\[[\s\S]*?\]);/);
    if (!m) m = html.match(/var\s+TESTIMONIALS\s*=\s*(\[[\s\S]*?\]);/);
    if (!m) return null;
    try {
      // eslint-disable-next-line no-new-func
      return (new Function('return (' + m[1] + ')'))();
    } catch (e) {
      return null;
    }
  }

  var list = null;
  for (var i = 0; i < urls.length && !list; i++) {
    try {
      var res = await fetch(urls[i], { cache: 'force-cache' });
      if (!res.ok) continue;
      list = parseList(await res.text());
    } catch (e) {}
  }
  if (!list || !list.length) {
    host.innerHTML = '<div class="shrink-0 min-w-[260px] p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 mentor-t-card">' +
      '<div class="text-amber-400 text-[10px] mb-2">★★★★★</div>' +
      '<p class="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">"Mentor sessions helped structure plant problem-solving — capacity, yield and OD issues with clear next steps."</p>' +
      '<div class="mt-3 text-xs font-bold text-slate-900 dark:text-white">Plant engineer</div>' +
      '<div class="text-[10px] text-slate-400">Flexible packaging · sample</div></div>' +
      '<div class="shrink-0 min-w-[260px] p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 mentor-t-card">' +
      '<div class="text-amber-400 text-[10px] mb-2">★★★★☆</div>' +
      '<p class="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">"Career & AI track: practical Excel + AI workflow guidance. Clear homework after each hour."</p>' +
      '<div class="mt-3 text-xs font-bold text-slate-900 dark:text-white">Working professional</div>' +
      '<div class="text-[10px] text-slate-400">Career & AI · sample</div></div>';
    if (avgEl) avgEl.textContent = '4.8';
    if (cntEl) cntEl.textContent = '2+';
    return;
  }

  // Skip pure founder featured as first, show mix; limit 10 for horizontal scroll
  var items = list.filter(function (t) { return t && t.quote; });
  var sum = 0;
  items.forEach(function (t) { sum += Number(t.stars) || 0; });
  var avg = items.length ? (Math.round((sum / items.length) * 10) / 10) : 0;
  var avgEl = document.getElementById('mentorTestAvg');
  var cntEl = document.getElementById('mentorTestCount');
  if (avgEl) avgEl.textContent = avg.toFixed(1);
  if (cntEl) cntEl.textContent = String(items.length);

  host.innerHTML = items.map(function (t) {
    var av = avatarUrl(t.imageFolder);
    var initial = (t.name || '?').charAt(0).toUpperCase();
    var avHtml = av
      ? '<img src="' + av + '" alt="" class="w-9 h-9 rounded-full object-cover bg-slate-200" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'"/><span class="hidden w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-indigo-700 text-white text-xs font-bold items-center justify-center">' + initial + '</span>'
      : '<span class="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-indigo-700 text-white text-xs font-bold flex items-center justify-center">' + initial + '</span>';
    var quote = String(t.quote || '').replace(/</g, '&lt;');
    if (quote.length > 160) quote = quote.slice(0, 157) + '…';
    return (
      '<article class="mentor-t-card shrink-0 w-[85%] sm:w-72 snap-start p-4 rounded-2xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-800/80 shadow-sm">' +
        '<div class="flex items-center gap-1 mb-2">' + starsHtml(t.stars) + '</div>' +
        '<p class="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed mb-3">“' + quote + '”</p>' +
        '<div class="flex items-center gap-2.5 mt-auto">' +
          '<div class="relative shrink-0">' + avHtml + '</div>' +
          '<div class="min-w-0">' +
            '<div class="text-xs font-bold text-slate-900 dark:text-white truncate">' + String(t.name || '').replace(/</g, '&lt;') + '</div>' +
            '<div class="text-[10px] text-slate-500 truncate">' + String(t.role || '').replace(/</g, '&lt;') + (t.plant ? ' · ' + String(t.plant).replace(/</g, '&lt;') : '') + '</div>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }).join('');
};



// ========== YouTube Channel Showcase (VKS Tech (@vkstechpro)) ==========
MG.loadYoutubeShowcase = async function () {
  var host = document.getElementById('ytShowcaseScroll');
  if (!host || MG._ytLoaded) return;
  MG._ytLoaded = true;

  var tabV = document.getElementById('ytTabVideos');
  var tabP = document.getElementById('ytTabPlaylists');
  var playerWrap = document.getElementById('ytShowcasePlayerWrap');
  var playerTitle = document.getElementById('ytShowcasePlayerTitle');
  var iframe = document.getElementById('ytShowcaseIframe');
  var closeBtn = document.getElementById('ytShowcasePlayerClose');

  if (closeBtn && !closeBtn._bound) {
    closeBtn._bound = true;
    closeBtn.addEventListener('click', function () {
      if (iframe) iframe.src = '';
      if (playerWrap) playerWrap.classList.add('hidden');
    });
  }

  var data = { videos: [], playlists: [] };
  try {
    if (window.MentorFB && typeof window.MentorFB.callSecure === 'function') {
      data = await window.MentorFB.callSecure('getYoutubeShowcase', {});
    }
  } catch (e) {
    console.warn('[YouTube Showcase]', e);
  }

  var mode = 'videos';
  function playEmbed(src, title) {
    if (!playerWrap || !iframe) return;
    if (playerTitle) playerTitle.textContent = title || 'VKS Tech (@vkstechpro)';
    iframe.src = src;
    playerWrap.classList.remove('hidden');
    playerWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderList() {
    var items = mode === 'playlists' ? (data.playlists || []) : (data.videos || []);
    if (!items.length) {
      host.innerHTML = '<a href="https://www.youtube.com/@vkstechpro" target="_blank" rel="noopener" class="p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-red-600">Open VKS Tech (@vkstechpro) on YouTube →</a>';
      return;
    }
    host.innerHTML = items.map(function (it) {
      var safeTitle = String(it.title || '').replace(/</g, '&lt;').replace(/"/g, '&quot;');
      var badge = mode === 'playlists'
        ? '<span class="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-bold"><i class="fas fa-list mr-1"></i>' + (it.count || 0) + ' videos</span>'
        : '<span class="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-full bg-red-600/95 text-white flex items-center justify-center text-[10px] shadow"><i class="fas fa-play"></i></span>';
      return (
        '<button type="button" data-yt-id="' + it.id + '" data-yt-title="' + safeTitle + '" class="shrink-0 w-56 sm:w-64 snap-start text-left rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 overflow-hidden hover:border-red-400 transition group">' +
          '<div class="relative aspect-video bg-slate-900 overflow-hidden">' +
            '<img src="' + it.thumb + '" alt="" class="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />' +
            badge +
          '</div>' +
          '<div class="p-2.5">' +
            '<div class="text-xs font-bold text-slate-800 dark:text-slate-100 line-clamp-2 leading-snug">' + safeTitle + '</div>' +
          '</div>' +
        '</button>'
      );
    }).join('');

    host.querySelectorAll('[data-yt-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-yt-id');
        var title = btn.getAttribute('data-yt-title');
        var embedUrl = mode === 'playlists'
          ? 'https://www.youtube.com/embed/videoseries?list=' + encodeURIComponent(id) + '&autoplay=1'
          : 'https://www.youtube.com/embed/' + encodeURIComponent(id) + '?autoplay=1';
        playEmbed(embedUrl, title);
      });
    });
  }

  if (tabV && !tabV._bound) {
    tabV._bound = true;
    tabV.addEventListener('click', function () {
      mode = 'videos';
      tabV.className = 'px-2.5 py-1 rounded-lg text-xs font-bold bg-red-600 text-white';
      if (tabP) tabP.className = 'px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200';
      renderList();
    });
  }
  if (tabP && !tabP._bound) {
    tabP._bound = true;
    tabP.addEventListener('click', function () {
      mode = 'playlists';
      tabP.className = 'px-2.5 py-1 rounded-lg text-xs font-bold bg-red-600 text-white';
      if (tabV) tabV.className = 'px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200';
      renderList();
    });
  }

  renderList();
};


// ========== Fast Booking (15m / 30m / 1h / 3h / 5h) ==========
MG.initFastBooking = function () {
  var toggleBtn = document.getElementById('m3FastBookToggleBtn');
  var card = document.getElementById('fastBookingCard');
  var closeBtn = document.getElementById('fastBookCloseBtn');
  var durSel = document.getElementById('fbDurationSelect');
  var trackSel = document.getElementById('fbTrackSelect');
  const topicSel=document.getElementById('fbTopicSelect');
  var probInput = document.getElementById('fbProblemInput');
  var noteInput = document.getElementById('fbPrepNote');
  var priceEl = document.getElementById('fbCalculatedPrice');
  var review = document.getElementById('fbReviewLine');
  var discEl = document.getElementById('fbDiscountNote');
  var payBtn = document.getElementById('fbPayNowBtn');

  if (!card || !durSel || !trackSel) return;
  let draftKey = '', draftOwner = '', bookingTopic = '', freshFastBooking = false, step = 1;
  const nextBtn = document.getElementById('fbNextBtn');
  const heading = document.getElementById('fbStepTitle');
  const tx = key => MG.launchText?.(key) || key;
  const preferenceKey = uid => 'mentor-booking-preference:' + uid;
  const readBookingPreference = uid => {
    if (!uid) return {};
    try { return JSON.parse(localStorage.getItem(preferenceKey(uid)) || '{}') || {}; } catch { return {}; }
  };
  MG.openFastBooking = () => {
    const owner = window.MentorFB?.auth?.currentUser?.uid;
    const { track } = readBookingPreference(owner);
    freshFastBooking = true;
    MG.clearCheckoutSelection?.();
    MG.navigate({ view:'book', track });
    return true;
  };
  const picker = MG.createAppointmentPicker?.(document.getElementById('fastAppointmentPicker'), () => Number(durSel.value), { onSelection: () => { saveDraft(); if (step===3) refreshLabels(); }, compact:true });

  function showStep(value, focus=true) {
    step=value;
    const names=['Session details','Date and time','Review and pay'];
    heading.textContent=String(step)+' / 3 · '+tx(names[step-1]);
    heading.setAttribute('aria-live','polite');
    card.querySelectorAll('[data-fb-step]').forEach(panel=>{ panel.hidden=Number(panel.dataset.fbStep)!==step; });
    nextBtn.hidden=step===3;
    payBtn.hidden=step!==3;
    nextBtn.textContent=tx(step===1?'Choose a time':'Review session');
    if (step===2) void picker?.refresh();
    if (step===3) refreshLabels();
    MG.renderCheckoutStatus?.();
    if (focus) heading.focus();
  }
  function chooseTopic(preferred='') {
    const track=trackSel.value;
    const topics=(MG.TOPICS || []).filter(topic=>topic.track===track && MG.topicForNewBooking?.(topic.id)!==false);
    topicSel.replaceChildren(...topics.map(topic=>new Option(MG.topicTitle?.(topic) || topic.title,topic.id)));
    const selected=MG.getBookingTopicId(track,preferred);
    if (!topics.some(topic=>topic.id===selected)) topicSel.add(new Option(tx('Session topic'),selected));
    topicSel.value=selected;
    bookingTopic=selected;
  }
  function saveDraft() {
    if (!draftKey || draftOwner !== window.MentorFB?.auth?.currentUser?.uid) return;
    try { sessionStorage.setItem(draftKey, JSON.stringify({ track:trackSel.value, duration:durSel.value, topic:topicSel.value,
      problem:probInput?.value || '', note:noteInput?.value || '', slot:picker?.getSelection() || null, step })); } catch {}
  }

  function calcAmount(trackId, hours) {
    if (MG.requireVerifiedPricing && !MG.liveTrackSettings?.has(trackId)) return null;
    const track = MG.TRACKS[trackId];
    const hourlyRate = Number(track?.hourlyRate);
    const disc = hours < 1 ? 0 : Number(track?.packageDisc?.[hours]);
    if (![0.25, 0.5, 1, 3, 5].includes(hours) || !Number.isInteger(hourlyRate) || hourlyRate < 1 ||
        !Number.isFinite(disc) || disc < 0 || disc > 50) return null;
    return { amount: Math.max(1, Math.round(hourlyRate * hours * (1 - disc / 100))), disc, hourlyRate };
  }

  function refreshLabels() {
    const tx = key => MG.launchText?.(key) || key;
    var trackId = trackSel.value || 'career_ai';
    var labels = [
      { val: '0.25', text: '15 Minutes (Quick Doubt)' },
      { val: '0.5', text: '30 Minutes (Focused Problem Solving)' },
      { val: '1', text: '1 Hour (Deep Learning)' },
      { val: '3', text: '3 Hours (Intensive Learning)' },
      { val: '5', text: '5 Hours (Mastery Pack)' }
    ];
    Array.from(durSel.options).forEach(function (opt, idx) {
      var info = labels[idx];
      if (!info) return;
      var res = calcAmount(trackId, Number(info.val));
      const title = MG.launchText?.(info.text) || info.text;
      opt.textContent = res ? title + ' — ₹' + res.amount.toLocaleString('en-IN') : title;
    });

    var currentRes = calcAmount(trackId, Number(durSel.value));
    if (review) {
      const name = MG.TRACKS?.[trackId]?.name || trackId;
      const slot=picker?.getSelection();
      const duration=Number(durSel.value);
      review.textContent = [topicSel.selectedOptions[0]?.textContent || tx(name),
        MG.formatBookingDuration(duration),slot && MG.formatAppointment(slot,slot+duration*3600000),
        probInput?.value.trim()].filter(Boolean).join(' · ');
    }
    if (priceEl) priceEl.textContent = currentRes ? '₹' + currentRes.amount.toLocaleString('en-IN') : '—';
    if (discEl) {
      discEl.textContent = !currentRes ? tx('Live price unavailable. Confirm the server price before paying.') : currentRes.disc > 0
        ? tx('Estimate') + ' · ' + currentRes.disc + '% ' + tx('package discount')
        : tx('Estimate') + ' · ' + tx('Base rate') + ' ₹' + currentRes.hourlyRate.toLocaleString('en-IN') + ' / ' + tx('hour');
    }
  }

  if (!card._bound) {
    card._bound = true;
    const refreshVisiblePricing = () => {
      if (payBtn?.getAttribute('aria-busy') !== 'true') {
        refreshLabels();
        if (!card.classList.contains('hidden')) showStep(step,false);
      }
    };
    document.addEventListener?.('mentor-rates-updated', refreshVisiblePricing);
    document.addEventListener?.('mentor-language-changed', refreshVisiblePricing);
    MG.showBookingRoute = route => {
      const owner = window.MentorFB?.auth?.currentUser?.uid;
      const key = 'mentor-booking-draft:' + owner + ':' + (route.topic || route.track);
      if (key !== draftKey || freshFastBooking) {
        const fresh = freshFastBooking;
        freshFastBooking = false;
        let saved;
        if (owner && !fresh) try { saved = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch {}
        draftKey = owner ? key : '';
        draftOwner = owner;
        trackSel.value = ['career_ai','packaging'].includes(saved?.track) ? saved.track : route.track;
        chooseTopic(saved?.topic || route.topic);
        const duration = saved?.duration || (!route.topic ? readBookingPreference(owner).duration : '');
        durSel.value = ['0.25','0.5','1','3','5'].includes(duration) ? duration : '1';
        if (fresh) picker?.clear();
        if (probInput) probInput.value = typeof saved?.problem === 'string' ? saved.problem.slice(0,160)
          : (() => { const topic = MG.TOPICS?.find(item => item.id === route.topic);
            return topic ? (MG.topicTitle?.(topic) || topic.title).slice(0,160) : ''; })();
        if (noteInput) noteInput.value = typeof saved?.note === 'string' ? saved.note.slice(0,500) : '';
        if (saved?.slot) void picker?.restore(saved.slot);
        else picker?.clear();
        showStep(saved?.step===3 && saved?.slot ? 3 : saved?.step===2 ? 2 : 1,false);
      } else if (step===2) void picker?.refresh();
      refreshLabels();
      MG.renderCheckoutStatus?.();
    };
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        if (MG.navigate) { MG.navigate({ view:'book' }); return; }
        if (typeof MG.showCategory === 'function') MG.showCategory(null);
        card.classList.toggle('hidden');
        if (!card.classList.contains('hidden')) {
          refreshLabels();
          picker?.refresh();
          card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        if (step>1 && !payBtn.disabled) { showStep(step-1); saveDraft(); return; }
        if (MG.navigate) {
          const route = MG.currentMentorRoute();
          MG.navigate(route.topic ? { view:'topic', topic:route.topic } : { view:'home' });
          return;
        }
        card.classList.add('hidden');
      });
    }
    nextBtn.addEventListener('click',()=>{
      if (step===1 && !probInput.value.trim()) {
        MG.showToast(tx('Please describe your problem briefly before paying'));
        probInput.focus(); return;
      }
      if (step===2 && !picker?.getSelection()) {
        MG.showToast(tx('Select an available appointment before payment.'));
        return;
      }
      showStep(step+1); saveDraft();
    });
    const payLabel = 'Open secure checkout';
    payBtn.textContent=tx(payLabel);
    function refreshForm() {
      refreshLabels();
      if (payBtn && !payBtn.disabled) payBtn.textContent = tx(payLabel);
    }
    function rememberBookingPreference() {
      if (!draftOwner || draftOwner !== window.MentorFB?.auth?.currentUser?.uid) return;
      try { localStorage.setItem(preferenceKey(draftOwner),JSON.stringify({track:trackSel.value,duration:durSel.value})); } catch {}
    }
    durSel.addEventListener('change', () => { picker?.clear(); refreshForm(); saveDraft(); rememberBookingPreference(); });
    trackSel.addEventListener('change', () => { chooseTopic(); refreshForm(); saveDraft(); rememberBookingPreference(); });
    topicSel.addEventListener('change',()=>{ bookingTopic=topicSel.value; saveDraft(); });
    probInput?.addEventListener('input', () => { saveDraft(); if (payBtn && !payBtn.disabled) payBtn.textContent = tx(payLabel); });
    noteInput?.addEventListener('input', saveDraft);

    if (payBtn) {
      payBtn.addEventListener('click', async function () {
        if (payBtn.disabled) return;
        var trackId = trackSel.value;
        var hours = Number(durSel.value);
        var problem = (probInput && probInput.value || '').trim();
        if (!problem) {
          MG.showToast('Please describe your problem briefly before paying');
          if (probInput) probInput.focus();
          return;
        }
        var topicId = MG.getBookingTopicId(trackId, bookingTopic);
        var res = calcAmount(trackId, hours);
        const appointmentStart = picker?.getSelection();
        if (!appointmentStart) {
          MG.showToast('Select an available appointment before payment.');
          return;
        }
        const controls = [payBtn, durSel, trackSel, topicSel, probInput, noteInput].filter(Boolean);
        controls.forEach(control => { control.disabled = true; });
        picker.busy(true);
        payBtn.setAttribute('aria-busy', 'true');
        try {
          await MG.startSecureRazorpayBooking({ track: trackId, topic: problem, topicId, hours, amount: res?.amount,
            appointmentStart, preparationNote:noteInput?.value }, {
            onProgress: message => { payBtn.textContent = message; },
            onAppointment: appointment => picker.setHold(appointment),
            onPrice(amount, booking) {
              if (priceEl) priceEl.textContent = '₹' + amount.toLocaleString('en-IN');
              if (discEl) discEl.textContent = booking?.discountPct > 0 ? 'Confirmed · ' + booking.discountPct + '% package discount' : 'Confirmed fee';
            },
            onPaid() {
              picker.clear();
              if (probInput) probInput.value = '';
              if (noteInput) noteInput.value = '';
              if (draftKey) try { sessionStorage.removeItem(draftKey); } catch {}
            }
          });
        } finally {
          controls.forEach(control => { control.disabled = false; });
          picker.busy(false);
          payBtn.removeAttribute('aria-busy');
          payBtn.textContent = tx(payLabel);
          MG.renderCheckoutStatus?.();
        }
      });
    }
  }

  refreshLabels();
};

})(window.MG = window.MG || {});
