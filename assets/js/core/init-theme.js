/**
 * core/init-theme.js — Portfolio
 * Anti-FOUC: applies the stored theme/language before first paint. Loaded as
 * a classic (non-module) <script> in <head>, before the stylesheets finish
 * blocking render, so there's no flash of the wrong theme/direction.
 *
 * Kept as an external file (not an inline <script> block) so the page's CSP
 * can use script-src 'self' without 'unsafe-inline'.
 */
(function () {
  try {
    var lang = localStorage.getItem('pf.lang') || 'en';
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (lang === 'ar' && !document.getElementById('pf-rtl-stylesheet')) {
      var l = document.createElement('link');
      l.id = 'pf-rtl-stylesheet'; l.rel = 'stylesheet'; l.href = '/assets/css/rtl.css';
      document.head.appendChild(l);
    }
    var theme = localStorage.getItem('pf.theme') ||
      (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-bs-theme', theme);
  } catch (e) { /* ignore */ }
})();
