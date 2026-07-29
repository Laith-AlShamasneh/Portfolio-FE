/**
 * i18n.js — translation engine.
 *
 * Single mechanism for the whole site: every translatable string in the
 * markup carries a data-i18n* attribute and lives in /assets/locales/{lang}.json.
 * Collection data (projects, skills, …) uses bilingual { en, ar } fields,
 * resolved by pick().
 */

import { DEFAULT_LANGUAGE, LANGUAGES, RTL_LANGUAGES, STORAGE_KEYS } from './config.js';

let translations = {};
let current = DEFAULT_LANGUAGE;

const listeners = new Set();

/** Subscribe to language changes. Returns an unsubscribe function. */
export function onLanguageChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const getLanguage = () => current;
export const isRtl = () => RTL_LANGUAGES.includes(current);

/**
 * Resolves a dot-notation key. Falls back to the key itself so a missing
 * translation degrades to something visible rather than blank.
 * @param {string} key
 */
export function t(key) {
  const value = key.split('.').reduce((obj, part) => (obj && typeof obj === 'object' ? obj[part] : undefined), translations);
  return typeof value === 'string' ? value : key;
}

/**
 * Resolves a field from a data file that may be either a plain string (proper
 * nouns — tech names, URLs, brand names, which are never translated) or a
 * bilingual { en, ar } object.
 * @param {string | { en?: string, ar?: string } | null | undefined} field
 */
export function pick(field) {
  if (field == null) return '';
  if (typeof field === 'string') return field;
  return field[current] ?? field[DEFAULT_LANGUAGE] ?? '';
}

async function load(lang) {
  const response = await fetch(`/assets/locales/${lang}.json`);
  if (!response.ok) throw new Error(`Locale ${lang} failed (${response.status})`);
  return response.json();
}

/** Applies every data-i18n* binding currently in the document. */
export function applyTranslations(scope = document) {
  scope.querySelectorAll('[data-i18n]').forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  scope.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });
  scope.querySelectorAll('[data-i18n-aria-label]').forEach((node) => {
    node.setAttribute('aria-label', t(node.dataset.i18nAriaLabel));
  });
  scope.querySelectorAll('[data-i18n-title]').forEach((node) => {
    node.title = t(node.dataset.i18nTitle);
  });
}

function applyDocumentLanguage(lang) {
  const rtl = RTL_LANGUAGES.includes(lang);
  const root = document.documentElement;
  root.lang = lang;
  root.dir = rtl ? 'rtl' : 'ltr';

  document.title = t('meta.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', t('meta.title'));
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', t('meta.description'));
}

/** Loads a language and repaints all bindings. */
export async function setLanguage(lang) {
  const next = LANGUAGES.includes(lang) ? lang : DEFAULT_LANGUAGE;
  translations = await load(next);
  current = next;

  applyDocumentLanguage(next);
  applyTranslations();

  try { localStorage.setItem(STORAGE_KEYS.LANG, next); } catch { /* private mode */ }

  listeners.forEach((fn) => fn(next));
}

/** Reads the language chosen before first paint by boot.js. */
export function initialLanguage() {
  const fromDocument = document.documentElement.lang;
  return LANGUAGES.includes(fromDocument) ? fromDocument : DEFAULT_LANGUAGE;
}
