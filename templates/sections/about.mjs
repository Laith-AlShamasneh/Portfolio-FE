import { html } from '../html.mjs';

const fact = (label, value) => html`<div>
            <dt>${label}</dt>
            <dd>${value}</dd>
          </div>
          `;

export const about = ({ t }) => html`<section class="section" id="about" aria-labelledby="about-title">
    <div class="container duo">
      <h2 id="about-title">${t('about.title')}</h2>
      <div>
        <div class="prose">
          <p>${t('about.p1')}</p>
          <p>${t('about.p2')}</p>
        </div>
        <dl class="facts">
          ${fact(t('about.experience'), t('about.experienceValue'))}
          ${fact(t('about.location'), t('about.locationValue'))}
          ${fact(t('about.languages'), t('about.languagesValue'))}
        </dl>
      </div>
    </div>
  </section>`;
