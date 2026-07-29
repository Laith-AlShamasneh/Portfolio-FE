/**
 * config.js — every tunable value in one place.
 * This is a fully static site: content comes from /assets/data/*.json and the
 * only outbound call is the contact form.
 */

export const STORAGE_KEYS = Object.freeze({
  THEME: 'pf.theme',
  LANG: 'pf.lang',
});

export const LANGUAGES = Object.freeze(['en', 'ar']);
export const DEFAULT_LANGUAGE = 'en';
export const RTL_LANGUAGES = Object.freeze(['ar']);

export const DATA = Object.freeze({
  skills: '/assets/data/skills.json',
  projects: '/assets/data/projects.json',
  experience: '/assets/data/experience.json',
  education: '/assets/data/education.json',
  certificates: '/assets/data/certificates.json',
});

/**
 * Web3Forms access key. This is a PUBLIC, client-side key by design — the
 * service is built to be called straight from static-site JS, and the key
 * only permits submitting to your own inbox.
 *
 * Get one free at https://web3forms.com and paste it below. Until you do,
 * the form short-circuits with a "not configured" message that points people
 * at the email address instead of failing silently.
 */
export const CONTACT = Object.freeze({
  endpoint: 'https://api.web3forms.com/submit',
  accessKey: 'YOUR-WEB3FORMS-ACCESS-KEY',
  timeoutMs: 15000,
  fallbackEmail: 'laithalshamasneh@hotmail.com',
});

export const isContactConfigured = () =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(CONTACT.accessKey);
