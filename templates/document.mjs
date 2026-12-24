/**
 * document.mjs — the <html> and <head> every page shares.
 */

import { html } from './html.mjs';
import { FORM_ENDPOINT } from './sections/contact.mjs';

/* Arabic pages need both scripts: they're full of Latin names such as ASP.NET. */
const FONTS = { en: ['latin'], ar: ['arabic', 'latin'] };

/* Cloudflare adds its analytics script to every page it serves. The script reports
   back to this site's own address, so connect-src needs nothing extra. */
const ANALYTICS = 'https://static.cloudflareinsights.com';

/** The form's origins are only allowed while the form is actually on the page.
    Without script, Web3Forms answers by redirecting to its own site. */
function contentSecurityPolicy(site) {
  const formOrigin = site.web3formsKey ? new URL(FORM_ENDPOINT).origin : null;
  return [
    "default-src 'self'",
    `script-src 'self' ${ANALYTICS}`,
    "style-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    `connect-src 'self'${formOrigin ? ` ${formOrigin}` : ''}`,
    `form-action ${formOrigin ? `${formOrigin} https://web3forms.com` : "'none'"}`,
    "base-uri 'self'",
    "object-src 'none'",
  ].join('; ');
}

/** `head` holds what only this page needs. */
export const renderDocument = ({ site, lang, dir }, { title, head, body }) => String(html`<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy(site)}">

<title>${title}</title>
<meta name="theme-color" content="#f1f5f7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f1b22" media="(prefers-color-scheme: dark)">

<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/images/favicon.svg" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="/assets/images/icon-180.png">
<link rel="manifest" href="/site.webmanifest">

${FONTS[lang].map((script) => html`<link rel="preload" href="/assets/fonts/readex-pro-${script}.woff2" as="font" type="font/woff2" crossorigin>
`)}<link rel="stylesheet" href="/assets/css/site.css">
<script src="/assets/js/core/boot.js"></script>

${head}
</head>
<body>
${body}
</body>
</html>
`);
