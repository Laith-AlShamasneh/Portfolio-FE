/**
 * site.test.mjs — checks the finished site, page by page.
 *
 *   npm test
 *
 * Builds into a temporary folder, then reads the output the way a browser or a
 * crawler without JavaScript would. The generated markup is regular enough that
 * simple patterns are reliable here; this is not a general HTML parser.
 */

import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, test } from 'node:test';
import { gzipSync } from 'node:zlib';
import { build } from '../build.mjs';
import { LANGUAGES, loadContent, pathFor } from '../templates/content.mjs';
import { html, json } from '../templates/html.mjs';
import { renderPage } from '../templates/page.mjs';

const out = mkdtempSync(join(tmpdir(), 'portfolio-'));
build(out);
after(() => rmSync(out, { recursive: true, force: true }));

const content = loadContent();
const { site } = content;
const TEST_KEY = '00000000-0000-4000-8000-000000000000';
const withForm = { ...content, site: { ...site, web3formsKey: TEST_KEY } };

const read = (path) => readFileSync(join(out, path), 'utf8');
const all = (text, pattern) => [...text.matchAll(pattern)].map((match) => match[1]);
const unescape = (text) => text.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const visibleText = (page) => unescape(page.replace(/<(script|svg|head)[\s\S]*?<\/\1>/g, '').replace(/<wbr>|\u200E/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
const policy = (page) => unescape(page.match(/Content-Security-Policy" content="([^"]+)"/)[1]);

for (const lang of LANGUAGES) {
  const page = read(`${pathFor(lang)}index.html`);
  const url = site.url + pathFor(lang);

  describe(`page: ${pathFor(lang)}`, () => {
    test('declares its language and direction', () => {
      assert.match(page, new RegExp(`<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">`));
    });

    test('contains all content without JavaScript', () => {
      const text = visibleText(page);
      const expected = [
        ...content.projects.flatMap((item) => [item.title, item.summary, item.employer, ...item.technologies]),
        ...content.projects.flatMap((item) => item.changes ?? []).flatMap((change) => [change.part, change.before, change.after, change.result]),
        ...content.experience.flatMap((item) => [item.title, item.org, item.summary]),
        ...content.education.map((item) => item.title),
        ...content.certificates.flatMap((item) => [item.name, item.issuer]),
        ...content.skills.flatMap((group) => [group.name, ...group.skills]),
        site.email, site.phone,
      ].filter(Boolean).map((field) => (typeof field === 'string' ? field : field[lang]));

      for (const value of expected) assert.ok(text.includes(value), `missing: ${value}`);
    });

    test('has no unresolved values', () => {
      assert.doesNotMatch(visibleText(page), /undefined|\bnull\b|\[object|NaN|\$\{/);
      assert.doesNotMatch(page, /="(undefined|null|NaN|\[object Object\])"/);
    });

    test('every local link and asset exists', () => {
      const refs = all(page, /(?:href|src)="(\/[^"#]*)"/g);
      assert.ok(refs.length > 10);
      for (const ref of refs) assert.ok(existsSync(join(out, ref.endsWith('/') ? `${ref}index.html` : ref)), `missing: ${ref}`);
    });

    test('external links are complete and open safely', () => {
      for (const tag of page.match(/<a [^>]*href="https?:[^>]*>/g)) {
        assert.notEqual(new URL(tag.match(/href="([^"]+)"/)[1]).pathname, '/', `points at a home page: ${tag}`);
        assert.match(tag, /target="_blank" rel="noopener noreferrer"/);
      }
    });

    test('ids are unique and every reference to one resolves', () => {
      const ids = all(page, / id="([^"]+)"/g);
      assert.equal(new Set(ids).size, ids.length, 'duplicate id');
      const refs = [
        ...all(page, /href="#([^"]+)"/g),
        ...all(page, /url\(#([^)]+)\)/g),
        ...all(page, / (?:for|aria-labelledby|aria-describedby|aria-controls)="([^"]+)"/g),
      ];
      for (const ref of refs) assert.ok(ids.includes(ref), `nothing has id "${ref}"`);
    });

    test('has one h1 and no skipped heading levels', () => {
      const levels = all(page, /<h([1-6])/g).map(Number);
      assert.equal(levels.filter((level) => level === 1).length, 1);
      levels.reduce((previous, level) => { assert.ok(level <= previous + 1, `h${previous} → h${level}`); return level; }, 0);
    });

    test('the menu lists every section, in page order', () => {
      const sections = all(page, /<section [^>]*id="([^"]+)"/g).filter((id) => id !== 'top');
      assert.deepEqual(all(page, /class="nav-link" href="#([^"]+)"/g), sections);
    });

    test('images have alt text and reserved space', () => {
      for (const tag of page.match(/<img [^>]*>/g) ?? []) assert.match(tag, /alt="[^"]*" width="\d+" height="\d+"/);
    });

    test('icon-only controls have a name', () => {
      for (const tag of page.match(/<(?:a|button) [^>]*class="btn-icon[^>]*>/g)) assert.match(tag, /aria-label="[^"]+"/);
    });

    test('nothing on the page is blocked by its own security policy', () => {
      for (const markup of [page, renderPage(withForm, lang)]) {
        assert.match(policy(markup), /script-src 'self'; style-src 'self'/);
        assert.doesNotMatch(markup, /\sstyle="|<style|\son\w+="/, 'inline style or handler');
        for (const tag of markup.match(/<script[^>]*>/g)) assert.match(tag, /src="\/|type="application\/(ld\+)?json"/, tag);
      }
    });

    test('preloads only the scripts this language is written in', () => {
      const fonts = all(page, /rel="preload" href="[^"]*readex-pro-(\w+)\.woff2" as="font" type="font\/woff2" crossorigin/g);
      assert.deepEqual(fonts, lang === 'ar' ? ['arabic', 'latin'] : ['latin']);
    });

    test('the diagram switch is a labelled, described pair with one choice made', () => {
      const radios = page.match(/<input [^>]*type="radio"[^>]*>/g);
      assert.equal(radios.length, 2);
      assert.equal(radios.filter((tag) => / checked>/.test(tag)).length, 1);
      for (const tag of radios) {
        assert.ok(page.includes(`<label for="${tag.match(/ id="([^"]+)"/)[1]}">`));
        assert.match(tag, /name="system".* aria-describedby="caption-/);
      }
    });

    test('search metadata matches its own address', () => {
      assert.ok(page.includes(`<link rel="canonical" href="${url}">`));
      assert.ok(page.includes(`<meta property="og:url" content="${url}">`));
      for (const code of LANGUAGES) assert.ok(page.includes(`hreflang="${code}" href="${site.url + pathFor(code)}"`));
      const data = JSON.parse(page.match(/ld\+json">([\s\S]*?)<\/script>/)[1]);
      assert.equal(data.url, url);
      assert.ok(data.sameAs.includes(site.github));
    });

    test('first load stays under the 55 KB the site claims, fonts included', () => {
      const loaded = [`${pathFor(lang)}index.html`, ...all(page, /<(?:link rel="(?:stylesheet|modulepreload|preload)"|script)[^>]*(?:href|src)="([^"]+)"/g)];
      const bytes = loaded.reduce((sum, path) => sum + (path.endsWith('.woff2') ? readFileSync(join(out, path)) : gzipSync(readFileSync(join(out, path)))).length, 0);
      assert.ok(bytes < 55 * 1024, `${(bytes / 1024).toFixed(1)} KB`);
    });
  });
}

describe('site', () => {
  test('languages have the same interface copy', () => {
    const keys = (node, path = '') => Object.entries(node).flatMap(([key, value]) => (typeof value === 'object' ? keys(value, `${path}${key}.`) : `${path}${key}`));
    assert.deepEqual(keys(content.text.ar), keys(content.text.en));
  });

  test('sitemap and robots.txt match the published pages', () => {
    assert.deepEqual(all(read('sitemap.xml'), /<loc>([^<]+)/g), LANGUAGES.map((lang) => site.url + pathFor(lang)));
    assert.ok(read('robots.txt').includes(`${site.url}/sitemap.xml`));
  });

  test('publishes only what a visitor needs', () => {
    assert.deepEqual(readdirSync(out).sort(), ['ar', 'assets', 'index.html', 'robots.txt', 'site.webmanifest', 'sitemap.xml']);
  });

  test('every script import resolves, and each static one is preloaded', () => {
    const page = read('index.html');
    const seen = new Set();
    const visit = (path, isStatic) => {
      if (seen.has(path)) return;
      seen.add(path);
      const source = read(path);
      const resolve = (ref) => new URL(ref, `http://x${path}`).pathname;
      if (isStatic && path !== '/assets/js/app.js') assert.ok(page.includes(`modulepreload" href="${path}"`), `not preloaded: ${path}`);
      for (const ref of all(source, /^import .*? from '([^']+)'/gm)) visit(resolve(ref), isStatic);
      for (const ref of all(source, /\bimport\('([^']+)'\)/g)) visit(resolve(ref), false);
    };
    visit('/assets/js/app.js', true);
    assert.ok(seen.size >= 5);
  });
});

describe('styles', () => {
  const css = read('assets/css/site.css');

  test('every file they load exists', () => {
    const files = all(css, /url\("?(\/[^")]+)/g);
    assert.equal(files.length, 2);
    for (const file of files) assert.ok(existsSync(join(out, file)), `missing: ${file}`);
  });

  test('every custom property they use is defined', () => {
    const defined = new Set(all(css, /(--[\w-]+)\s*:/g));
    for (const name of all(css, /var\((--[\w-]+)\)/g)) assert.ok(defined.has(name), `undefined: ${name}`);
  });

  const luminance = (hex) => {
    const [r, g, b] = hex.match(/\w\w/g).map((pair) => parseInt(pair, 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
    return (light + 0.05) / (dark + 0.05);
  };

  /* [foreground, backgrounds it is used on, minimum ratio] */
  const PAIRS = [
    ['text', ['bg', 'bg-subtle', 'bg-inset', 'surface', 'layer-outer', 'layer-middle', 'legacy-subtle'], 4.5],
    ['text-secondary', ['bg', 'bg-subtle', 'bg-inset', 'surface', 'layer-outer'], 4.5],
    ['text-muted', ['bg', 'bg-subtle', 'bg-inset', 'surface'], 4.5],
    ['accent', ['bg', 'bg-subtle', 'surface', 'accent-subtle', 'layer-outer'], 4.5],
    ['accent-contrast', ['accent', 'accent-hover'], 4.5],
    ['bg', ['legacy'], 4.5],
    ['danger', ['bg', 'bg-subtle', 'surface'], 4.5],
    ['border-strong', ['bg', 'bg-subtle', 'surface'], 3],
    ['legacy', ['bg'], 4.5],
    ['legacy', ['legacy-subtle'], 3],
  ];

  for (const theme of ['light', 'dark']) {
    test(`text and controls stand out enough in the ${theme} theme`, () => {
      const block = css.match(new RegExp(`\\[data-theme="${theme}"\\] \\{([^}]*)`))[1];
      const colour = Object.fromEntries([...block.matchAll(/--([\w-]+): #(\w{6});/g)].map(([, name, hex]) => [name, hex]));
      for (const [front, backs, minimum] of PAIRS) {
        for (const back of backs) {
          const ratio = contrast(colour[front], colour[back]);
          assert.ok(ratio >= minimum, `${front} on ${back}: ${ratio.toFixed(2)}`);
        }
      }
    });
  }
});

describe('contact form', () => {
  test('is absent, and its origin blocked, until a key is set', () => {
    const page = renderPage({ ...content, site: { ...site, web3formsKey: null } }, 'en');
    assert.doesNotMatch(page, /<form|web3forms/);
    assert.match(policy(page), /form-action 'none'/);
    assert.ok(page.includes(`href="mailto:${site.email}"`) && page.includes('href="tel:+'));
  });

  test('appears, and is allowed to send, once a key is set', () => {
    const page = renderPage(withForm, 'en');
    assert.match(page, new RegExp(`<form[^>]+action="https://api.web3forms.com/submit" method="post">\\s*<input type="hidden" name="access_key" value="${TEST_KEY}">`));
    assert.match(policy(page), /connect-src 'self' https:\/\/api\.web3forms\.com; form-action https:\/\/api\.web3forms\.com/);
  });

  test('a malformed key stops the build', () => {
    assert.throws(() => renderPage({ ...content, site: { ...site, web3formsKey: 'YOUR-KEY' } }, 'en'), /not a valid Web3Forms/);
  });
});

describe('templates', () => {
  test('content is escaped, never parsed as markup', () => {
    assert.equal(String(html`<p title="${'"x"'}">${'<script>&'}</p>`), '<p title="&quot;x&quot;">&lt;script&gt;&amp;</p>');
    assert.equal(String(html`${[html`<b>${1}</b>`, null, false]}`), '<b>1</b>');
    assert.ok(!String(json({ a: '</script>' })).includes('</script>'));
  });

  test('Latin names keep their punctuation in Arabic text', () => {
    assert.match(renderPage(content, 'ar'), /<h1>[^<]*\u200E\.NET\u200E/);
    assert.doesNotMatch(renderPage(content, 'en'), /\u200E/);
  });

  test('a missing translation stops the build', () => {
    const { ar, en } = content.text;
    assert.throws(() => renderPage({ ...content, text: { en, ar: { ...ar, hero: {} } } }, 'ar'), /missing "hero\./);
    assert.throws(() => renderPage({ ...content, skills: [{ icon: 'code', name: { en: 'Only English' }, skills: [] }] }, 'ar'), /Missing "ar" translation/);
  });
});
