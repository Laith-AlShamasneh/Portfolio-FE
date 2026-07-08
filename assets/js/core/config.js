/**
 * core/config.js — Portfolio
 * Centralised application configuration. No hardcoded values in other modules.
 */

export const Config = Object.freeze({
  /**
   * Backend API base URL. Per-environment value comes from
   * `window.PF_API_BASE_URL`, set by a small classic script loaded before the
   * app modules (see core/env.example.js). Falls back to the local dev API
   * only when actually running on localhost.
   */
  API_BASE_URL: (function resolveApiBase() {
    if (typeof window !== 'undefined' && window.PF_API_BASE_URL) return window.PF_API_BASE_URL;
    const host = (typeof location !== 'undefined' && location.hostname) || '';
    if (host === 'localhost' || host === '127.0.0.1' || host === '') return 'http://localhost:5116';
    console.error(
      '[Portfolio] API base URL is not configured for this environment. ' +
      'Set window.PF_API_BASE_URL (see core/env.example.js) before the app modules load.'
    );
    return '';
  })(),

  APP_NAME: 'Laith Al-Shamasneh',

  DEBUG: (typeof window !== 'undefined' && window.PF_DEBUG === true),

  DEFAULT_LANGUAGE: 'en',

  /** localStorage keys — all prefixed pf. to avoid collisions. */
  STORAGE_KEYS: Object.freeze({
    LANGUAGE: 'pf.lang',
    THEME:    'pf.theme',
  }),

  /** Backend API endpoint paths (relative to API_BASE_URL). */
  API: Object.freeze({
    SITE: Object.freeze({
      SHELL: '/api/site/shell',
    }),
    SKILLS: Object.freeze({
      LIST: '/api/skills/list',
    }),
    PROJECTS: Object.freeze({
      LIST:         '/api/projects/list',
      GET:          '/api/projects/get',
      TECHNOLOGIES: '/api/projects/technologies/list',
    }),
    EDUCATION: Object.freeze({
      LIST: '/api/education/list',
    }),
    EXPERIENCE: Object.freeze({
      LIST: '/api/experience/list',
    }),
    CERTIFICATES: Object.freeze({
      LIST: '/api/certificates/list',
    }),
    CONTACT: Object.freeze({
      SUBMIT: '/api/contact/submit',
    }),
  }),

  /**
   * Internal response codes from the backend.
   * Mirrors the InternalResponseCodes enum on the server.
   */
  RESPONSE_CODES: Object.freeze({
    OK:                    1,
    CREATED:               2,
    ACCEPTED:              3,
    FOUND:                 4,
    BAD_REQUEST:           5,
    UNAUTHORIZED:          6,
    FORBIDDEN:             7,
    NOT_FOUND:             8,
    CONFLICT:              9,
    INTERNAL_SERVER_ERROR: 10,
    REQUEST_TIMEOUT:       11,
    TOO_MANY_REQUESTS:     12,
  }),
});
