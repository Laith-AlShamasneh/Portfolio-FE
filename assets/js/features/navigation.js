/**
 * navigation.js — header behaviour: sticky background, active-section
 * highlighting, and the mobile drawer (with a focus trap + Escape to close).
 *
 * Replaces Bootstrap's Collapse plugin — the only reason the 80KB Bootstrap
 * JS bundle was loaded.
 */

import { $, $$ } from '../core/dom.js';
import { t } from '../core/i18n.js';

const FOCUSABLE = 'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])';

function initStickyHeader() {
  const header = $('#site-header');
  if (!header) return;

  const sentinel = document.createElement('div');
  sentinel.style.cssText = 'position:absolute;top:0;height:1px;width:1px;';
  document.body.prepend(sentinel);

  // An IntersectionObserver on a sentinel avoids a scroll listener firing on
  // every frame.
  new IntersectionObserver(
    ([entry]) => header.classList.toggle('is-stuck', !entry.isIntersecting),
    { threshold: 0 },
  ).observe(sentinel);
}

function initActiveSection() {
  const links = $$('.nav-link[href^="#"]');
  if (!links.length) return;

  const byId = new Map();
  const sections = [];

  for (const link of links) {
    const id = link.getAttribute('href').slice(1);
    const section = document.getElementById(id);
    if (!section) continue;
    byId.set(id, link);
    sections.push(section);
  }

  const visible = new Set();

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      }

      // Highlight the first section (in document order) currently in the band.
      const activeId = sections.find((section) => visible.has(section.id))?.id;
      for (const [id, link] of byId) {
        if (id === activeId) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
  );

  sections.forEach((section) => observer.observe(section));
}

function initMobileNav() {
  const toggle = $('#nav-toggle');
  const nav = $('#site-nav');
  const scrim = $('#nav-scrim');
  if (!toggle || !nav || !scrim) return;

  let lastFocused = null;

  const isOpen = () => nav.dataset.open === 'true';

  function open() {
    // Fall back to the toggle when focus was on <body> (e.g. the drawer was
    // opened by a synthetic click), so closing never strands focus at the top
    // of the document.
    lastFocused = document.activeElement === document.body ? toggle : document.activeElement;
    nav.dataset.open = 'true';
    scrim.dataset.open = 'true';
    scrim.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', t('a11y.closeMenu'));
    toggle.querySelector('use')?.setAttribute('href', '#i-close');
    document.body.style.overflow = 'hidden';
    nav.querySelector(FOCUSABLE)?.focus();
  }

  function close({ restoreFocus = true } = {}) {
    nav.dataset.open = 'false';
    scrim.dataset.open = 'false';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', t('a11y.toggleMenu'));
    toggle.querySelector('use')?.setAttribute('href', '#i-menu');
    document.body.style.overflow = '';
    // Keep the scrim in the a11y tree only while it's meaningful.
    setTimeout(() => { if (!isOpen()) scrim.hidden = true; }, 300);
    if (restoreFocus && lastFocused instanceof HTMLElement) lastFocused.focus();
  }

  toggle.addEventListener('click', () => (isOpen() ? close() : open()));
  scrim.addEventListener('click', () => close());

  // Follow a nav link → close without yanking focus back to the toggle.
  nav.addEventListener('click', (event) => {
    if (event.target.closest('.nav-link') && isOpen()) close({ restoreFocus: false });
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen()) return;

    if (event.key === 'Escape') {
      close();
      return;
    }

    if (event.key !== 'Tab') return;

    // Focus trap: cycle within the drawer while it's open.
    const focusables = $$(FOCUSABLE, nav).filter((node) => node.offsetParent !== null);
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // Leaving the mobile breakpoint with the drawer open would otherwise strand
  // body{overflow:hidden} and a hidden-but-focusable panel.
  window.matchMedia('(min-width: 64rem)').addEventListener('change', (event) => {
    if (event.matches && isOpen()) close({ restoreFocus: false });
  });
}

function initBackToTop() {
  const button = $('#to-top');
  if (!button) return;

  const sentinel = document.createElement('div');
  sentinel.style.cssText = 'position:absolute;top:80vh;height:1px;width:1px;';
  document.body.prepend(sentinel);

  new IntersectionObserver(
    ([entry]) => { button.dataset.visible = String(!entry.isIntersecting); },
    { threshold: 0 },
  ).observe(sentinel);

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Send focus somewhere sensible instead of leaving it on a now-hidden button.
    document.getElementById('main')?.focus?.();
  });
}

export function initNavigation() {
  initStickyHeader();
  initActiveSection();
  initMobileNav();
  initBackToTop();
}
