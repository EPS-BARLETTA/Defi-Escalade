import { cp, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [source, output] = process.argv.slice(2);
const assets = join(output, 'couverture');
const live = 'https://defi-escalade-5-continents-vauban.teamvauban-1631.chatgpt.site';
const read = file => readFile(join(source, file), 'utf8');
const write = (file, content) => writeFile(join(output, file), content);
const localAssets = text => text.replace(/(["'])\/(logo-|materiel\/|cartes\/|voie-du-gouter)/g, '$1./couverture/$2');
const overview = './expedition/?demo=1';
const everest = './everest/?demo=1';

await cp(source, assets, { recursive: true });
await write('couverture/style-trace.css', (await read('style.css')).replaceAll("url('/", "url('./"));

const app = localAssets(await read('app.js'))
  .replace("const page = location.pathname.replace(/\\/$/, '');",
    "const page = '/' + location.pathname.slice(new URL(document.baseURI).pathname.length).replace(/\\/$/, '');")
  .replace('const params = new URLSearchParams(location.search);',
    "const params = new URLSearchParams(location.search);\nif (['/expedition', '/everest', '/sommet/everest'].includes(page)) params.set('demo', '1');")
  .replace("back.href = '/expedition';", "back.href = '" + overview + "';");
await write('couverture/app.js', app);

const progress = 'refreshProgress(api, data => update(data.meters), () => update(null));';
let expedition = localAssets(await read('expedition.js'));
if (!expedition.includes(progress)) throw new Error('La page de garde de référence a changé.');
expedition = expedition
  .replace(progress, 'update(0);')
  .replaceAll('href="/expedition"', 'href="' + overview + '"')
  .replaceAll('href="/prof"', 'href="' + live + '/prof"')
  .replace('if (locked && !simulated) return \`<li class="stage-locked">${details}</li>\`;',
    'if (locked && !simulated) return \`<li class="stage-locked">${details}<a class="pages-everest-link" href="' + everest + '" aria-label="Tester le défi Everest"></a></li>\`;')
  .replace('          \u0024{everestBadge()}', '          <a href="' + everest + '">\u0024{everestBadge()}</a>')
  .replace("return simulated ? '/demo' : '/mont-blanc';", "return simulated ? '" + live + "/demo' : '" + live + "/mont-blanc';")
  .replace("const base = '/sommet/' + stage.id;", "const base = './sommet/' + stage.id + '/';")
  .replace("return stage.id === 'everest' ? '/everest' : base;", "return stage.id === 'everest' ? '" + everest + "' : base;")
  .replaceAll('/expedition?demo=1', overview)
  .replace("simulated ? '/expedition' : ", "simulated ? '" + live + "/expedition' : ")
  .replace(" : '/expedition';", " : '" + live + "/expedition';");
await write('couverture/expedition.js', expedition);
await write('couverture/expedition.css', (await read('expedition.css')) +
  '\n.pages-everest-link { position:absolute; inset:0; border-radius:inherit; }\n' +
  '.pages-everest-link:focus-visible { outline-offset:-4px; }\n');

await rename(join(output, 'index.html'), join(output, 'apercu-mont-blanc.html'));
const index = localAssets(await read('index.html'))
  .replace('<head>', '<head>\n  <base href="/Defi-Escalade/">')
  .replace(/(href|src)="\/(style-trace\.css|expedition\.css|app\.js)/g, '$1="./couverture/$2')
  .replace('href="/"', 'href="./"')
  .replace('href="/suivi"', 'href="' + live + '/suivi"');
await write('couverture/anciens-liens.js', [
  'const params = new URLSearchParams(location.search);',
  "if (params.has('demo') || params.has('suivi')) {",
  "  const legacy = new URL('./apercu-mont-blanc.html', document.baseURI);",
  '  legacy.search = location.search;',
  '  location.replace(legacy.href);',
  '}',
].join('\n'));
await write('index.html', index.replace('</head>', '<script src="./couverture/anciens-liens.js"></script>\n</head>'));
for (const path of ['expedition', 'everest', 'sommet/everest']) {
  await mkdir(join(output, path), { recursive: true });
  await write(path + '/index.html', index);
}
