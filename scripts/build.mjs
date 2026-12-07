import { stages } from '../public/peaks.js';
import { readdir, mkdir, readFile, writeFile, copyFile, cp } from 'node:fs/promises';

const assets = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/expedition.js': ['expedition.js', 'text/javascript; charset=utf-8'],
  '/panoramas.js': ['panoramas.js', 'text/javascript; charset=utf-8'],
  '/cartes.js': ['cartes.js', 'text/javascript; charset=utf-8'],
  '/peaks.js': ['peaks.js', 'text/javascript; charset=utf-8'],
  '/expedition.css': ['expedition.css', 'text/css; charset=utf-8'],
  '/bonus.js': ['bonus.js', 'text/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/style-trace.css': ['style.css', 'text/css; charset=utf-8'],
  '/relief-depart.webp': ['relief-depart.webp', 'image/webp'],
  '/voie-du-gouter.webp': ['voie-du-gouter.webp', 'image/webp'],
  '/patchwork-escalade.webp': ['patchwork-escalade.webp', 'image/webp'],
  '/logo-defi-mont-blanc.png': ['logo-defi-mont-blanc.png', 'image/png'],
  '/logo-as-vauban.png': ['logo-as-vauban.png', 'image/png'],
};
for (const file of await readdir('public/materiel')) {
  assets['/materiel/' + file] = ['materiel/' + file, 'image/webp'];
}
for (const file of await readdir('public/cartes')) {
  const type = file.endsWith('.webp') ? 'image/webp' : 'application/geo+json';
  assets['/cartes/' + file] = ['cartes/' + file, type];
}
const embedded = Object.fromEntries(await Promise.all(Object.entries(assets).map(async ([path, [file, type]]) =>
  [path, { type, data: (await readFile('public/' + file)).toString('base64') }],
)));
const activeSummitPaths = stages.slice(1).map(stage => '/sommet/' + stage.id);
const apiWorker = await readFile('worker.mjs', 'utf8');
const entrypoint = apiWorker + '\nconst assets = ' + JSON.stringify(embedded) + ';\nconst activeSummitPaths = ' + JSON.stringify(activeSummitPaths) + ';\n' + String.raw`
const security = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
};
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, '') || '/';
    if (path.startsWith('/api/')) {
      try { return await api(request, env, path); }
      catch (exception) {
        console.error('Challenge storage request failed:', exception.message);
        return error('Le compteur partagé est temporairement indisponible.', 503);
      }
    }
    if (path.startsWith('/sommet/') && !activeSummitPaths.includes(path) && ['GET', 'HEAD'].includes(request.method)) {
      const location = url.searchParams.get('demo') === '1' ? '/expedition?demo=1' : '/expedition';
      return new Response(null, { status: 302, headers: { ...security, Location: location } });
    }
    const page = ['/', '/mont-blanc', '/suivi', '/demo', '/prof', '/compteur', '/expedition', '/everest', ...activeSummitPaths].includes(path);
    const asset = assets[page ? '/' : path];
    if (!asset || !['GET', 'HEAD'].includes(request.method)) return new Response('Page introuvable', { status: 404, headers: security });
    const body = request.method === 'HEAD' ? null : Uint8Array.from(atob(asset.data), char => char.charCodeAt(0));
    return new Response(body, { headers: { ...security, 'Content-Type': asset.type, 'Cache-Control': page ? 'no-cache' : 'public, max-age=3600', ...(['/prof', '/compteur', '/demo'].includes(path) ? {'X-Robots-Tag': 'noindex'} : {}) } });
  },
};
`;
await mkdir('dist/server', { recursive: true });
await mkdir('dist/.openai', { recursive: true });
await writeFile('dist/server/index.js', entrypoint);
await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json');

await cp('drizzle', 'dist/drizzle', { recursive: true });
