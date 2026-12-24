/**
 * boot.js — runs before first paint (classic script, not a module).
 *
 * Applies the visitor's saved theme, and sends returning Arabic readers from
 * the English home page to /ar/. An external file rather than inline, so the
 * CSP can keep script-src at 'self' with no 'unsafe-inline'.
 */
(function () {
  var root = document.documentElement;

  function stored(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  // Only on arrival from elsewhere: someone following a link within the site
  // has just chosen English, so sending them back would trap them.
  var fromThisSite = document.referrer.indexOf(location.origin + '/') === 0;
  if (location.pathname === '/' && !fromThisSite && stored('pf.lang') === 'ar') {
    location.replace('/ar/' + location.search + location.hash);
    return;
  }

  // Lets the stylesheet hide controls that do nothing without script.
  root.classList.add('js');

  var theme = stored('pf.theme');
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  root.setAttribute('data-theme', theme);
})();
