/**
 * build.mjs — turns /content, /templates, /styles and /public into /dist.
 *
 *   node build.mjs
 *
 * No packages. Only what is written here ends up in dist, which is the folder
 * to publish.
 */

import { cpSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGUAGES, loadContent, pathFor } from './templates/content.mjs';
import { html } from './templates/html.mjs';
import { renderNotFound } from './templates/not-found.mjs';
import { renderPage } from './templates/page.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));

/* One stylesheet, in cascade order. */
const STYLES = ['tokens', 'base', 'components'];

const stylesheet = () => STYLES
  .map((name) => readFileSync(join(ROOT, 'styles', `${name}.css`), 'utf8'))
  .join('\n')
  .replace(/\/\*[\s\S]*?\*\//g, '')   // comments
  .replace(/\s*\n\s*/g, '\n')         // indentation and blank lines
  .trim();

/** Each language lists every version, itself included, as search engines expect. */
const sitemap = ({ site }) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGUAGES.map((lang) => html`  <url>
    <loc>${site.url + pathFor(lang)}</loc>
${LANGUAGES.map((code) => html`    <xhtml:link rel="alternate" hreflang="${code}" href="${site.url + pathFor(code)}"/>
`)}    <xhtml:link rel="alternate" hreflang="x-default" href="${site.url}/"/>
  </url>`).join('\n')}
</urlset>
`;

export function build(outDir = join(ROOT, 'dist')) {
  const content = loadContent();
  const write = (path, data) => {
    const file = join(outDir, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, data);
  };

  cpSync(join(ROOT, 'public'), outDir, { recursive: true });
  for (const lang of LANGUAGES) {
    write(`${pathFor(lang)}index.html`, renderPage(content, lang));
    write(`${pathFor(lang)}404.html`, renderNotFound(content, lang));
  }
  write('assets/css/site.css', stylesheet());
  write('sitemap.xml', sitemap(content));
}

// Run directly, not imported. The real path, in case the folder is a link.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Start clean so a file deleted from the source can't linger in the output.
  rmSync(join(ROOT, 'dist'), { recursive: true, force: true });
  build();
  console.log('Built dist/');
}
