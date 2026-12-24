/**
 * serve.mjs — local preview at http://localhost:5500.
 *
 * Rebuilds whenever a page is requested, so editing any source file and
 * refreshing the browser is the whole workflow. For development only.
 */

import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('dist', import.meta.url));
const PORT = Number(process.env.PORT) || 5500;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.pdf': 'application/pdf',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json',
};

/* A fresh process per build picks up edited templates; imports are cached. */
const BUILD = fileURLToPath(new URL('build.mjs', import.meta.url));
const rebuild = () => new Promise((resolve, reject) => {
  execFile(process.execPath, [BUILD], (error, _stdout, stderr) => (error ? reject(new Error(stderr)) : resolve()));
});

createServer(async (request, response) => {
  const send = (status, type, body) => { response.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' }); response.end(body); };
  const { pathname } = new URL(request.url, 'http://localhost');
  const isPage = pathname.endsWith('/');
  const file = join(DIST, decodeURIComponent(pathname), isPage ? 'index.html' : '');

  if (!file.startsWith(DIST + sep)) return send(403, TYPES['.txt'], 'Forbidden');
  try {
    if (isPage) await rebuild();
  } catch (error) {
    console.error(error.message);
    return send(500, TYPES['.txt'], error.message);
  }
  try {
    send(200, TYPES[extname(file)] ?? 'application/octet-stream', await readFile(file));
  } catch {
    send(404, TYPES['.txt'], 'Not found');
  }
}).listen(PORT, 'localhost', () => console.log(`http://localhost:${PORT}`));
