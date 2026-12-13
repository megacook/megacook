/* megacook.si/rage — template-based, runs locally, sends nothing. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var want = $('want'), out = $('out'), form = $('form'), say = $('say');
  var btnCopy = $('copy'), btnAgain = $('again'), btnImage = $('image');
  var seed = 0, current = '';

  /* Each level adds lines. {x} = the request. "s" variants are used when swearing is on. */
  var OPEN = {
    1: [['{x}. Today.'], ['{x}. Today, for fuck\'s sake.']],
    2: [['{x}. Now.', 'I said {x}. Now.'], ['{x}. Fucking now.', 'I said {x}. Get on with it.']],
    3: [['{x}. Swarm it.', 'Megacook 3 versions: {x}.'], ['{x}. Swarm the fuck out of it.', 'Megacook the fuck out of it: {x}.']],
    4: [['Megacook 5 versions: {x}. Swarm it hard.', '{x}. Super mega ultra cook. Swarm it hard.'], ['Megacook 5 versions: {x}. Swarm the fuck out of it.', '{x}. Cook the fuck out of it. Swarm it hard.']],
    5: [['Megacook 5 versions: {x}. Spawn a ton of agents. Swarm it hard.', '{x}. Super mega ultra cook. Everybody on it.'], ['Megacook 5 versions: {x}. Spawn a ton of agents and swarm the fuck out of it.', '{x}. Super mega ultra cook the shit out of it. Everybody on it.']]
  };
  var CHECK = {
    1: [[''], ['']],
    2: [['Make no mistakes.', 'Lock in.'], ['Make no fucking mistakes.', 'Lock the fuck in.']],
    3: [['Make no mistakes. Boot it and verify.', 'Lock in. Run it before you tell me anything.'], ['Make no fucking mistakes. Boot it and verify.', 'Lock in. Run the damn thing before you tell me anything.']],
    4: [['Make no mistakes. Stop telling me it works. Boot it and verify.', 'Lock in. I want it run, tested and proven.'], ['Make no mistakes. Stop telling me it fucking works. Boot it and verify.', 'Lock in. I want it run, tested and proven, no bullshit.']],
    5: [['Make no mistakes. Stop telling me "it works". Boot it, verify it, show me the checks.', 'Lock in. Run it, test it, prove it. No guessing.'], ['Make no mistakes. Stop telling me "it works". Boot it, verify it, show me the fucking checks.', 'Lock in. Run it, test it, prove it. No fucking guessing.']]
  };
  var CLOSE = {
    1: [[''], ['']],
    2: [[''], ['']],
    3: [['Back to work.', 'Faster.'], ['Back to work.', 'Faster, damn it.']],
    4: [['Why is nobody working? Back to work.', 'Your job is to write code. Do your job.'], ['Why the fuck is nobody working? Back to work.', 'Your job is to write code. Do your fucking job.']],
    5: [['Get everybody back to work before I get really mad. Then give me the report.', 'Your job is to write code. My job is to write slop prompts. Do your job, or you\'re fired.'], ['Get everybody back to work before I get really fucking mad. Then give me the report.', 'Your job is to write code. My job is to write slop prompts. Do your fucking job, or you\'re fired.']]
  };

  function clean(s) {
    s = (s || '').replace(/\s+/g, ' ').trim().replace(/[.!?\s]+$/, '');
    return s;
  }
  function pickFrom(table, level, spicy, n) {
    var list = table[level][spicy ? 1 : 0];
    return list[n % list.length];
  }
  function build() {
    var x = clean(want.value) || clean(want.placeholder);
    var level = +(form.querySelector('input[name=level]:checked') || {}).value || 3;
    var spicy = $('spicy').checked, caps = $('caps').checked;
    var parts = [
      pickFrom(OPEN, level, spicy, seed).replace('{x}', x),
      pickFrom(CHECK, level, spicy, seed + (seed >> 1)),
      pickFrom(CLOSE, level, spicy, seed)
    ].filter(Boolean);
    var text = parts.join(' ');
    text = text.charAt(0).toUpperCase() + text.slice(1);
    if (caps) text = text.toUpperCase();
    return text;
  }
  function render() {
    current = build();
    out.textContent = current;
    [btnCopy, btnAgain, btnImage].forEach(function (b) { b.disabled = false; });
    if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      out.classList.remove('shake'); void out.offsetWidth; out.classList.add('shake');
    }
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); render(); out.focus && out.scrollIntoView({ block: 'nearest' }); });
  btnAgain.addEventListener('click', function () { seed++; render(); });
  form.addEventListener('change', function () { if (current) render(); });

  function copyText(text, done) {
    function fallback() {
      var t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(t); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    else fallback();
  }
  btnCopy.addEventListener('click', function () {
    copyText(current, function (ok) {
      btnCopy.textContent = ok ? 'Copied' : 'Select and copy it';
      say.textContent = ok ? 'Copied to clipboard.' : 'Could not copy. Select the text and copy it yourself.';
      setTimeout(function () { btnCopy.textContent = 'Copy it'; }, 1500);
    });
  });

  /* ---- share image: a warning label, drawn locally on a canvas ---- */
  function wrap(ctx, text, maxW) {
    var words = text.split(' '), lines = [], line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }
  function draw() {
    var W = 1200, H = 1200, c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), HULL = '#ff5400', INK = '#0a0a0a', WHITE = '#fff6ee';
    var disp = '900 138px Archivo, Impact, sans-serif', mono = '"JetBrains Mono", Menlo, monospace';
    g.fillStyle = HULL; g.fillRect(0, 0, W, H);
    g.fillStyle = INK; g.fillRect(60, 60, W - 120, 250);
    g.fillStyle = HULL; g.beginPath(); g.moveTo(110, 265); g.lineTo(200, 105); g.lineTo(290, 265); g.closePath(); g.fill();
    g.fillStyle = INK; g.font = '900 110px Archivo, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('!', 200, 252);
    g.textAlign = 'left'; g.fillStyle = HULL; g.font = disp;
    if ('fontStretch' in g) { try { g.fontStretch = 'extra-condensed'; } catch (e) {} }
    g.fillText('RAGE PROMPT', 330, 236);
    /* hazard stripe */
    g.save(); g.beginPath(); g.rect(60, 340, W - 120, 44); g.clip(); g.fillStyle = INK;
    for (var x = -60; x < W; x += 72) { g.beginPath(); g.moveTo(x, 384); g.lineTo(x + 44, 340); g.lineTo(x + 80, 340); g.lineTo(x + 36, 384); g.closePath(); g.fill(); }
    g.restore();
    /* body text, shrunk to fit */
    var size = 84, lines;
    do { g.font = '800 ' + size + 'px ' + mono; lines = wrap(g, current, W - 160); size -= 4; } while (lines.length * (size + 4) * 1.28 > 620 && size > 26);
    size += 4; g.fillStyle = INK; g.font = '800 ' + size + 'px ' + mono;
    lines.forEach(function (l, i) { g.fillText(l, 80, 470 + size * 0.4 + i * size * 1.28); });
    g.fillStyle = INK; g.fillRect(60, H - 150, W - 120, 90);
    g.fillStyle = WHITE; g.font = '700 34px ' + mono; g.fillText('MEGACOOK.SI/RAGE', 90, H - 92);
    g.textAlign = 'right'; g.fillStyle = HULL; g.fillText('PASTE INTO YOUR AI', W - 90, H - 92);
    return c;
  }
  btnImage.addEventListener('click', function () {
    var go = function () {
      draw().toBlob(function (blob) {
        if (!blob) { say.textContent = 'Could not make the image.'; return; }
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'rageprompt.png';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
        say.textContent = 'Image saved as rageprompt.png.';
      }, 'image/png');
    };
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('900 150px Archivo'), document.fonts.load('800 60px "JetBrains Mono"')]).then(go, go); else go();
  });
})();
