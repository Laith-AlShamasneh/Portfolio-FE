/**
 * theme.js — light/dark switching.
 * boot.js sets the initial value before paint; this only handles user toggles
 * and keeps the OS preference in sync when the user hasn't chosen explicitly.
 */

import { STORAGE_KEYS } from './config.js';

const root = document.documentElement;

export const getTheme = () => root.getAttribute('data-theme') || 'light';

export function setTheme(theme, { persist = true } = {}) {
  root.setAttribute('data-theme', theme);
  if (persist) {
    try { localStorage.setItem(STORAGE_KEYS.THEME, theme); } catch { /* private mode */ }
  }
}

export function initTheme(toggleButton) {
  toggleButton?.addEventListener('click', () => {
    setTheme(getTheme() === 'dark' ? 'light' : 'dark');
  });

  // Follow the OS only while the visitor hasn't made an explicit choice.
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', (event) => {
    let explicit = null;
    try { explicit = localStorage.getItem(STORAGE_KEYS.THEME); } catch { /* ignore */ }
    if (!explicit) setTheme(event.matches ? 'dark' : 'light', { persist: false });
  });
}
