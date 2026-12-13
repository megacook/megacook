/* megacook.si home page. No network requests here, no storage beyond one sizer choice. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- copy helper ---- */
  function copyText(text, done) {
    function fallback() {
      var t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(t); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else { fallback(); }
  }
  window.mcCopy = copyText;

  /* ---- install box ---- */
  var TOOLS = {
    claude:  ['/plugin install megacook --marketplace megacook/megacook', 'Paste it into Claude Code.'],
    codex:   ['npx skills add megacook/megacook -g -a codex', 'Run it in your terminal.'],
    grok:    ['npx skills add megacook/megacook -g -a grok -a cursor', 'Run it in your terminal. Grok Build is the new name for Cursor.'],
    antigravity: ['npx skills add megacook/megacook -g -a antigravity', 'Run it in your terminal. Antigravity replaced Gemini CLI.'],
    copilot: ['gh skill install megacook/megacook megacook --scope user', 'Run it in your terminal.'],
    more:    ['npx skills add megacook/megacook -g', 'Run it in your terminal. It asks which tools to install for.']
  };
  var cmd = $('cmd'), where = $('where'), go = $('go'), say = $('say'), copyBtn = $('copy');
  var tabs = [].slice.call(document.querySelectorAll('.console .tab'));
  function pick(tab) {
    tabs.forEach(function (o) { o.setAttribute('aria-selected', o === tab ? 'true' : 'false'); o.tabIndex = o === tab ? 0 : -1; });
    var d = TOOLS[tab.getAttribute('data-tool')]; cmd.textContent = d[0]; where.textContent = d[1];
  }
  tabs.forEach(function (t, i) {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!n) return;
      var next = tabs[(i + n + tabs.length) % tabs.length]; pick(next); next.focus(); e.preventDefault();
    });
  });
  function flash(btn, label, original, ok) {
    label.textContent = ok ? 'Copied' : 'Select and copy it';
    btn.classList.add('done');
    if (say) say.textContent = ok ? 'Copied to clipboard.' : 'Could not copy. Select the text and copy it yourself.';
    setTimeout(function () { label.textContent = original; btn.classList.remove('done'); }, 1500);
  }
  if (copyBtn) copyBtn.addEventListener('click', function () {
    copyText(cmd.textContent, function (ok) { flash(copyBtn, go, 'Copy install command', ok); });
  });
  var cp = $('copy-paste');
  if (cp) cp.addEventListener('click', function () {
    copyText($('paste').textContent, function (ok) { flash(cp, cp, 'Copy the chat block', ok); });
  });

  /* ---- scripted display: examples, not live ---- */
  var SCRIPTS = {
    megacook: ['MEGACOOK THE FUCK OUT OF IT', ['Save point made. Cooking 3 versions,', 'each in its own copy.', '...', 'All 3 ran. Kept the best one.', '10 checks passed, 0 failed, 2 not run.']],
    swarm: ['SWARM IT', ['Save point made. Swarming with 3 agents:', 'about page, shop page, contact page.', '...', '3 of 3 merged. Opened every page.', '6 checks passed, 0 failed, 0 not run.']],
    swarmhard: ['SWARM IT HARD', ['Save point made. Swarming with 8 agents,', 'the most your tier allows.', '...', '7 of 8 merged. 1 did not run, so it', 'stays out. Say "back to work" to retry it.']],
    lockin: ['LOCK IN', ['Booted it. Ran the tests.', '...', 'Checked: starts, saves, loads, 14 tests.', 'Not checked: mobile layout.', '1 test failed: high score resets on reload.']],
    nomistakes: ['STOP TELLING ME IT WORKS. MAKE NO MISTAKES', ['Running it instead of guessing.', '...', 'It does not work yet: the save button', 'throws an error. Fixing that first,', 'then running it again.']],
    backtowork: ['WHY IS NOBODY WORKING', ['4 tasks. 2 done, 1 running, 1 stalled.', 'Stalled: the map, waiting on nothing.', '...', 'Restarted the map. Back to work.']]
  };
  var log = $('log'), timer = null;
  function line(text, cls) { var s = document.createElement('span'); if (cls) s.className = cls; s.textContent = text; return s; }
  function play(key) {
    var sc = SCRIPTS[key]; if (!sc || !log) return;
    clearTimeout(timer); log.textContent = '';
    log.appendChild(line('> ' + sc[0], 'u'));
    var i = 0;
    (function next() {
      if (i >= sc[1].length) return;
      var t = sc[1][i++];
      log.appendChild(document.createTextNode('\n'));
      log.appendChild(line(t, t === '...' ? 'd' : ''));
      if (reduce) next(); else timer = setTimeout(next, t === '...' ? 650 : 260);
    })();
  }
  [].slice.call(document.querySelectorAll('.spell[data-spell]')).forEach(function (b, _, all) {
    b.addEventListener('click', function () {
      all.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      play(b.getAttribute('data-spell'));
    });
  });

  /* ---- calculator ---- */
  var data = window.MC_PLANS, toolSel = $('s-tool'), planSel = $('s-plan');
  var SIZES = {
    broke:  ['Broke', '2, one after another', '1 to 2'],
    mid:    ['Mid', '3', 'up to 4'],
    loaded: ['Loaded', '5', 'up to 8']
  };
  function opt(sel, value, label) { var o = document.createElement('option'); o.value = value; o.textContent = label; sel.appendChild(o); }
  function showPlan() {
    var tool = data.tools[toolSel.value], p = tool.plans[planSel.value], s = SIZES[p.tier];
    $('s-tier').textContent = s[0]; $('s-versions').textContent = s[1]; $('s-agents').textContent = s[2];
    $('s-price').textContent = p.price; $('s-limits').textContent = p.limits || 'Not published.';
    var note = $('s-note'); note.hidden = !p.note; note.textContent = p.note || '';
    var src = $('s-src'); src.href = p.source || tool.source; $('s-date').textContent = data.verified;
    $('s-say').textContent = 'switch to ' + p.tier;
    try { sessionStorage.setItem('mc-sizer', toolSel.value + '|' + planSel.value); } catch (e) {}
  }
  function fillPlans(keep) {
    planSel.textContent = '';
    data.tools[toolSel.value].plans.forEach(function (p, i) { opt(planSel, i, p.name + ' (' + p.price + ')'); });
    if (keep != null && planSel.options[keep]) planSel.value = keep;
    showPlan();
  }
  if (data && toolSel && planSel) {
    data.tools.forEach(function (t, i) { opt(toolSel, i, t.name); });
    var saved = null; try { saved = (sessionStorage.getItem('mc-sizer') || '').split('|'); } catch (e) {}
    if (saved && data.tools[saved[0]]) toolSel.value = saved[0];
    fillPlans(saved && saved[1] ? saved[1] : 1);
    toolSel.addEventListener('change', function () { fillPlans(null); });
    planSel.addEventListener('change', showPlan);
  }
})();
