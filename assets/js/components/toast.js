/**
 * components/toast.js — Portfolio
 * Minimal toast notifications, used for contact-form feedback.
 */
import { escapeHtml } from '../core/html.js';

let _container = null;

function _ensureContainer() {
  if (_container) return _container;
  _container = document.createElement('div');
  _container.className = 'pf-toast-container';
  _container.setAttribute('role', 'status');
  _container.setAttribute('aria-live', 'polite');
  document.body.appendChild(_container);
  return _container;
}

/**
 * @param {string} message
 * @param {'success'|'error'} [type]
 */
export function showToast(message, type = 'success') {
  const container = _ensureContainer();
  const toast = document.createElement('div');
  toast.className = `pf-toast pf-toast-${type === 'error' ? 'error' : 'success'}`;
  toast.innerHTML = escapeHtml(message);
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'opacity 220ms ease, transform 220ms ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    setTimeout(() => toast.remove(), 220);
  }, 4200);
}
