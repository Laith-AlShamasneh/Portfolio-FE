import { html } from '../html.mjs';
import { migrationDiagram } from '../migration-diagram.mjs';

const externalLink = (href, label) => html`<li><a class="text-link" href="${href}" target="_blank" rel="noopener noreferrer">${label}</a></li>`;

export const hero = (ctx) => {
  const { site, t } = ctx;

  return html`<section class="hero" id="top">
    <div class="container hero-grid">
      <div>
        <h1>${t('hero.title')}</h1>
        <p class="hero-lede">${t('hero.lede')}</p>

        <div class="cluster hero-actions">
          <a class="btn btn-primary" href="#work">${t('hero.ctaWork')}</a>
          <a class="btn btn-secondary" href="${site.resume}" download>${t('hero.ctaResume')}</a>
        </div>

        <p class="hero-availability">${t('hero.availability')}</p>
        <ul class="cluster hero-links">
          ${externalLink(site.linkedin, 'LinkedIn')}
          ${externalLink(site.github, 'GitHub')}
          <li><a class="text-link" href="mailto:${site.email}">${t('about.email')}</a></li>
        </ul>
      </div>

      ${migrationDiagram(ctx)}
    </div>
  </section>`;
};
