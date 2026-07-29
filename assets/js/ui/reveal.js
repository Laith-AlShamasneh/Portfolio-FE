/**
 * reveal.js — scroll-triggered entrance animations, animated counters, and
 * skill-bar fills.
 *
 * Design constraint: this is progressive enhancement, never a prerequisite for
 * content being visible. The CSS hidden state only applies under
 * html.reveal-ready, which is added here exclusively when we can guarantee a
 * corresponding reveal — plus a failsafe timer that force-reveals everything if
 * observer callbacks never arrive (background tab, non-rendering frame, an odd
 * browser). Worst case the animation is skipped; content is never lost.
 *
 * A single shared observer serves every feature, and observe() is re-callable
 * so sections rendered later (or re-rendered on a language switch) can register
 * their new nodes.
 */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const supportsObserver = 'IntersectionObserver' in window;

/** Animations are only armed when they can actually be driven to completion. */
const enabled = supportsObserver && !prefersReducedMotion;

const FAILSAFE_MS = 2500;

let revealObserver = null;
let effectObserver = null;
let failsafeTimer = null;

if (enabled) {
  document.documentElement.classList.add('reveal-ready');
  failsafeTimer = setTimeout(revealAll, FAILSAFE_MS);
}

/** Drops the hidden state entirely and settles every pending effect. */
function revealAll() {
  clearTimeout(failsafeTimer);
  document.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((node) => {
    node.classList.add('is-revealed');
  });
  document.querySelectorAll('[data-count-to], [data-fill]').forEach(settleEffect);
  document.documentElement.classList.remove('reveal-ready');
}

function settleEffect(node) {
  if (node.dataset.countTo != null) node.textContent = node.dataset.countTo;
  else if (node.dataset.fill != null) node.style.inlineSize = `${node.dataset.fill}%`;
}

function ensureObservers() {
  if (revealObserver) return;

  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      }
    },
    { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
  );

  effectObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const node = entry.target;
        if (node.dataset.countTo != null) runCounter(node);
        else if (node.dataset.fill != null) node.style.inlineSize = `${node.dataset.fill}%`;
        effectObserver.unobserve(node);
      }
    },
    { threshold: 0.35 },
  );
}

function runCounter(node) {
  const target = Number(node.dataset.countTo) || 0;
  const duration = 1100;
  const start = performance.now();

  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - (1 - progress) ** 3;
    node.textContent = String(Math.round(eased * target));
    if (progress < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}

/**
 * Registers every [data-reveal], [data-count-to], and [data-fill] node in a
 * scope. Safe to call repeatedly.
 * @param {ParentNode} [scope]
 */
export function observe(scope = document) {
  const reveals = scope.querySelectorAll('[data-reveal]:not(.is-revealed)');
  const effects = scope.querySelectorAll('[data-count-to], [data-fill]');

  if (!enabled) {
    // No animation path available — settle straight to the end state.
    reveals.forEach((node) => node.classList.add('is-revealed'));
    effects.forEach(settleEffect);
    return;
  }

  ensureObservers();
  reveals.forEach((node) => revealObserver.observe(node));
  effects.forEach((node) => effectObserver.observe(node));

  // Each new batch resets the failsafe, so late-rendered sections get the same
  // guarantee as the initial ones.
  clearTimeout(failsafeTimer);
  failsafeTimer = setTimeout(revealAll, FAILSAFE_MS);
}

/** Applies a staggered delay across a set of siblings. */
export function stagger(nodes, stepMs = 70, maxMs = 350) {
  nodes.forEach((node, index) => {
    node.style.setProperty('--reveal-delay', `${Math.min(index * stepMs, maxMs)}ms`);
  });
}
