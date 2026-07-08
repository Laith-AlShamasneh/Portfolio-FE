/**
 * core/theme.js — Portfolio
 * Dark/light theme toggle. The inline <head> script in every page sets the
 * initial `data-theme`/`data-bs-theme` attributes synchronously (no flash);
 * this module wires up the toggle button and persists the choice.
 */

import { Config } from './config.js';

export function getTheme() {
  return document.documentElement.getAttribute('data-theme') || 'light';
}

export function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.setAttribute('data-bs-theme', theme);
  try {
    localStorage.setItem(Config.STORAGE_KEYS.THEME, theme);
  } catch { /* ignore */ }
  document.dispatchEvent(new CustomEvent('pf:theme-changed', { detail: { theme } }));
}

export function toggleTheme() {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

/** Wires up every [data-theme-toggle] button on the page. */
export function initThemeToggle() {
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', toggleTheme);
  });
  document.addEventListener('pf:theme-changed', (e) => {
    document.querySelectorAll('[data-theme-toggle] i').forEach((icon) => {
      icon.className = e.detail.theme === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
    });
  });
  // Sync icon on initial load.
  document.querySelectorAll('[data-theme-toggle] i').forEach((icon) => {
    icon.className = getTheme() === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
  });
}
