/**
 * not-found.mjs — shown, with a 404 status, for any address that doesn't exist.
 * Each language has its own: the host picks the nearest one to the address.
 */

import { createContext, pathFor } from './content.mjs';
import { renderDocument } from './document.mjs';
import { html } from './html.mjs';
import { NAV } from './page.mjs';
import { brand } from './partials.mjs';

export function renderNotFound(content, lang) {
  const ctx = createContext(content, lang);
  const { other, t } = ctx;
  const home = pathFor(lang);

  return renderDocument(ctx, {
    title: t('notFound.title'),
    head: html`<meta name="robots" content="noindex">`,
    body: html`<header class="site-header">
  <div class="container">
    ${brand(ctx, home)}
    <div class="header-actions">
      <a class="lang-toggle" href="${pathFor(other)}" lang="${other}" hreflang="${other}">${t('nav.langSwitch')}</a>
    </div>
  </div>
</header>

<main class="not-found container">
  <h1>${t('notFound.title')}</h1>
  <p class="lede">${t('notFound.lede')}</p>
  <p class="hero-actions"><a class="btn btn-primary" href="${home}">${t('notFound.home')}</a></p>
  <ul class="cluster link-list">
    ${NAV.map((id) => html`<li><a class="text-link" href="${home}#${id}">${t(`nav.${id}`)}</a></li>
    `)}
  </ul>
</main>`,
  });
}
