/**
 * content.mjs — loads /content and resolves it for one language.
 */

import { readFileSync } from 'node:fs';

export const LANGUAGES = ['en', 'ar'];
const COLLECTIONS = ['projects', 'skills', 'experience', 'education', 'certificates'];
/* Western digits in both languages, matching the rest of the text. */
const LOCALES = { en: 'en-GB', ar: 'ar-JO-u-nu-latn' };
const KEY_PATTERN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const read = (name) => JSON.parse(readFileSync(new URL(`../content/${name}.json`, import.meta.url), 'utf8'));

export function loadContent() {
  return {
    site: read('site'),
    text: Object.fromEntries(LANGUAGES.map((lang) => [lang, read(lang)])),
    ...Object.fromEntries(COLLECTIONS.map((name) => [name, read(name)])),
  };
}

/* In right-to-left text the browser moves punctuation at the edge of a Latin word
   to its other side, showing ".NET" as "NET.". An invisible left-to-right mark on
   each side holds it in place. */
const keepLatinIntact = (text) => text.replace(/(?<!\w)\.NET\b|C#/g, (name) => `\u200E${name}\u200E`);

/** The path a language is published at: `/` for English, `/ar/` for Arabic. */
export const pathFor = (lang) => (lang === 'en' ? '/' : `/${lang}/`);

/**
 * Everything a template needs to render one language. Missing copy throws, so an
 * untranslated string fails the build instead of reaching a visitor.
 */
export function createContext(content, lang) {
  const { site } = content;
  const inScript = lang === 'ar' ? keepLatinIntact : (text) => text;

  if (site.web3formsKey && !KEY_PATTERN.test(site.web3formsKey)) {
    throw new Error('content/site.json: web3formsKey is not a valid Web3Forms access key');
  }

  /** Interface copy by dotted key: t('hero.lede'). */
  const t = (key) => {
    const value = key.split('.').reduce((node, part) => node?.[part], content.text[lang]);
    if (typeof value !== 'string') throw new Error(`content/${lang}.json: missing "${key}"`);
    return inScript(value);
  };

  /** A collection field: a plain string, or an object with one entry per language. */
  const pick = (field) => {
    if (field == null) return '';
    if (typeof field === 'string') return inScript(field);
    if (typeof field[lang] !== 'string') throw new Error(`Missing "${lang}" translation: ${JSON.stringify(field)}`);
    return inScript(field[lang]);
  };

  /** "2024-08-01" → "Aug 2024". Built from parts to stay clear of time zones. */
  const monthYear = (value) => {
    const [year, month] = value.split('-').map(Number);
    return new Intl.DateTimeFormat(LOCALES[lang], { month: 'short', year: 'numeric' }).format(new Date(year, month - 1, 1));
  };

  /** 210 → "210 hours", with the right plural in each language. */
  const hours = (value) => new Intl.NumberFormat(LOCALES[lang], { style: 'unit', unit: 'hour', unitDisplay: 'long' }).format(value);

  /** Joins what there is with the language's own comma. */
  const list = (...items) => items.filter(Boolean).join(lang === 'ar' ? '، ' : ', ');

  return { ...content, lang, dir: lang === 'ar' ? 'rtl' : 'ltr', other: lang === 'ar' ? 'en' : 'ar', t, pick, monthYear, hours, list };
}
