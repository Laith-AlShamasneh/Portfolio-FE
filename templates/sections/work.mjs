import { html } from '../html.mjs';
import { externalLink } from '../partials.mjs';

const STATUS_KEYS = { 1: 'work.statusCompleted', 2: 'work.statusInProgress', 3: 'work.statusArchived' };

/* A filter bar only earns its space once there's enough to filter. */
const MIN_PROJECTS_FOR_FILTERS = 4;

/** Technologies shared by at least two projects: a filter that finds a single one
    saves nobody any time. Most common first, then alphabetical. */
function sharedTechnologies(projects, pick) {
  const counts = new Map();
  for (const tech of projects.flatMap((project) => project.technologies.map(pick))) {
    counts.set(tech, (counts.get(tech) ?? 0) + 1);
  }
  return [...counts].filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'en')).map(([name]) => name);
}

/* Filtering needs script, so the stylesheet hides the bar until boot.js runs. */
const filterBar = (projects, { t, pick }) => html`<div class="filter-bar" id="work-filters" role="group" aria-label="${t('work.filterLabel')}">
          <button class="chip" type="button" data-tech="" aria-pressed="true">${t('work.filterAll')}</button>
          ${sharedTechnologies(projects, pick).map((tech) => html`<button class="chip" type="button" data-tech="${tech}" aria-pressed="false">${tech}</button>
          `)}
        </div>
        <p class="visually-hidden" id="work-status" role="status" data-label="${t('work.shown')}"></p>`;

const meta = (project, { t, pick }) => html`<p class="project-meta">${project.employer && html`<span>${pick(project.employer)}</span> `}<span class="status" data-status="${project.status}">${t(STATUS_KEYS[project.status])}</span></p>`;

const tags = (project, { pick }) => project.technologies.length > 0 && html`<ul class="tags">
              ${project.technologies.map((tech) => html`<li>${pick(tech)}</li>
              `)}
            </ul>`;

function links(project, { t, pick }) {
  const items = [[project.demoUrl, t('work.viewDemo')], [project.repoUrl, t('work.viewCode')]].filter(([href]) => href);
  return items.length > 0 && html`<p class="cluster project-links">${items.map(([href, text]) => html`${externalLink(href, text, `${text}: ${pick(project.title)}`)} `)}</p>`;
}

/* The before and after of each part, in the colours the hero gave them. */
const changesTable = ({ changes }, { t, pick }) => html`<table class="changes">
          <caption class="visually-hidden">${t('work.changes')}</caption>
          <thead>
            <tr>
              <th scope="col"><span class="visually-hidden">${t('work.part')}</span></th>
              <th scope="col">${t('migration.legacy')}</th>
              <th scope="col">${t('migration.now')}</th>
            </tr>
          </thead>
          <tbody>
            ${changes.map((change) => html`<tr>
              <th scope="row">${pick(change.part)}</th>
              <td>${pick(change.before)}</td>
              <td><b>${pick(change.after)}</b>${change.result && html` <span>${pick(change.result)}</span>`}</td>
            </tr>
            `)}
          </tbody>
        </table>`;

const featureList = ({ features }, { pick }) => features && html`<div class="features">
          <h4>${pick(features.title)}</h4>
          <dl>
            ${features.items.map((item) => html`<div><dt>${pick(item.name)}</dt><dd>${pick(item.detail)}</dd></div>
            `)}
          </dl>
        </div>`;

/** The one project told in full. */
const caseStudy = (project, ctx) => html`<article class="case-study">
        <div>
          <h3>${ctx.pick(project.title)}</h3>
          ${meta(project, ctx)}
          <p>${ctx.pick(project.summary)}</p>
          ${tags(project, ctx)}
          ${links(project, ctx)}
        </div>
        ${changesTable(project, ctx)}
        ${featureList(project, ctx)}
      </article>
      `;

const projectRow = (project, ctx) => html`<article class="project" data-technologies="${JSON.stringify(project.technologies.map(ctx.pick))}">
          <div>
            <h4>${ctx.pick(project.title)}</h4>
            ${meta(project, ctx)}
          </div>
          <div>
            <p>${ctx.pick(project.summary)}</p>
            ${tags(project, ctx)}
            ${links(project, ctx)}
          </div>
        </article>
        `;

export function work(ctx) {
  const { t } = ctx;
  const projects = [...ctx.projects].sort((a, b) => a.order - b.order);
  const featured = projects.filter((project) => project.changes);
  const others = projects.filter((project) => !project.changes);

  return html`<section class="section" id="work" aria-labelledby="work-title">
    <div class="container">
      <h2 id="work-title">${t('work.title')}</h2>

      ${featured.map((project) => caseStudy(project, ctx))}

      <div class="projects-head">
        <h3>${t('work.more')}</h3>
        ${others.length >= MIN_PROJECTS_FOR_FILTERS && filterBar(others, ctx)}
      </div>
      <div id="work-grid">
        ${others.map((project) => projectRow(project, ctx))}
      </div>
    </div>
  </section>`;
}
