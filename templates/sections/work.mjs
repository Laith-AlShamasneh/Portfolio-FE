import { html } from '../html.mjs';
import { icon } from '../icons.mjs';
import { sectionHead } from '../partials.mjs';

const STATUS_KEYS = { 1: 'work.statusCompleted', 2: 'work.statusInProgress', 3: 'work.statusArchived' };

/* A filter bar only earns its space once there's enough to filter. */
const MIN_PROJECTS_FOR_FILTERS = 4;
const MAX_FILTER_CHIPS = 8;

/** Technologies in use: most common first, then alphabetical. */
function technologiesIn(projects) {
  const counts = new Map();
  for (const tech of projects.flatMap((project) => project.technologies)) {
    counts.set(tech, (counts.get(tech) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'en')).map(([name]) => name);
}

/* Filtering needs script, so the stylesheet hides the bar until boot.js runs. */
const filterBar = (projects, t) => html`<div class="filter-bar" id="work-filters" role="group" aria-label="${t('work.filterLabel')}">
        <button class="chip" type="button" data-tech="" aria-pressed="true">${t('work.filterAll')}</button>
        ${technologiesIn(projects).slice(0, MAX_FILTER_CHIPS).map((tech) => html`<button class="chip" type="button" data-tech="${tech}" aria-pressed="false">${tech}</button>
        `)}
      </div>
      <p class="visually-hidden" id="work-status" role="status" data-label="${t('work.shown')}"></p>`;

const projectLink = (href, className, iconName, label, title) => href && html`<a class="btn ${className}" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${label} — ${title}">${icon(iconName)}<span>${label}</span></a>`;

function projectCard(project, { t, pick }) {
  const title = pick(project.title);

  return html`<article class="card card-interactive project-card" data-technologies="${JSON.stringify(project.technologies)}">
          <div class="project-media">
            <img src="${project.image}" alt="" width="640" height="360" loading="lazy" decoding="async">
            <span class="project-status" data-status="${project.status}"><span class="status-dot"></span><span>${t(STATUS_KEYS[project.status])}</span></span>
          </div>
          <div class="project-body">
            <h3 class="project-title bidi-auto">${title}</h3>
            <p class="project-desc bidi-auto">${pick(project.summary)}</p>
            <ul class="tag-list">
              ${project.technologies.map((tech) => html`<li class="tag bidi-auto">${tech}</li>
              `)}
            </ul>
            ${(project.demoUrl || project.repoUrl) && html`<div class="project-links">
              ${projectLink(project.demoUrl, 'btn-primary', 'external', t('work.viewDemo'), title)}
              ${projectLink(project.repoUrl, 'btn-secondary', 'github', t('work.viewCode'), title)}
            </div>`}
          </div>
        </article>
        `;
}

export function work(ctx) {
  const { t } = ctx;
  const projects = [...ctx.projects].sort((a, b) => a.order - b.order);

  return html`<section class="section" id="work" aria-labelledby="work-title">
    <div class="container">
      ${sectionHead({ eyebrow: t('work.eyebrow'), title: t('work.title'), id: 'work-title', lede: t('work.lede') })}

      ${projects.length >= MIN_PROJECTS_FOR_FILTERS && filterBar(projects, t)}

      <div class="grid project-grid" id="work-grid">
        ${projects.map((project) => projectCard(project, ctx))}
      </div>
    </div>
  </section>`;
}
