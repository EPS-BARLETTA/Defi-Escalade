// Prépare le déploiement Cloudflare :
// - dist/site : pages, scripts, styles et images servis comme fichiers statiques ;
// - dist/server/index.js : le Worker (API du compteur + routes des pages).
import { stages } from '../public/peaks.js';
import { cp, copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await mkdir('dist/server', { recursive: true });
await cp('public', 'dist/site', { recursive: true });
// La page charge style-trace.css : même feuille que style.css.
await copyFile('public/style.css', 'dist/site/style-trace.css');

const activeSummitPaths = stages.slice(1).map(stage => '/sommet/' + stage.id);
const apiWorker = await readFile('worker.mjs', 'utf8');
const entrypoint = apiWorker + '\nconst activeSummitPaths = ' + JSON.stringify(activeSummitPaths) + ';\n' + String.raw`
const security = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self' https://gc.zgo.at; connect-src 'self' https://defi-escalade-vauban.goatcounter.com; style-src 'self' 'unsafe-inline'; img-src 'self' https://defi-escalade-vauban.goatcounter.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
};
const pages = ['/', '/mont-blanc', '/suivi', '/demo', '/prof', '/compteur', '/expedition', '/everest', ...activeSummitPaths];

function withHeaders(response, extra = {}) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries({ ...security, ...extra })) headers.set(name, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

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
    if (!['GET', 'HEAD'].includes(request.method)) return new Response('Page introuvable', { status: 404, headers: security });
    if (path.startsWith('/sommet/') && !activeSummitPaths.includes(path)) {
      const location = url.searchParams.get('demo') === '1' ? '/expedition?demo=1' : '/expedition';
      return new Response(null, { status: 302, headers: { ...security, Location: location } });
    }
    if (pages.includes(path)) {
      const page = await env.ASSETS.fetch(new Request(new URL('/', url), { method: request.method }));
      return withHeaders(page, {
        'Cache-Control': 'no-cache',
        ...(['/prof', '/compteur', '/demo'].includes(path) ? { 'X-Robots-Tag': 'noindex' } : {}),
      });
    }
    if (path === '/index.html') return new Response('Page introuvable', { status: 404, headers: security });
    const asset = await env.ASSETS.fetch(request);
    return withHeaders(asset, asset.ok ? { 'Cache-Control': 'public, max-age=3600' } : {});
  },
};
`;
await writeFile('dist/server/index.js', entrypoint);
