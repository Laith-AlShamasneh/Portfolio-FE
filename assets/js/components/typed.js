/**
 * components/typed.js — Portfolio
 * Small dependency-free typing effect for the hero headline. Cycles through
 * a list of roles/phrases; respects prefers-reduced-motion (renders the
 * first phrase statically and stops).
 */

export function initTypedText(el, phrases, options = {}) {
  if (!el || !phrases?.length) return;

  const typeSpeed = options.typeSpeed ?? 55;
  const deleteSpeed = options.deleteSpeed ?? 32;
  const holdMs = options.holdMs ?? 1800;

  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    el.textContent = phrases[0];
    return;
  }

  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const cursor = document.createElement('span');
  cursor.className = 'pf-typed-cursor';
  cursor.setAttribute('aria-hidden', 'true');

  const textNode = document.createTextNode('');
  el.textContent = '';
  el.appendChild(textNode);
  el.appendChild(cursor);

  const tick = () => {
    const phrase = phrases[phraseIndex];

    if (!deleting) {
      charIndex++;
      textNode.textContent = phrase.slice(0, charIndex);
      if (charIndex === phrase.length) {
        deleting = true;
        setTimeout(tick, holdMs);
        return;
      }
      setTimeout(tick, typeSpeed);
      return;
    }

    charIndex--;
    textNode.textContent = phrase.slice(0, charIndex);
    if (charIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      setTimeout(tick, 400);
      return;
    }
    setTimeout(tick, deleteSpeed);
  };

  tick();
}
