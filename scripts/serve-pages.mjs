// Serves dist/ the way GitHub Pages does, so local tests see the same status codes as the live site:
// files and folder index.html files get 200; anything else gets 404.html with status 404.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const PORT = Number(process.env.PORT || 4173);
const BASE = process.env.BASE_PATH || '/kettle-and-leaf/';
const ROOT = 'dist';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };

async function file(p) { try { const s = await stat(p); return s.isDirectory() ? file(join(p, 'index.html')) : p; } catch { return null; } }

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'); const path = decodeURIComponent(url.pathname);
  if (path === BASE.slice(0, -1)) { res.writeHead(301, { location: BASE }); return res.end(); }
  const rel = path.startsWith(BASE) ? normalize(path.slice(BASE.length)).replace(/^(\.\.[/\\])+/, '') : null;
  const found = rel !== null && await file(join(ROOT, rel));
  // GitHub Pages redirects a folder without its trailing slash (/shop -> /shop/)
  if (found && found.endsWith('index.html') && !path.endsWith('/') && rel !== '') { res.writeHead(301, { location: url.pathname + '/' + url.search }); return res.end(); }
  const p = found || join(ROOT, '404.html');
  res.writeHead(found ? 200 : 404, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' });
  res.end(await readFile(p));
}).listen(PORT, () => console.log(`GitHub Pages lookalike on http://localhost:${PORT}${BASE}`));
