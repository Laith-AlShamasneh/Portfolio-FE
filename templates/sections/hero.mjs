import { html } from '../html.mjs';
import { migrationDiagram } from '../migration-diagram.mjs';
import { profileLinks } from '../partials.mjs';

export const hero = (ctx) => {
  const { site, t } = ctx;

  return html`<section class="hero" id="top">
    <div class="container hero-grid">
      <div>
        <h1>${t('hero.title')}</h1>
        <p class="lede">${t('hero.lede')}</p>

        <div class="cluster hero-actions">
          <a class="btn btn-primary" href="#work">${t('hero.ctaWork')}</a>
          <a class="btn btn-secondary" href="${site.resume}" download>${t('hero.ctaResume')}</a>
        </div>

        <p class="hero-availability">${t('hero.availability')}</p>
        ${profileLinks(ctx)}
      </div>

      ${migrationDiagram(ctx)}
    </div>
  </section>`;
};
