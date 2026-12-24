/**
 * icons.mjs — every icon on the site, drawn on a 24×24 grid.
 *
 * Shipped once per page as an inline sprite and referenced with <use>, which
 * costs no extra request and lets icons take the surrounding text colour.
 */

import { html, raw } from './html.mjs';

const ICONS = {
  'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  'moon': '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  'menu': '<path d="M3 6h18M3 12h18M3 18h18"/>',
  'arrow-up': '<path d="M12 19V5M5 12l7-7 7 7"/>',
  'alert': '<circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>',
  'check': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
};

export const sprite = () => html`<svg class="icon-sprite" width="0" height="0" aria-hidden="true" focusable="false">
  <defs>
    ${Object.entries(ICONS).map(([name, paths]) => html`<symbol id="i-${name}" viewBox="0 0 24 24">${raw(paths)}</symbol>
    `)}
  </defs>
</svg>`;

export function icon(name, className = '') {
  if (!ICONS[name]) throw new Error(`Unknown icon "${name}"`);
  return html`<svg class="${`icon ${className}`.trim()}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
}
