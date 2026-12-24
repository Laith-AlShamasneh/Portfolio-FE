/** work-filter.js — shows only the smaller projects that use the chosen technology. */

import { $, $$ } from '../core/dom.js';

export function initWorkFilter() {
  const bar = $('#work-filters');
  if (!bar) return;

  const chips = $$('.chip', bar);
  const status = $('#work-status');
  const cards = $$('#work-grid .project').map((node) => ({
    node,
    technologies: JSON.parse(node.dataset.technologies),
  }));

  bar.addEventListener('click', (event) => {
    const chosen = event.target.closest('.chip');
    if (!chosen) return;

    const { tech } = chosen.dataset; // empty for "All"
    chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip === chosen)));

    let shown = 0;
    for (const { node, technologies } of cards) {
      const matches = !tech || technologies.includes(tech);
      node.hidden = !matches;
      if (matches) shown += 1;
    }

    // Announce the outcome in a few words; the cards themselves aren't live.
    status.textContent = `${status.dataset.label}: ${shown}`;
  });
}
