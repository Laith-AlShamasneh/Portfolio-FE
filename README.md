# Portfolio — Laith Al-Shamasneh

A static portfolio site. **No framework, no build step, no dependencies, no
backend.** Plain HTML, CSS, and ES modules — deploy the folder as-is.

| | |
|---|---|
| Payload over the wire | **~31 KB gzipped** (118 KB raw — heavily commented) |
| Third-party runtime deps | none |
| Network requests to third parties | none (only the contact form, on submit) |
| Build step | none |
| Languages | English + Arabic, full RTL |
| Themes | Light + dark, system-aware |

---

## Running locally

**Opening `index.html` by double-clicking won't work** (`file://`). Two things
break: root-relative paths (`/assets/…`) resolve against the drive root, and
browsers refuse to load ES modules over `file://`. Serve it over HTTP:

```bash
python -m http.server 5500
```

Then open <http://localhost:5500>. Or use VS Code's *Live Server* extension —
any static server works, no port is special.

---

## Before you publish — required edits

Content is populated from the CV in `assets/files/resume.pdf`. Three gaps
remain, because they aren't in the CV:

| Still needed | Where |
|---|---|
| **GitHub profile URL** | `index.html` — hero social list, footer social list, and the JSON-LD `sameAs` array |
| **University name** | `assets/data/education.json` → `org` (currently `null`, so only "Jordan" renders) |
| **Contact-form key** | `assets/js/core/config.js` → `CONTACT.accessKey` |
| **Your domain**, if not `laithalshamasneh.com` | `index.html` (`canonical`, `og:url`, `og:image`), `sitemap.xml`, `robots.txt` |

Optional: `repoUrl` / `demoUrl` are `null` for every project in
`assets/data/projects.json` — fill in any that have a public repo or live
deployment and the buttons appear automatically.

### Contact form

The form posts to [Web3Forms](https://web3forms.com) — free, no server needed.
The access key is **public by design**; it only permits sending to your own
inbox, so committing it is safe.

Until a valid key is set, the form validates input then shows a message
pointing visitors at your email address rather than failing with a confusing
API error.

---

## Editing content

Shell copy (hero, about, nav, labels) lives in `assets/locales/{en,ar}.json`,
bound to the markup through `data-i18n` attributes. Collections live in
`assets/data/`:

| File | Renders |
|---|---|
| `skills.json` | Skills section, grouped with proficiency meters |
| `projects.json` | Project grid; filter chips are derived from the tags used |
| `experience.json` | Career timeline |
| `education.json` | Education timeline |
| `certificates.json` | Certifications — the whole section auto-hides while empty |

### Bilingual fields

Any translatable field is an object; anything that shouldn't be translated
(tech names, URLs, brand names) stays a plain string:

```jsonc
"title": { "en": "Portfolio", "ar": "الموقع الشخصي" },  // translated
"technologies": ["ASP.NET Core", "SQL Server"]           // never translated
```

`pick()` in `core/i18n.js` resolves either shape, falling back to English.

---

## Architecture

```
index.html            Semantic markup + inline SVG icon sprite
assets/
  css/
    tokens.css        Design tokens — the only place colours/spacing are defined
    base.css          Reset, typography, layout primitives (replaces a CSS framework)
    components.css    Every component
  js/
    app.js            Entry point; boots i18n then renders sections
    core/
      boot.js         Pre-paint theme/lang application (classic script, anti-FOUC)
      config.js       Tunables
      data.js         JSON loader with in-flight caching
      dom.js          el()/icon()/render() — safe node construction
      format.js       Intl date formatting
      i18n.js         Translation engine
      theme.js        Light/dark switching
    features/         One module per section
    ui/               reveal.js (animation), toast.js
  data/               Content collections
  locales/            en.json, ar.json
```

**Rendering rule:** never interpolate data into an HTML string. Build nodes
with `el()` and set text via `textContent`, so content can't be parsed as
markup. This is why there's no HTML-escaping helper on the hot path.

### Notable decisions

- **No CSS/JS framework.** Bootstrap accounted for ~540 KB (CSS + JS + icon
  webfont) while only its grid, a few utilities, and one collapse widget were
  used. All replaced with CSS Grid, logical properties, and ~250 lines of JS.
- **Inline SVG sprite instead of an icon font.** ~4 KB of markup replaces a
  232 KB webfont, with no extra request and no flash of unstyled icons.
- **System font stack.** No webfont download means no render-blocking request,
  no layout shift, and no third-party origin in the CSP. Distinctiveness comes
  from the type scale and spacing instead.
- **Animation is progressive enhancement.** The hidden pre-animation state only
  applies once JS confirms it can drive the reveal, plus a failsafe timer. If
  anything goes wrong, content stays visible rather than stuck at `opacity: 0`.

---

## Accessibility

Targets WCAG 2.2 AA: semantic landmarks, a skip link, visible focus rings,
≥44px touch targets, labelled form fields with `aria-invalid` and focus
management, a focus-trapped mobile drawer that closes on <kbd>Esc</kbd>,
`aria-live` status messages, and full `prefers-reduced-motion` support.

---

## Deploying

Any static host — push the folder as-is. GitHub Pages, Netlify, Vercel, and
Cloudflare Pages all have free tiers that work without configuration.

The CSP lives in a `<meta>` tag so it applies on hosts where you can't set
headers. If your host *does* support headers, moving it there is stricter
(a meta CSP can't enforce `frame-ancestors`).
