/**
 * navigation.js — header behaviour: sticky background, active-section
 * highlighting, the language link, and the mobile drawer (page behind it inert,
 * Escape to close).
 */

import { $, $$ } from '../core/dom.js';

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

/** Remembers the choice, and opens the other language at the same section. */
function initLanguageLink() {
  const link = $('#lang-toggle');

  link.addEventListener('click', () => {
    try { localStorage.setItem('pf.lang', link.lang); } catch { /* private mode */ }
    link.hash = $('.nav-link[aria-current]')?.hash ?? '';
  });
}

function initMobileNav() {
  const header = $('#site-header');
  const toggle = $('#nav-toggle');
  const nav = $('#site-nav');
  const scrim = $('#nav-scrim');
  if (!header || !toggle || !nav || !scrim) return;

  // Everything the open drawer covers. `inert` removes it from both the tab
  // order and the accessibility tree, which leaves the header — and with it the
  // drawer's own close button — as the only thing reachable.
  const background = [$('.skip-link'), $('#main'), $('.site-footer'), $('#to-top')].filter(Boolean);

  const isOpen = () => nav.dataset.open === 'true';

  function setOpen(open) {
    nav.dataset.open = String(open);
    scrim.dataset.open = String(open);
    background.forEach((node) => { node.inert = open; });
    document.body.style.overflow = open ? 'hidden' : '';

    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? toggle.dataset.labelClose : toggle.dataset.labelOpen);
    toggle.querySelector('use')?.setAttribute('href', open ? '#i-close' : '#i-menu');
  }

  function open() {
    setOpen(true);
    nav.querySelector('.nav-link')?.focus();
  }

  function close({ restoreFocus = true } = {}) {
    setOpen(false);
    if (restoreFocus) toggle.focus();
  }

  toggle.addEventListener('click', () => (isOpen() ? close() : open()));
  scrim.addEventListener('click', () => close());

  // Following an in-page link closes the drawer without pulling focus back.
  header.addEventListener('click', (event) => {
    if (isOpen() && event.target.closest('a[href^="#"]')) close({ restoreFocus: false });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) close();
  });

  // Leaving the mobile breakpoint with the drawer open would otherwise strand
  // the scroll lock and an inert page.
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
  initLanguageLink();
  initMobileNav();
  initBackToTop();
}
