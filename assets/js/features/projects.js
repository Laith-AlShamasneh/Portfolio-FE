/**
 * projects.js — project grid plus client-side technology filtering.
 *
 * The filter chips are derived from the projects themselves rather than a
 * separate technologies.json, so the chip list can never drift out of sync
 * with the tags actually in use.
 */

import { DATA } from '../core/config.js';
import { loadJson } from '../core/data.js';
import { $$, el, icon, render } from '../core/dom.js';
import { pick, t } from '../core/i18n.js';
import { observe, stagger } from '../ui/reveal.js';

const STATUS_KEYS = { 1: 'work.statusCompleted', 2: 'work.statusInProgress', 3: 'work.statusArchived' };

let projects = [];
let activeTech = null;

function collectTechnologies(items) {
  const seen = new Map();
  for (const project of items) {
    for (const tech of project.technologies || []) {
      if (!seen.has(tech)) seen.set(tech, 0);
      seen.set(tech, seen.get(tech) + 1);
    }
  }
  // Most-used first, then alphabetical — keeps the important chips leftmost.
  return [...seen.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name]) => name);
}

function projectCard(project) {
  const title = pick(project.title);
  const status = Number(project.status) || 1;

  const media = el('div', { class: 'project-media' }, [
    project.image
      ? el('img', {
          src: project.image,
          alt: '',
          loading: 'lazy',
          decoding: 'async',
          width: '640',
          height: '360',
        })
      : null,
    el('span', { class: 'project-status', dataset: { status: String(status) } }, [
      el('span', { class: 'status-dot' }),
      el('span', { text: t(STATUS_KEYS[status] || STATUS_KEYS[1]) }),
    ]),
  ]);

  const links = el('div', { class: 'project-links' }, [
    project.demoUrl
      ? el('a', {
          class: 'btn btn-primary',
          href: project.demoUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          aria: { label: `${t('work.viewDemo')} — ${title}` },
        }, [icon('i-external'), el('span', { text: t('work.viewDemo') })])
      : null,
    project.repoUrl
      ? el('a', {
          class: 'btn btn-secondary',
          href: project.repoUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          aria: { label: `${t('work.viewCode')} — ${title}` },
        }, [icon('i-github'), el('span', { text: t('work.viewCode') })])
      : null,
  ]);

  return el('article', { class: 'card card-interactive project-card', dataset: { reveal: '' } }, [
    media,
    el('div', { class: 'project-body' }, [
      el('h3', { class: 'project-title bidi-auto', text: title }),
      el('p', { class: 'project-desc bidi-auto', text: pick(project.summary) }),
      el('ul', { class: 'tag-list' },
        (project.technologies || []).map((tech) => el('li', { class: 'tag bidi-auto', text: tech }))),
      links.childElementCount ? links : null,
    ]),
  ]);
}

function renderGrid() {
  const grid = document.getElementById('work-grid');
  if (!grid) return;

  const visible = activeTech
    ? projects.filter((project) => (project.technologies || []).includes(activeTech))
    : projects;

  if (!visible.length) {
    render(grid, el('div', { class: 'state' }, [
      icon('i-inbox'),
      el('p', { text: t('work.empty') }),
    ]));
    return;
  }

  const cards = visible.map(projectCard);
  stagger(cards, 80);
  render(grid, cards);
  observe(grid);
}

/* A filter bar only earns its space once there's enough to filter. Below this
   it's just noise above two cards — and a wall of chips for a handful of
   projects reads as padding, not capability. */
const MIN_PROJECTS_FOR_FILTERS = 4;
const MAX_FILTER_CHIPS = 8;

function selectTechnology(value) {
  activeTech = value;

  // Update the chips in place. Rebuilding them would destroy the one that was
  // just activated and drop keyboard focus back to the top of the page.
  $$('#work-filters .chip').forEach((chip) => {
    chip.setAttribute('aria-pressed', String(chip.dataset.tech === (value ?? '')));
  });
  renderGrid();

  // Announce the outcome in a few words instead of re-reading every card.
  const status = document.getElementById('work-status');
  const count = $$('#work-grid .project-card').length;
  if (status) status.textContent = `${t('work.shown')}: ${count}`;
}

function renderFilters() {
  const bar = document.getElementById('work-filters');
  if (!bar) return;

  const technologies = collectTechnologies(projects).slice(0, MAX_FILTER_CHIPS);

  if (projects.length < MIN_PROJECTS_FOR_FILTERS || technologies.length < 2) {
    bar.hidden = true;
    activeTech = null;
    return;
  }
  bar.hidden = false;

  const makeChip = (label, value) => el('button', {
    class: 'chip',
    type: 'button',
    aria: { pressed: String(activeTech === value) },
    dataset: { tech: value ?? '' },
    text: label,
    on: { click: () => selectTechnology(value) },
  });

  render(bar, [
    makeChip(t('work.filterAll'), null),
    ...technologies.map((tech) => makeChip(tech, tech)),
  ]);
}

export async function renderProjects() {
  const grid = document.getElementById('work-grid');
  if (!grid) return;

  try {
    const items = await loadJson(DATA.projects);
    projects = [...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    // Drop a stale filter if the tag disappeared from the data.
    if (activeTech && !collectTechnologies(projects).includes(activeTech)) activeTech = null;

    renderFilters();
    renderGrid();
    grid.setAttribute('aria-busy', 'false');
  } catch (error) {
    console.error('[projects]', error);
    render(grid, el('div', { class: 'state' }, [
      icon('i-alert'),
      el('p', { text: t('work.loadError') }),
    ]));
    grid.setAttribute('aria-busy', 'false');
  }
}
