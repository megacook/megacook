/* Visit counting with Google Analytics. Nothing is loaded from Google, and no cookie is set, until the visitor says yes. No ads. */
(function () {
  'use strict';
  var ID = 'G-XM2XTJWEH9', KEY = 'mc-stats', bar = null;
  var live = /(^|\.)megacook\.si$/.test(location.hostname);

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function isOff() { return !!navigator.globalPrivacyControl || read() !== 'yes'; }
  function choose(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    if (bar) { bar.remove(); bar = null; }
    if (v === 'yes') start(); else stop();
    if (b) label();
  }

  function start() {
    window['ga-disable-' + ID] = false;
    if (!live || window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }

  function stop() {
    window['ga-disable-' + ID] = true;
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n.indexOf('_ga') !== 0) return;
      ['', '; domain=' + location.hostname, '; domain=.megacook.si'].forEach(function (d) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }

  /* the question, asked once */
  function ask() {
    bar = document.createElement('section');
    bar.className = 'ask'; bar.setAttribute('aria-label', 'Visit counting');
    var p = document.createElement('p');
    p.textContent = 'Can we count your visit? It uses Google Analytics cookies. No ads. ';
    var a = document.createElement('a'); a.href = '/fine-print/#stats'; a.textContent = 'Details';
    p.appendChild(a);
    var d = document.createElement('div');
    [['No', 'no'], ['Yes', 'yes']].forEach(function (x) {
      var k = document.createElement('button'); k.type = 'button'; k.className = 'btn'; k.textContent = x[0];
      k.addEventListener('click', function () { choose(x[1]); }); d.appendChild(k);
    });
    bar.appendChild(p); bar.appendChild(d); document.body.appendChild(bar);
  }

  /* on/off button on the fine print page */
  var b = document.getElementById('stats-switch');
  function label() { b.textContent = isOff() ? 'Counting is off. Turn it on' : 'Stop counting my visits'; }
  if (b && !navigator.globalPrivacyControl) {
    b.hidden = false; label();
    b.addEventListener('click', function () { choose(isOff() ? 'yes' : 'no'); });
  }

  /* Which install command or rage prompt button gets used. Never sends what anyone typed. */
  document.addEventListener('click', function (e) {
    if (!window.gtag || isOff() || !e.target.closest || !e.target.closest('#copy')) return;
    var tab = document.querySelector('.console .tab[aria-selected="true"]');
    if (tab) window.gtag('event', 'copy_install', { tool: tab.getAttribute('data-tool') });
    else window.gtag('event', 'copy_rage_prompt');
  });

  if (!isOff()) start();
  else if (read() === null && !navigator.globalPrivacyControl) ask();
})();
