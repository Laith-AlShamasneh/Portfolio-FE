/**
 * dom.js — safe DOM construction helpers.
 *
 * Rendering rule for this codebase: never interpolate data into an HTML string.
 * Build nodes with el() and set text via textContent, so untrusted content can
 * never be parsed as markup. escapeHtml() exists only for the rare case where a
 * string genuinely must be assembled, and encodes quotes so it's also safe
 * inside attributes.
 */

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** @param {unknown} value */
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ENTITIES[ch]);
}

export const $ = (selector, scope = document) => scope.querySelector(selector);
export const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

/**
 * Creates an element.
 * @param {string} tag
 * @param {Record<string, unknown>} [props] - `class`, `text`, `html`, `dataset`,
 *   `aria` (object), or any other attribute. `text` is always safe; `html` is
 *   only for trusted, code-authored markup.
 * @param {(Node|string|null|undefined|false)[]} [children]
 */
export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);

  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;

    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'html') node.innerHTML = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key === 'aria') {
      for (const [name, val] of Object.entries(value)) {
        if (val != null) node.setAttribute(`aria-${name}`, val);
      }
    } else if (key === 'on') {
      for (const [event, handler] of Object.entries(value)) node.addEventListener(event, handler);
    } else node.setAttribute(key, value === true ? '' : value);
  }

  for (const child of [].concat(children)) {
    if (child == null || child === false) continue;
    node.append(child);
  }

  return node;
}

/** Builds an <svg><use href="#id"> icon reference from the inline sprite. */
export function icon(id, className = 'icon') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#${id}`);
  svg.append(use);
  return svg;
}

/** Replaces a container's children in one shot. */
export function render(container, ...nodes) {
  if (!container) return;
  container.replaceChildren(...nodes.flat().filter(Boolean));
}
