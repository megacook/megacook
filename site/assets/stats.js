/* Visit counting with Google Analytics. No ads. Anyone can switch it off on the fine print page. */
(function () {
  'use strict';
  var ID = 'G-XM2XTJWEH9', KEY = 'mc-stats';
  var live = /(^|\.)megacook\.si$/.test(location.hostname);

  function isOff() {
    if (navigator.globalPrivacyControl) return true;
    try { return localStorage.getItem(KEY) === 'no'; } catch (e) { return false; }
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

  /* on/off button on the fine print page */
  var b = document.getElementById('stats-switch');
  function label() { b.textContent = isOff() ? 'Counting is off. Turn it on' : 'Stop counting my visits'; }
  if (b && !navigator.globalPrivacyControl) {
    b.hidden = false; label();
    b.addEventListener('click', function () {
      var turnOn = isOff();
      try { localStorage.setItem(KEY, turnOn ? 'yes' : 'no'); } catch (e) {}
      if (turnOn) start(); else stop();
      label();
    });
  }

  /* Which install command or rage prompt button gets used. Never sends what anyone typed. */
  document.addEventListener('click', function (e) {
    if (!window.gtag || isOff() || !e.target.closest || !e.target.closest('#copy')) return;
    var tab = document.querySelector('.console .tab[aria-selected="true"]');
    if (tab) window.gtag('event', 'copy_install', { tool: tab.getAttribute('data-tool') });
    else window.gtag('event', 'copy_rage_prompt');
  });

  if (!isOff()) start();
})();
