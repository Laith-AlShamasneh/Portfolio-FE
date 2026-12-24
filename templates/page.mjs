/**
 * page.mjs — the one page: its metadata, header, sections and footer.
 */

import { LANGUAGES, createContext, pathFor } from './content.mjs';
import { renderDocument } from './document.mjs';
import { html, json } from './html.mjs';
import { icon, sprite } from './icons.mjs';
import { brand, profileLinks } from './partials.mjs';
import { about } from './sections/about.mjs';
import { contact } from './sections/contact.mjs';
import { experience } from './sections/experience.mjs';
import { hero } from './sections/hero.mjs';
import { skills } from './sections/skills.mjs';
import { work } from './sections/work.mjs';

/* Page order. */
const SECTIONS = [hero, work, experience, skills, about, contact];
export const NAV = ['work', 'experience', 'skills', 'about', 'contact'];

const OG_LOCALES = { en: 'en_GB', ar: 'ar_JO' };

/* Loaded up front so app.js doesn't discover its imports one round trip later. */
const MODULES = ['core/dom', 'core/theme', 'features/navigation', 'features/work-filter'];

/** Tells search engines this is a person's profile, and who the person is. */
function structuredData({ site, lang, t, pick, experience, education }, url) {
  const job = experience.find((item) => item.current);
  const schools = education.map((item) => pick(item.org)).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${site.url}/#website`, url: `${site.url}/`, name: pick(site.name), inLanguage: LANGUAGES },
      {
        '@type': 'ProfilePage',
        url,
        name: t('meta.title'),
        inLanguage: lang,
        isPartOf: { '@id': `${site.url}/#website` },
        mainEntity: {
          '@type': 'Person',
          '@id': `${site.url}/#person`,
          name: pick(site.name),
          description: t('meta.description'),
          url: `${site.url}/`,
          email: `mailto:${site.email}`,
          telephone: site.phone.replace(/\s/g, ''),
          address: { '@type': 'PostalAddress', addressLocality: 'Amman', addressCountry: 'JO' },
          ...(job && { jobTitle: pick(job.title), worksFor: { '@type': 'Organization', name: pick(job.org) } }),
          ...(schools.length && { alumniOf: schools.map((name) => ({ '@type': 'CollegeOrUniversity', name })) }),
          knowsLanguage: LANGUAGES,
          knowsAbout: site.knowsAbout,
          sameAs: [site.github, site.linkedin],
        },
      },
    ],
  };
}

function head(ctx) {
  const { site, lang, other, t, pick } = ctx;
  const url = site.url + pathFor(lang);

  return html`<meta name="description" content="${t('meta.description')}">
<meta name="author" content="${pick(site.name)}">

<link rel="canonical" href="${url}">
${LANGUAGES.map((code) => html`<link rel="alternate" hreflang="${code}" href="${site.url + pathFor(code)}">
`)}<link rel="alternate" hreflang="x-default" href="${site.url}/">

<meta property="og:type" content="website">
<meta property="og:site_name" content="${pick(site.name)}">
<meta property="og:locale" content="${OG_LOCALES[lang]}">
<meta property="og:locale:alternate" content="${OG_LOCALES[other]}">
<meta property="og:title" content="${t('meta.title')}">
<meta property="og:description" content="${t('meta.description')}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}/assets/images/preview-${lang}.png">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${t('hero.title')}">
<meta name="twitter:card" content="summary_large_image">

<script type="module" src="/assets/js/app.js"></script>
${MODULES.map((name) => html`<link rel="modulepreload" href="/assets/js/${name}.js">
`)}
<script type="application/ld+json">${json(structuredData(ctx, url))}</script>`;
}

/* The language link names the other language in that language, so it's tagged
   for screen readers to pronounce it correctly. */
const header = (ctx) => {
  const { other, t } = ctx;

  return html`<header class="site-header" id="site-header">
  <div class="container">
    ${brand(ctx)}

    <nav class="site-nav" id="site-nav" aria-label="${t('a11y.mainNav')}">
      <ul class="nav-list">
        ${NAV.map((id) => html`<li><a class="nav-link" href="#${id}">${t(`nav.${id}`)}</a></li>
        `)}
      </ul>
    </nav>

    <div class="header-actions">
      <a class="lang-toggle" id="lang-toggle" href="${pathFor(other)}" lang="${other}" hreflang="${other}">${t('nav.langSwitch')}</a>
      <button class="btn-icon theme-toggle" type="button" id="theme-toggle" aria-label="${t('a11y.toggleTheme')}">${icon('sun', 'icon-sun')}${icon('moon', 'icon-moon')}</button>
      <button class="btn-icon nav-toggle" type="button" id="nav-toggle" aria-controls="site-nav" aria-expanded="false" aria-label="${t('a11y.toggleMenu')}" data-label-open="${t('a11y.toggleMenu')}" data-label-close="${t('a11y.closeMenu')}">${icon('menu')}</button>
    </div>
  </div>
</header>
<div class="nav-scrim" id="nav-scrim"></div>`;
};

const footer = (ctx) => html`<footer class="site-footer">
  <div class="container footer-inner">
    ${brand(ctx)}
    <p class="footer-note">${ctx.t('footer.copyright')}</p>
    ${profileLinks(ctx)}
  </div>
</footer>`;

/** Renders one complete page. Pure: same content in, same HTML out. */
export function renderPage(content, lang) {
  const ctx = createContext(content, lang);
  const { t } = ctx;

  return renderDocument(ctx, {
    title: t('meta.title'),
    head: head(ctx),
    body: html`<a class="skip-link" href="#main">${t('a11y.skipToContent')}</a>
${sprite()}

${header(ctx)}

<main id="main" tabindex="-1">
  ${SECTIONS.map((section) => html`${section(ctx)}

  `)}
</main>

${footer(ctx)}

<button class="btn-icon to-top" type="button" id="to-top" aria-label="${t('a11y.backToTop')}">${icon('arrow-up')}</button>`,
  });
}
