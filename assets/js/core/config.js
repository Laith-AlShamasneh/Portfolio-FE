/**
 * core/config.js — Portfolio
 * Centralised application configuration. No hardcoded values in other modules.
 *
 * This is a fully static site — content is read from /assets/data/*.json
 * (see core/data.js) and there is no backend of our own. The only outbound
 * network call is the contact form, which posts directly to Web3Forms.
 */

export const Config = Object.freeze({
  APP_NAME: 'Laith Al-Shamasneh',

  DEBUG: (typeof window !== 'undefined' && window.PF_DEBUG === true),

  DEFAULT_LANGUAGE: 'en',

  /** localStorage keys — all prefixed pf. to avoid collisions. */
  STORAGE_KEYS: Object.freeze({
    LANGUAGE: 'pf.lang',
    THEME:    'pf.theme',
  }),

  /**
   * Web3Forms (https://web3forms.com) access key for the contact form.
   * This is a PUBLIC, client-side key by design (not a secret) — Web3Forms
   * is built to be called directly from static-site JavaScript. Create a
   * free account, grab your key from the dashboard, and paste it here
   * before deploying.
   */
  CONTACT_FORM: Object.freeze({
    ACCESS_KEY: 'YOUR-WEB3FORMS-ACCESS-KEY',
  }),
});
