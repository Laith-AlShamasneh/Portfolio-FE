/**
 * skills.js — renders skill categories with animated proficiency bars.
 */

import { DATA } from '../core/config.js';
import { loadJson } from '../core/data.js';
import { el, icon, render } from '../core/dom.js';
import { pick, t } from '../core/i18n.js';
import { observe, stagger } from '../ui/reveal.js';

const CATEGORY_ICONS = {
  backend: 'i-code',
  database: 'i-database',
  frontend: 'i-window',
  tools: 'i-tools',
};

function skillRow(skill) {
  const level = Math.max(0, Math.min(100, Number(skill.level) || 0));

  return el('li', { class: 'skill' }, [
    el('div', { class: 'skill-head' }, [
      el('span', { class: 'skill-name bidi-auto', text: pick(skill.name) }),
      el('span', { class: 'skill-level', text: `${level}%` }),
    ]),
    el('div', {
      class: 'skill-track',
      role: 'meter',
      aria: { valuenow: level, valuemin: '0', valuemax: '100', label: pick(skill.name) },
    }, [
      el('div', { class: 'skill-bar', dataset: { fill: String(level) } }),
    ]),
  ]);
}

function categoryCard(category) {
  const iconId = CATEGORY_ICONS[String(category.id || '').toLowerCase()] || 'i-layers';

  return el('div', { class: 'card card-pad', dataset: { reveal: '' } }, [
    el('h3', { class: 'skill-group-title' }, [
      icon(iconId),
      el('span', { class: 'bidi-auto', text: pick(category.name) }),
    ]),
    el('ul', {}, category.skills.map(skillRow)),
  ]);
}

export async function renderSkills() {
  const grid = document.getElementById('skills-grid');
  if (!grid) return;

  try {
    const categories = await loadJson(DATA.skills);
    const cards = categories.map(categoryCard);

    stagger(cards);
    render(grid, cards);
    grid.setAttribute('aria-busy', 'false');
    observe(grid);
  } catch (error) {
    console.error('[skills]', error);
    render(grid, el('p', { class: 'state', text: t('skills.loadError') }));
    grid.setAttribute('aria-busy', 'false');
  }
}
