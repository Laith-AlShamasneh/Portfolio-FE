/**
 * timeline.js — experience and education timelines (same shape, one renderer).
 */

import { DATA } from '../core/config.js';
import { loadJson } from '../core/data.js';
import { el, render } from '../core/dom.js';
import { monthYear } from '../core/format.js';
import { pick, t } from '../core/i18n.js';
import { observe, stagger } from '../ui/reveal.js';

function period(item) {
  const start = monthYear(item.start);
  const end = item.current ? t('experience.current') : monthYear(item.end);
  // The en-dash separator is direction-neutral; the surrounding element carries
  // .bidi-auto so Latin month abbreviations don't get reordered in RTL.
  return end ? `${start} – ${end}` : start;
}

function timelineItem(item) {
  const org = [pick(item.org), pick(item.location)].filter(Boolean).join(' · ');

  return el('div', {
    class: 'timeline-item',
    dataset: { reveal: '', current: String(Boolean(item.current)) },
  }, [
    el('span', { class: 'timeline-marker', 'aria-hidden': 'true' }),
    el('p', { class: 'timeline-period bidi-auto', text: period(item) }),
    el('h3', { class: 'timeline-title bidi-auto', text: pick(item.title) }),
    org ? el('p', { class: 'timeline-org bidi-auto', text: org }) : null,
    item.summary ? el('p', { class: 'timeline-desc bidi-auto', text: pick(item.summary) }) : null,
  ]);
}

async function renderTimeline(containerId, source, errorKey) {
  const container = document.getElementById(containerId);
  if (!container) return;

  try {
    const items = await loadJson(source);
    const nodes = items.map(timelineItem);

    stagger(nodes, 90);
    render(container, nodes);
    container.setAttribute('aria-busy', 'false');
    observe(container);
  } catch (error) {
    console.error(`[${containerId}]`, error);
    render(container, el('p', { class: 'text-muted', text: t(errorKey) }));
    container.setAttribute('aria-busy', 'false');
  }
}

export const renderExperience = () =>
  renderTimeline('experience-timeline', DATA.experience, 'experience.loadError');

export const renderEducation = () =>
  renderTimeline('education-timeline', DATA.education, 'education.loadError');
