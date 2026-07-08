# Portfolio-FE

Vanilla HTML/CSS/JS frontend for the Portfolio site. ES modules, no build step,
no framework — see `assets/js/core/` for the shared request/i18n/theme layer.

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

Right-click `index.html` → *Open with Live Server*. Set its port to `5500` in
the extension settings if it defaults to something else (see CORS note below).

## Backend

The site expects the Portfolio API at `http://localhost:5116` (its default
`dotnet run` port — see `../../.NET-Projects/Portfolio/WebApi/Properties/launchSettings.json`).
Start it before loading the site:

```
cd ../../.NET-Projects/Portfolio/WebApi
dotnet run
```

### CORS

The backend's `Cors:AllowedOrigins` (in `appsettings.json` /
`appsettings.Development.json`) currently allows `http://localhost:5500`,
`http://127.0.0.1:5500`, `http://localhost:3000`, and `http://localhost:8080`.
If you serve this site on a different port, add it there too or requests will
fail with a CORS error in the console.

### Different API URL (e.g. a deployed backend)

Copy `assets/js/core/env.example.js` to `assets/js/core/env.js` (gitignored)
and set `window.PF_API_BASE_URL` there. Load it as a classic `<script>` in
`index.html` **before** the `pages/home.js` module script.

## Project structure

```
assets/
  css/            app.css (design tokens + base), components.css (sections), rtl.css
  js/core/        api.js, i18n.js, theme.js, config.js, date.js, html.js (escaping)
  js/services/    one file per backend feature (projects, skills, site, ...)
  js/components/  toast, scroll-reveal, typed text, navbar behavior
  js/pages/       home.js — orchestrates the whole page
  locales/        en.json / ar.json — static UI chrome only (nav labels, buttons,
                   form text). Dynamic content from the database displays in
                   whichever language it was entered in; the schema doesn't
                   carry bilingual columns.
```
