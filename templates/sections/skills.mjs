import { html } from '../html.mjs';
import { icon } from '../icons.mjs';
import { sectionHead } from '../partials.mjs';

/* The bar is an SVG so its length can be a plain attribute: the CSP forbids
   inline styles. It fills from the right in Arabic. */
const skillRow = ({ name, level }, { dir, pick }) => html`<li class="skill">
            <div class="skill-head">
              <span class="skill-name bidi-auto">${pick(name)}</span>
              <span class="skill-level">${level}%</span>
            </div>
            <div class="skill-track" role="meter" aria-valuenow="${level}" aria-valuemin="0" aria-valuemax="100" aria-label="${pick(name)}">
              <svg class="skill-bar" aria-hidden="true"><rect x="${dir === 'rtl' ? 100 - level : 0}%" width="${level}%" height="100%" rx="3" fill="url(#skill-fill)"/></svg>
            </div>
          </li>`;

export const skills = (ctx) => html`<section class="section section-subtle" id="skills" aria-labelledby="skills-title">
    <div class="container">
      ${sectionHead({ eyebrow: ctx.t('skills.eyebrow'), title: ctx.t('skills.title'), id: 'skills-title', lede: ctx.t('skills.lede') })}
      <div class="grid skill-group">
        ${ctx.skills.map((group) => html`<div class="card card-pad">
          <h3 class="skill-group-title">${icon(group.icon)}<span class="bidi-auto">${ctx.pick(group.name)}</span></h3>
          <ul>
            ${group.skills.map((skill) => skillRow(skill, ctx))}
          </ul>
        </div>
        `)}
      </div>
    </div>
  </section>`;
