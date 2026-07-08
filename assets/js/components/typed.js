/**
 * components/typed.js — Portfolio
 * Small dependency-free typing effect. With more than one phrase it cycles
 * type -> hold -> delete -> next phrase, forever. With exactly one phrase
 * (the common case: a single fixed headline from the DB) it types once and
 * stops — looping type/delete on a person's own name/headline reads as a
 * glitch, not an effect, and leaves the heading blank for part of every cycle.
 * Respects prefers-reduced-motion (renders the first phrase statically).
 */

export function initTypedText(el, phrases, options = {}) {
  if (!el || !phrases?.length) return;

  const typeSpeed = options.typeSpeed ?? 55;
  const deleteSpeed = options.deleteSpeed ?? 32;
  const holdMs = options.holdMs ?? 1800;
  const loop = phrases.length > 1;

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
        if (!loop) return; // done — leave the cursor blinking, stop mutating text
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
