/**
 * components/navbar.js — Portfolio
 * Scroll-aware navbar background, active-section highlighting, mobile menu
 * auto-close on link click, and a back-to-top button.
 */

export function initNavbarScroll() {
  const navbar = document.querySelector('.pf-navbar');
  if (!navbar) return;

  const onScroll = () => {
    navbar.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

export function initMobileNavClose() {
  const collapseEl = document.getElementById('pfNavbarCollapse');
  if (!collapseEl) return;

  collapseEl.querySelectorAll('.pf-nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      if (!collapseEl.classList.contains('show')) return;
      const bsCollapse = bootstrap.Collapse.getOrCreateInstance(collapseEl);
      bsCollapse.hide();
    });
  });
}

/** Highlights the nav link matching the section currently in view. */
export function initActiveSectionTracking() {
  const links = Array.from(document.querySelectorAll('.pf-nav-link[href^="#"]'));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (!sections.length || !('IntersectionObserver' in window)) return;

  const setActive = (id) => {
    links.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((e) => e.isIntersecting);
      if (visible.length) setActive(visible[0].target.id);
    },
    { rootMargin: '-40% 0px -50% 0px', threshold: 0 },
  );

  sections.forEach((section) => observer.observe(section));
}

export function initBackToTop() {
  const btn = document.querySelector('[data-back-to-top]');
  if (!btn) return;

  const onScroll = () => btn.classList.toggle('is-visible', window.scrollY > 480);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
