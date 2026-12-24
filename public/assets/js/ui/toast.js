/**
 * toast.js — transient status messages.
 * The region is in the markup with role="status", so screen readers announce
 * messages without focus moving.
 */

const AUTO_DISMISS_MS = 6000;
const SVG = 'http://www.w3.org/2000/svg';

function toneIcon(tone) {
  const svg = document.createElementNS(SVG, 'svg');
  const use = document.createElementNS(SVG, 'use');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', tone === 'error' ? '#i-alert' : '#i-check');
  svg.append(use);
  return svg;
}

/**
 * @param {string} message
 * @param {'success' | 'error'} [tone]
 */
export function showToast(message, tone = 'success') {
  const node = document.createElement('div');
  const text = document.createElement('span');
  node.className = 'toast';
  node.dataset.tone = tone;
  text.textContent = message;
  node.append(toneIcon(tone), text);
  document.getElementById('toast-region').append(node);

  setTimeout(() => {
    node.classList.add('is-leaving');
    node.addEventListener('transitionend', () => node.remove(), { once: true });
    // Fallback in case the transition never fires (reduced motion, tab hidden).
    setTimeout(() => node.remove(), 400);
  }, AUTO_DISMISS_MS);
}
