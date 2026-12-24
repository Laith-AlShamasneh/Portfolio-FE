/**
 * html.mjs — the `html` tagged template used by every template file.
 *
 * Interpolated values are escaped by default, so content can never be parsed as
 * markup. Only the output of another html`` call (or an explicit raw()) passes
 * through untouched. Arrays are joined; null, undefined and false print nothing.
 */

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

class SafeHtml {
  constructor(value) { this.value = value; }
  toString() { return this.value; }
}

/** Marks a string as trusted markup. For code-authored strings only. */
export const raw = (value) => new SafeHtml(String(value));

function print(value) {
  if (value == null || value === false) return '';
  if (Array.isArray(value)) return value.map(print).join('');
  if (value instanceof SafeHtml) return value.value;
  return String(value).replace(/[&<>"']/g, (char) => ENTITIES[char]);
}

export const html = (strings, ...values) =>
  raw(strings.reduce((out, part, index) => out + print(values[index - 1]) + part));

/** JSON for a <script> data block; escapes `<` so it can't close the element. */
export const json = (value) => raw(JSON.stringify(value).replaceAll('<', '\\u003c'));
