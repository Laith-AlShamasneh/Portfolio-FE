import { html } from '../html.mjs';

/** Plain lists, strongest first. No scores: nobody can check a percentage. */
export const skills = ({ t, pick, skills: groups }) => html`<section class="section section-band" id="skills" aria-labelledby="skills-title">
    <div class="container">
      <h2 id="skills-title">${t('skills.title')}</h2>
      <div class="skill-groups">
        ${groups.map((group) => html`<div>
          <h3>${pick(group.name)}</h3>
          <ul>
            ${group.skills.map((skill) => html`<li>${pick(skill)}</li>
            `)}
          </ul>
        </div>
        `)}
      </div>
    </div>
  </section>`;
