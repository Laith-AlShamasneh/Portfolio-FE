/**
 * serve.mjs — local preview at http://localhost:5500.
 *
 * Rebuilds whenever a page is requested, so editing any source file and
 * refreshing the browser is the whole workflow. For development only.
 */

import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('dist', import.meta.url));
const PORT = Number(process.env.PORT) || 5500;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.pdf': 'application/pdf',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json',
};

/* A fresh process per build picks up edited templates; imports are cached.
   Requests that arrive during a build share it. */
const BUILD = fileURLToPath(new URL('build.mjs', import.meta.url));
let building = null;
const rebuild = () => (building ??= new Promise((resolve, reject) => {
  execFile(process.execPath, [BUILD], (error, _stdout, stderr) => (error ? reject(new Error(stderr)) : resolve()));
}).finally(() => { building = null; }));

createServer(async (request, response) => {
  const send = (status, type, body) => { response.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' }); response.end(body); };
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = join(DIST, path, path.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(DIST + sep)) return send(403, TYPES['.txt'], 'Forbidden');

    if (!extname(path) || building) await rebuild();
    const found = await readFile(file).catch(() => null);
    if (found) return send(200, TYPES[extname(file)] ?? 'application/octet-stream', found);

    // Like the live site: folders end in a slash, and the nearest 404 page.
    if (existsSync(join(file, 'index.html'))) {
      response.writeHead(307, { location: `${path}/` });
      return response.end();
    }
    return send(404, TYPES['.html'], await readFile(join(DIST, path.startsWith('/ar/') ? 'ar' : '', '404.html')));
  } catch (error) {
    console.error(error.message);
    return send(500, TYPES['.txt'], error.message);
  }
}).listen(PORT, 'localhost', () => console.log(`http://localhost:${PORT}`));
