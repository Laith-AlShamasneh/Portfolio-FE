# Portfolio-FE

Vanilla HTML/CSS/JS portfolio site. ES modules, no build step, no framework,
**no backend** — a fully static site that reads its content from
`/assets/data/*.json` and costs nothing to host.

> A .NET/SQL Server backend for this same content exists as a separate
> project (`../../.NET-Projects/Portfolio`) and is kept around purely to
> demonstrate full-stack work — the live site doesn't call it. If you ever
> want to go back to a dynamic backend, the service files under
> `assets/js/services/` are where that swap would happen.

## Running locally

**This site will not work if you open `index.html` directly by double-clicking
it** (`file://...`). Two things break under `file://`:

- Every asset path is root-relative (`/assets/css/app.css`), which resolves
  against your drive root instead of the project folder.
- Browsers refuse to load `<script type="module">` at all under `file://`
  (CORS policy), so none of the site's JavaScript runs.

You must serve the folder over `http://`. Pick one:

### Option A — Python (already on this machine)

```
cd Portfolio-FE
py -m http.server 5500
```

Then open **http://localhost:5500** (not `http://localhost:5500/index.html`
via a file path — use the URL).

### Option B — VS Code "Live Server" extension

Right-click `index.html` → *Open with Live Server*.

That's it — no backend, no database, no CORS configuration to keep in sync.

## Editing content

All content lives in `assets/data/*.json`:

| File | Renders in |
|---|---|
| `site-shell.json` | Nav menu, hero, about, footer, social links, SEO meta |
| `skills.json` | Skills section (grouped by category) |
| `projects.json` | Projects grid (each entry embeds its own tech tags + gallery images) |
| `technologies.json` | The filter chips above the projects grid |
| `education.json` | Education timeline |
| `experience.json` | Work experience timeline |
| `certificates.json` | Certificates grid (currently empty — add entries as you earn them) |

Edit the JSON directly and reload — no build step, no deploy pipeline beyond
pushing the static files.

### Bilingual fields

Any text field that should be translated is an object instead of a plain
string: `{ "en": "...", "ar": "..." }`. `pages/home.js`'s `pickText()` picks
the right one for the current UI language (falling back to `en` if a
translation is missing). Proper nouns that shouldn't be translated — project
brand names, technology names, emails, phone numbers, image URLs — stay
plain strings; `pickText()` returns those as-is regardless of language.

## Contact form

The contact form posts directly to [Web3Forms](https://web3forms.com), a free
form-backend service built for exactly this (no server of your own required,
generous free tier, the access key is meant to be public/client-side).

**Before deploying:**
1. Create a free account at https://web3forms.com and grab your Access Key.
2. Paste it into `assets/js/core/config.js` → `Config.CONTACT_FORM.ACCESS_KEY`
   (it currently holds a placeholder and submissions will fail until you do).

## Deploying (free static hosts)

Any static host works — push this folder as-is. A few free options:
- **GitHub Pages** — serve straight from the repo, custom domain supported.
- **Netlify** / **Vercel** — drag-and-drop or Git-connected deploys, free tier.
- **Cloudflare Pages** — same idea, generous free tier.

No environment variables or server config needed beyond the Web3Forms key
above (which lives in the committed JS, not a secret store — that's by
design for this service).

## Project structure

```
assets/
  data/           site-shell.json, skills.json, projects.json, technologies.json,
                  education.json, experience.json, certificates.json
  css/            app.css (design tokens + base), components.css (sections), rtl.css
  js/core/        data.js (static JSON loader + cache), i18n.js, theme.js,
                  config.js, date.js, html.js (escaping)
  js/services/    one file per content area (projects, skills, site, contact, ...)
  js/components/  toast, scroll-reveal, typed text, navbar behavior
  js/pages/       home.js — orchestrates the whole page
  locales/        en.json / ar.json — static UI chrome (nav labels, buttons, form
                   text, validation messages). Content fields in assets/data/*.json
                   are bilingual too — see "Bilingual fields" above.
```
