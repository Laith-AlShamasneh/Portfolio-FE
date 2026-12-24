import { html } from '../html.mjs';
import { emailText, fact } from '../partials.mjs';

export const about = ({ site, t }) => html`<section class="section" id="about" aria-labelledby="about-title">
    <div class="container">
      <div class="split split-sticky split-about">
        <div>
          <p class="eyebrow">${t('about.eyebrow')}</p>
          <h2 class="section-title" id="about-title">${t('about.title')}</h2>
          <div class="flow section-lede">
            <p>${t('about.p1')}</p>
            <p>${t('about.p2')}</p>
          </div>

          <dl class="grid stat-row">
            <div class="stat">
              <dd class="stat-value">2+</dd>
              <dt class="stat-label">${t('about.statYears')}</dt>
            </div>
            <div class="stat">
              <dd class="stat-value">210</dd>
              <dt class="stat-label">${t('about.statTraining')}</dt>
            </div>
            <div class="stat">
              <dd class="stat-value">3</dd>
              <dt class="stat-label">${t('about.statCerts')}</dt>
            </div>
          </dl>
        </div>

        <div class="card card-pad">
          <ul class="fact-list">
            ${fact('mail', t('about.email'), html`<a class="fact-value bidi-auto" href="mailto:${site.email}">${emailText(site.email)}</a>`)}
            ${fact('phone', t('about.phone'), html`<p class="fact-value bidi-ltr">${site.phone}</p>`)}
            ${fact('pin', t('about.location'), html`<p class="fact-value">${t('about.locationValue')}</p>`)}
            ${fact('layers', t('about.focus'), html`<p class="fact-value">${t('about.focusValue')}</p>`)}
          </ul>
        </div>
      </div>
    </div>
  </section>`;
