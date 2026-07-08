/**
 * components/scroll-reveal.js — Portfolio
 * Toggles .is-visible on any [data-reveal] element as it enters the viewport.
 * Also drives skill-bar fills and number counters once their container reveals.
 */

export function initScrollReveal() {
  const targets = document.querySelectorAll('[data-reveal]');
  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = el.dataset.revealDelay ? Number(el.dataset.revealDelay) : 0;
        setTimeout(() => el.classList.add('is-visible'), delay);
        observer.unobserve(el);
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
  );

  targets.forEach((el) => observer.observe(el));
}

/** Animates elements with [data-counter="targetNumber"] from 0 once visible. */
export function initCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) return;

  const animate = (el) => {
    const target = Number(el.dataset.counter) || 0;
    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target).toString();
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toString();
    };
    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animate);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.5 },
  );

  counters.forEach((el) => observer.observe(el));
}

/** Animates .pf-skill-bar[data-fill] elements once their row is visible. */
export function initSkillBars() {
  const bars = document.querySelectorAll('[data-fill]');
  if (!bars.length) return;

  const fill = (el) => {
    const pct = el.dataset.fill || '0';
    requestAnimationFrame(() => { el.style.width = `${pct}%`; });
  };

  if (!('IntersectionObserver' in window)) {
    bars.forEach(fill);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        fill(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.3 },
  );

  bars.forEach((el) => observer.observe(el));
}
