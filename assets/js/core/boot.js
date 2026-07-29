/**
 * boot.js — runs before first paint (classic script, not a module)
 *
 * Applies the stored theme + language to <html> synchronously so there's no
 * flash of the wrong theme or of LTR layout before RTL kicks in. Must stay an
 * external file (not inline) so the CSP can keep script-src as 'self' with no
 * 'unsafe-inline'.
 */
(function () {
  var STORAGE = { theme: 'pf.theme', lang: 'pf.lang' };
  var root = document.documentElement;

  function stored(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  var lang = stored(STORAGE.lang) === 'ar' ? 'ar' : 'en';
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';

  var theme = stored(STORAGE.theme);
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
  root.setAttribute('data-theme', theme);
})();
