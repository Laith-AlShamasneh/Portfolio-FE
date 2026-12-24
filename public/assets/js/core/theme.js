/**
 * theme.js — light/dark switching.
 * boot.js sets the initial value before paint; this only handles user toggles
 * and keeps the OS preference in sync when the user hasn't chosen explicitly.
 */

import { $ } from './dom.js';

const STORAGE_KEY = 'pf.theme'; // also read by boot.js
const root = document.documentElement;

const getTheme = () => root.getAttribute('data-theme');

function storedTheme() {
  try { return localStorage.getItem(STORAGE_KEY); } catch { return null; /* storage blocked */ }
}

function setTheme(theme, { persist = true } = {}) {
  root.setAttribute('data-theme', theme);
  if (persist) {
    try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* private mode */ }
  }
}

export function initTheme() {
  $('#theme-toggle').addEventListener('click', () => {
    setTheme(getTheme() === 'dark' ? 'light' : 'dark');
  });

  // Follow the OS only while the visitor hasn't made an explicit choice.
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', (event) => {
    if (!storedTheme()) setTheme(event.matches ? 'dark' : 'light', { persist: false });
  });

  // Going Back can restore a page exactly as it was left, old theme included.
  window.addEventListener('pageshow', (event) => {
    const theme = event.persisted && storedTheme();
    if (theme) setTheme(theme, { persist: false });
  });
}
