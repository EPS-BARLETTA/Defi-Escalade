import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { localDb } from './local-db.mjs';

execFileSync(process.execPath, ['scripts/build.mjs']);
const { default: worker } = await import('../dist/server/index.js');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.geojson': 'application/geo+json' };
// Imite le service de fichiers statiques de Cloudflare (dossier dist/site).
const ASSETS = {
  async fetch(request) {
    let path = decodeURIComponent(new URL(request.url).pathname);
    if (path.endsWith('/')) path += 'index.html';
    const file = normalize(join('dist/site', path));
    if (!file.startsWith(normalize('dist/site'))) return new Response('Page introuvable', { status: 404 });
    try {
      const body = await readFile(file);
      return new Response(request.method === 'HEAD' ? null : body, { headers: { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' } });
    } catch {
      return new Response('Page introuvable', { status: 404 });
    }
  },
};
const env = { DB: localDb(), TEACHER_KEY: process.env.TEACHER_KEY || '', ASSETS };
const portArgument = process.argv.indexOf('--port');
const port = Number(portArgument > 0 ? process.argv[portArgument + 1] : process.env.PORT || 3000);
createServer(async (incoming, outgoing) => {
  const hasBody = ['POST', 'PUT', 'PATCH'].includes(incoming.method);
  const request = new Request('http://localhost:' + port + incoming.url, {
    method: incoming.method,
    headers: incoming.headers,
    ...(hasBody ? { body: incoming, duplex: 'half' } : {}),
  });
  const response = await worker.fetch(request, env);
  outgoing.writeHead(response.status, Object.fromEntries(response.headers));
  outgoing.end(Buffer.from(await response.arrayBuffer()));
}).listen(port, '0.0.0.0');
