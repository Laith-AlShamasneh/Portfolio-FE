/**
 * page.mjs — the document around the sections: head, header, footer.
 */

import { LANGUAGES, createContext, pathFor } from './content.mjs';
import { html, json } from './html.mjs';
import { icon, sprite } from './icons.mjs';
import { brand, socialLinks } from './partials.mjs';
import { about } from './sections/about.mjs';
import { certificates } from './sections/certificates.mjs';
import { FORM_ENDPOINT, contact } from './sections/contact.mjs';
import { experience } from './sections/experience.mjs';
import { hero } from './sections/hero.mjs';
import { skills } from './sections/skills.mjs';
import { work } from './sections/work.mjs';

/* Page order. */
const SECTIONS = [hero, about, skills, work, experience, certificates, contact];
const NAV = ['about', 'skills', 'work', 'experience', 'contact'];

const OG_LOCALES = { en: 'en_GB', ar: 'ar_JO' };

/* Arabic pages need both scripts: they're full of Latin names such as ASP.NET. */
const FONTS = { en: ['latin'], ar: ['arabic', 'latin'] };

/* Loaded up front so app.js doesn't discover its imports one round trip later. */
const MODULES = ['core/dom', 'core/theme', 'features/navigation', 'features/work-filter'];

/** The form's origin is only allowed while the form is actually on the page. */
function contentSecurityPolicy(site) {
  const formOrigin = site.web3formsKey ? new URL(FORM_ENDPOINT).origin : null;
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self'${formOrigin ? ` ${formOrigin}` : ''}`,
    `form-action ${formOrigin ?? "'none'"}`,
    "base-uri 'self'",
    "object-src 'none'",
  ].join('; ');
}

function structuredData({ site, t, pick, education }, url) {
  const schools = education.map((item) => pick(item.org)).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: pick(site.name),
    jobTitle: 'Software Developer',
    description: t('meta.description'),
    url,
    email: `mailto:${site.email}`,
    telephone: site.phone.replace(/\s/g, ''),
    address: { '@type': 'PostalAddress', addressLocality: 'Amman', addressCountry: 'JO' },
    worksFor: { '@type': 'Organization', name: site.employer },
    ...(schools.length && { alumniOf: schools.map((name) => ({ '@type': 'CollegeOrUniversity', name })) }),
    knowsLanguage: LANGUAGES,
    knowsAbout: site.knowsAbout,
    sameAs: [site.github, site.linkedin],
  };
}

function head(ctx) {
  const { site, lang, other, t, pick } = ctx;
  const url = site.url + pathFor(lang);
  const image = `${site.url}/assets/images/og-image.svg`;

  return html`<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy(site)}">

<title>${t('meta.title')}</title>
<meta name="description" content="${t('meta.description')}">
<meta name="author" content="${pick(site.name)}">
<meta name="theme-color" content="#f1f5f7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f1b22" media="(prefers-color-scheme: dark)">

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
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${t('meta.title')}">
<meta name="twitter:card" content="summary_large_image">

<link rel="icon" href="/assets/images/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/images/favicon.svg">
<link rel="manifest" href="/site.webmanifest">

${FONTS[lang].map((script) => html`<link rel="preload" href="/assets/fonts/readex-pro-${script}.woff2" as="font" type="font/woff2" crossorigin>
`)}<link rel="stylesheet" href="/assets/css/site.css">
<script src="/assets/js/core/boot.js"></script>
<script type="module" src="/assets/js/app.js"></script>
${MODULES.map((name) => html`<link rel="modulepreload" href="/assets/js/${name}.js">
`)}
<script type="application/ld+json">${json(structuredData(ctx, url))}</script>
</head>`;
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
    <p class="footer-note bidi-auto">${ctx.t('footer.copyright')}</p>
    ${socialLinks(ctx.site, 'footer-social')}
  </div>
</footer>`;

/** Renders one complete page. Pure: same content in, same HTML out. */
export function renderPage(content, lang) {
  const ctx = createContext(content, lang);
  const { dir, t } = ctx;

  return String(html`<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
${head(ctx)}
<body>
<a class="skip-link" href="#main">${t('a11y.skipToContent')}</a>
${sprite()}

${header(ctx)}

<main id="main" tabindex="-1">
  ${SECTIONS.map((section) => html`${section(ctx)}

  `)}
</main>

${footer(ctx)}

<button class="btn-icon to-top" type="button" id="to-top" aria-label="${t('a11y.backToTop')}">${icon('arrow-up')}</button>
<div class="toast-region" id="toast-region" role="status" aria-live="polite"></div>
</body>
</html>
`);
}
