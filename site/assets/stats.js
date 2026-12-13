/* Visit counting with Google Analytics. Nothing is loaded from Google, and no cookie is set, until the visitor says yes. */
(function () {
  'use strict';
  var ID = 'G-XM2XTJWEH9', KEY = 'mc-stats', bar = null;
  var live = /(^|\.)megacook\.si$/.test(location.hostname);

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function start() {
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

  function clear() {
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n.indexOf('_ga') !== 0) return;
      ['', '; domain=' + location.hostname, '; domain=.megacook.si'].forEach(function (d) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }

  function choose(v) {
    save(v);
    if (bar) { bar.remove(); bar = null; }
    if (v === 'yes') { start(); return; }
    window['ga-disable-' + ID] = true;
    clear();
  }

  function button(text, v, cls) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.textContent = text;
    b.addEventListener('click', function () { if (v === 'yes') window['ga-disable-' + ID] = false; choose(v); });
    return b;
  }

  function ask(focus) {
    if (bar) return;
    bar = document.createElement('section');
    bar.className = 'ask'; bar.setAttribute('aria-label', 'Cookie choice');
    var p = document.createElement('p');
    p.textContent = 'Can we count your visit? It uses Google Analytics cookies. No ads. ';
    var a = document.createElement('a'); a.href = '/fine-print/#stats'; a.textContent = 'Details';
    p.appendChild(a);
    var d = document.createElement('div');
    var no = button('No', 'no', 'btn');
    d.appendChild(no); d.appendChild(button('Yes', 'yes', 'btn'));
    bar.appendChild(p); bar.appendChild(d); document.body.appendChild(bar);
    if (focus) no.focus();
  }

  [].slice.call(document.querySelectorAll('[data-cookie-choice]')).forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () { ask(true); });
  });

  /* Which install command or rage prompt button gets used. Never sends what anyone typed. */
  document.addEventListener('click', function (e) {
    if (!window.gtag || read() !== 'yes' || !e.target.closest || !e.target.closest('#copy')) return;
    var tab = document.querySelector('.console .tab[aria-selected="true"]');
    if (tab) window.gtag('event', 'copy_install', { tool: tab.getAttribute('data-tool') });
    else window.gtag('event', 'copy_rage_prompt');
  });

  var v = read();
  if (v === 'yes') start();
  else if (v !== 'no' && !navigator.globalPrivacyControl) ask(false);
})();
