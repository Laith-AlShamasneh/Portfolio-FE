/**
 * toast.js — transient status messages.
 * The region is declared in the markup with role="status" aria-live="polite",
 * so screen readers announce messages without stealing focus.
 */

import { el, icon } from '../core/dom.js';

const AUTO_DISMISS_MS = 6000;

/**
 * @param {string} message
 * @param {'success' | 'error'} [tone]
 */
export function showToast(message, tone = 'success') {
  const region = document.getElementById('toast-region');
  if (!region) return;

  const node = el('div', { class: 'toast', dataset: { tone } }, [
    icon(tone === 'error' ? 'i-alert' : 'i-check'),
    el('span', { text: message }),
  ]);

  region.append(node);

  const dismiss = () => {
    node.classList.add('is-leaving');
    node.addEventListener('transitionend', () => node.remove(), { once: true });
    // Fallback in case the transition never fires (reduced motion, tab hidden).
    setTimeout(() => node.remove(), 400);
  };

  setTimeout(dismiss, AUTO_DISMISS_MS);
}
