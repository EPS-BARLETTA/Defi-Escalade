import { panoramas } from './panoramas.js?v=5';
import { routeMaps } from './cartes.js?v=1';
import { stages, expeditionGoal, stageProgress, activeStage } from './peaks.js?v=3';

export function expeditionCover(main, api, montBlancLogo) {
  document.body.classList.add('cover-page', 'expedition-cover');
  document.querySelector('.mast').hidden = true;
  document.querySelector('.footer').hidden = true;
  main.innerHTML = `
    <div class="expedition-sky" aria-hidden="true"><div class="expedition-glow"></div><div class="expedition-stars"></div></div>
    <div class="expedition-shell">
      <header class="expedition-header">
        <div class="expedition-identity"><img src="/logo-as-vauban.png" alt="" width="58" height="58"><span>AS ESCALADE <small>LYCÉE VAUBAN · LUXEMBOURG</small></span></div>
        <span class="expedition-edition">UNE EXPÉDITION COLLECTIVE</span>
      </header>
      <section class="expedition-stage" aria-labelledby="expedition-title">
        <div class="expedition-copy">
          <h1 id="expedition-title">Du Mont-Blanc <span>à l’Everest</span></h1>
          <div class="expedition-actions"><a class="expedition-primary" href="/expedition">Découvrir l’ascension <span aria-hidden="true">↗</span></a><span class="expedition-stage-label" id="cover-active"></span></div>
        </div>
        <div class="expedition-mountain" role="img" aria-label="Montagne stylisée avec une voie rose qui s'anime du pied jusqu'au sommet">
          <div class="expedition-orbit orbit-one"></div><div class="expedition-orbit orbit-two"></div>
          <svg class="expedition-art" viewBox="0 0 640 590" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs><linearGradient id="mountain-fill" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#7e9cae"/><stop offset=".42" stop-color="#31566d"/><stop offset="1" stop-color="#102c42"/></linearGradient><linearGradient id="mountain-side" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#d9e8ef"/><stop offset="1" stop-color="#6c8a9b"/></linearGradient><filter id="route-glow"><feGaussianBlur stdDeviation="7"/></filter></defs>
            <circle cx="320" cy="275" r="220" fill="none" stroke="#ffffff" stroke-opacity=".09"/>
            <circle cx="320" cy="275" r="174" fill="none" stroke="#ffffff" stroke-opacity=".07"/>
            <path d="M56 505 143 376 193 420 317 98 390 244 435 188 591 505Z" fill="url(#mountain-fill)"/>
            <path d="M193 420 317 98 390 244 349 215 322 282 287 225Z" fill="url(#mountain-side)" opacity=".92"/>
            <path d="M317 98 271 219 301 203 321 237 343 197 360 207Z" fill="#f3f8fa"/>
            <path d="M317 98 390 244 349 215 343 197Z" fill="#b9d1de"/>
            <path d="M143 376 56 505 193 420 242 505H591L435 188 390 244 360 355 317 295 274 397Z" fill="#12364d" opacity=".54"/>
            <path class="expedition-route-halo" pathLength="100" d="M262 504 C220 465 310 458 296 415 S235 379 284 340 S368 315 328 277 S276 244 318 208 S298 172 317 113" fill="none" stroke="#ff4c9c" stroke-width="16" stroke-linecap="round" filter="url(#route-glow)"/>
            <path class="expedition-route-line" d="M262 504 C220 465 310 458 296 415 S235 379 284 340 S368 315 328 277 S276 244 318 208 S298 172 317 113" fill="none" stroke="#ff4c9c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="100"/>
            <circle class="expedition-summit-flare" cx="317" cy="111" r="12" fill="#ff77b7"/>
            <g class="expedition-summit-name" text-anchor="middle">
              <text x="317" y="46" class="expedition-summit-club">AS ESCALADE</text>
              <text x="317" y="71" class="expedition-summit-school">Lycée Vauban</text>
            </g>
            <path d="M58 505H586" stroke="#b7cbd4" stroke-opacity=".3"/>
          </svg>
          <div class="expedition-mountain-label"><span>PREMIÈRE DESTINATION</span><strong>MONT-BLANC</strong><small>EUROPE · 4 807 M</small></div>
        </div>
      </section>
      <section class="expedition-destinations" aria-label="Les deux sommets de l’expédition">
        <div class="expedition-destinations-heading"><span>NOTRE ITINÉRAIRE</span><span>${whole(expeditionGoal)} M À GRAVIR</span></div>
        <ol class="expedition-peaks" id="cover-peaks"></ol>
      </section>
      <footer class="expedition-footer">
        <div class="expedition-footer-logos">
          ${montBlancLogo()}
          ${everestBadge()}
        </div>
        <a href="/prof">Espace professeur</a>
      </footer>
    </div>`;
  function update(meters) {
    const current = activeStage(meters ?? 0);
    main.querySelector('#cover-active').textContent = current ? current.name : 'Défi réussi';
    main.querySelector('#cover-peaks').innerHTML = meters === null
      ? stages.map(stage => staticPeak(stage)).join('')
      : stages.map(stage => stageCard(stage, meters, false, true)).join('');
  }
  update(null);
  refreshProgress(api, data => update(data.meters), () => update(null));
}


const format = new Intl.NumberFormat('fr-FR');
const whole = value => format.format(value);
const asset = stage => '/materiel/' + stage.image;
const ordinal = stage => String(stage.index + 1).padStart(2, '0');

function refreshProgress(api, onData, onError) {
  async function refresh() {
    try {
      onData(await api('progress'));
    } catch (error) {
      onError(error);
    }
  }
  refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, 12000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
}

function stageUrl(stage, simulated, meters) {
  if (!stage.index) return simulated ? '/demo' : '/mont-blanc';
  const base = '/sommet/' + stage.id;
  if (simulated) return base + '?demo=1&metres=' + meters;
  return stage.id === 'everest' ? '/everest' : base;
}

export function expeditionDemoLinks(current = '') {
  return `<nav class="demo-summits" aria-label="Choisir le sommet à tester"><div class="wrap demo-summits-inner">
    <strong>Tester un sommet</strong>
    ${stages.map(stage => `<a href="${stageUrl(stage, true, stage.start)}"${stage.id === current ? ' aria-current="page"' : ''}>${stage.name}</a>`).join('')}
    <a class="demo-summits-overview" href="/expedition?demo=1"${current ? '' : ' aria-current="page"'}>Vue d’ensemble</a>
  </div></nav>`;
}

export function everestBadge() {
  return `<span class="everest-badge">
    <span class="everest-badge-mark" aria-hidden="true">
      <span class="everest-badge-guide"></span>
      <span class="everest-badge-climb"></span>
    </span>
    <span class="everest-badge-name"><span>Défi</span><strong>Everest</strong></span>
  </span>`;
}

export function everestCover(main, params) {
  const simulated = params.get('demo') === '1';
  const everest = stages.find(stage => stage.id === 'everest');
  const ascent = simulated ? stageUrl(everest, true, everest.start) : '/sommet/everest';
  document.body.classList.add('cover-page');
  document.querySelector('.mast').hidden = true;
  document.querySelector('.footer').hidden = true;
  main.innerHTML = `
    <a class="cover-link everest-cover-link" href="${ascent}" aria-label="Entrer dans le défi Everest">
      <span class="everest-cover-signature">AS Escalade <small>Lycée Vauban</small></span>
      ${everestBadge()}
      <span class="cover-cta">Entrer dans le défi</span>
    </a>`;
}

function peakInfo(stage) {
  return `<img class="expedition-peak-art" src="${asset(stage)}" alt="" loading="lazy">
    <span class="expedition-peak-index">${ordinal(stage)} · ${stage.continent}</span>
    <strong>${stage.name}</strong><small>${whole(stage.goal)} m</small>`;
}

function staticPeak(stage) {
  return `<li>${peakInfo(stage)}</li>`;
}

function stageCard(stage, meters, simulated, compact = false) {
  const completed = meters >= stage.end;
  const locked = meters < stage.start;
  const value = stageProgress(stage, meters);
  const status = completed ? 'Sommet atteint' : locked ? 'À débloquer' : 'En cours';
  const live = compact && !simulated && !completed && !locked && meters > stage.start;
  const percent = live ? Math.max(1, Math.floor(value / stage.goal * 100)) : 0;
  const gauge = live ? `<span class="stage-gauge" role="progressbar" aria-label="Progression vers ${stage.name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}">
      <span class="stage-gauge-track"><span class="stage-gauge-fill" style="width:${percent}%"></span></span>
      <span class="stage-gauge-text"><strong>${percent} %</strong> · ${whole(value)} m</span>
    </span>` : '';
  const details = `${peakInfo(stage)}<span class="stage-status">${live ? '<span class="stage-live-dot" aria-hidden="true"></span>Ascension en cours' : status}</span>${gauge}
    ${compact ? '' : `<progress value="${value}" max="${stage.goal}" aria-label="Progression vers ${stage.name}"></progress>
    <small>${whole(value)} / ${whole(stage.goal)} m</small>`}`;
  if (locked && !simulated) return `<li class="stage-locked">${details}</li>`;
  if (locked) return `<li class="stage-preview"><a class="expedition-peak-link" href="${stageUrl(stage, true, stage.start)}">${details}<span class="stage-status">Tester le sommet</span></a></li>`;
  return `<li class="${completed ? 'stage-completed' : 'stage-active'}${live ? ' stage-live' : ''}"><a class="expedition-peak-link" href="${stageUrl(stage, simulated, meters)}">${details}</a></li>`;
}

const everestHistory = {
  at: 500,
  label: 'Histoire de l’Everest',
  title: 'Les grandes premières de l’Everest',
  body: 'En 1953, Tenzing Norgay et Edmund Hillary réalisent la première ascension confirmée. En 1975, Junko Tabei est la première femme au sommet. En 1978, Reinhold Messner et Peter Habeler réalisent la première ascension sans oxygène supplémentaire.',
  poster: '/cartes/everest-premieres-ascensions.webp',
};

function stageBonuses(stage) {
  const bonuses = routeMaps[stage?.id]?.bonuses ?? [];
  if (stage?.id !== 'everest') return bonuses;
  const [khumbu, combeOuest, colSud] = bonuses;
  return [{
    ...khumbu,
    title: 'La cascade de glace du Khumbu',
    body: 'La glace se fracture en avançant et forme des crevasses et des séracs. L’expédition de Tenzing Norgay et Edmund Hillary passe par le Khumbu en 1953. Les Icefall Doctors tracent et entretiennent le passage, et déplacent les échelles et les cordes fixes quand la glace bouge.',
    poster: '/cartes/everest-cascade-khumbu.webp',
  }, {
    ...combeOuest,
    title: 'Pourquoi monter puis redescendre ?',
    body: 'Dans la Combe Ouest, un aller-retour possible consiste à monter du camp I au camp II, puis à redescendre au camp I. Dormir plus bas après être monté donne au corps le temps de s’adapter à l’altitude.',
    poster: '/cartes/everest-combe-ouest.webp',
  }, {
    ...colSud,
    title: 'Le dernier départ',
    body: 'Au col Sud, le camp IV se trouve à près de 8 000 m d’altitude. Les équipes guettent une fenêtre météo, puis partent dans la nuit à la lumière des frontales. Après le sommet, elles redescendent vers le camp.',
    poster: '/cartes/everest-col-sud.webp',
  }, everestHistory, {
    at: 6000,
    label: 'Équipement',
    title: 'Équipé pour l’Everest',
    body: 'La combinaison en duvet, les moufles et les chaussures isolées protègent du froid. Les crampons et le piolet aident à progresser sur la glace. La frontale éclaire le chemin, et beaucoup d’alpinistes utilisent de l’oxygène supplémentaire.',
    poster: '/cartes/everest-equipement.webp',
    offset: [-1, 0],
  }];
}

function bonusThreshold(stage, index, bonus) {
  if (bonus.at !== undefined) return bonus.at;
  const view = panoramas[stage.id];
  const mapRatio = routeMaps[stage.id].bonuses[index].ratio;
  const ratio = stage.id === 'everest'
    ? panoramaProgress(100 * mapRatio, view.progress) / 100
    : view.bonuses[index].ratio ?? mapRatio;
  return Math.ceil(stage.goal * ratio);
}

function panoramaProgress(mapPercent, projection) {
  const step = Math.floor(mapPercent);
  return projection[step] + (mapPercent - step) * ((projection[step + 1] ?? 100) - projection[step]);
}

export function mapProgress(panoramaPercent, projection) {
  if (panoramaPercent <= 0 || panoramaPercent >= 100) return panoramaPercent;
  const upper = projection.findIndex(value => value >= panoramaPercent);
  return upper - 1 + (panoramaPercent - projection[upper - 1]) / (projection[upper] - projection[upper - 1]);
}

function demoControls(meters, current) {
  const stage = stages.find(item => item.id === current);
  const landmarks = new Map(stageBonuses(stage).map((bonus, index) =>
    [stage.start + bonusThreshold(stage, index, bonus), bonus.label]));
  const values = stage
    ? [stage.start, ...Array.from({ length: Math.floor((stage.goal - 1) / 500) }, (_, index) => stage.start + (index + 1) * 500), ...landmarks.keys(), stage.end]
    : [0, ...stages.flatMap(item => [item.start + Math.floor(item.goal / 2), item.end])];
  if (!values.includes(meters)) values.push(meters);
  const options = [...new Set(values)].sort((a, b) => a - b).map(value => {
    const completed = stages.find(item => item.end === value);
    const label = stage
      ? landmarks.get(value) ?? (value === stage.start ? 'Départ' : value === stage.end ? 'Sommet atteint' : '')
      : completed ? completed.name + ' atteint' : value > 0 ? (activeStage(value)?.name ?? '') : 'Départ';
    return `<option value="${value}" ${value === meters ? 'selected' : ''}>${label ? label + ' · ' : ''}${whole(value - (stage?.start ?? 0))} m</option>`;
  }).join('');
  return `<section class="demo-bar" aria-label="Réglage de la démonstration"><div class="wrap demo-inner">
    <div><strong>Mode démo</strong><p>La progression est simulée.</p></div>
    <label>${stage ? 'Palier simulé' : 'Mètres simulés'} <select id="expedition-demo-value">${options}</select></label>
    <button class="btn secondary" id="expedition-next-step" type="button">${stage ? 'Palier suivant' : 'Étape suivante'}</button>
    </div></section>${expeditionDemoLinks(current)}`;
}

function simulation(params) {
  const value = Number(params.get('metres') ?? 0);
  return Number.isSafeInteger(value) ? Math.min(expeditionGoal, Math.max(0, value)) : 0;
}

function bindSimulation(main, update) {
  const select = main.querySelector('#expedition-demo-value');
  const next = main.querySelector('#expedition-next-step');
  function choose() {
    next.disabled = select.selectedIndex === select.options.length - 1;
    update(Number(select.value));
  }
  select.addEventListener('change', choose);
  next.addEventListener('click', () => {
    if (select.selectedIndex < select.options.length - 1) select.selectedIndex += 1;
    choose();
  });
  choose();
}

export function expeditionOverview(main, api, params) {
  const simulated = params.get('demo') === '1';
  const initial = simulation(params);
  document.body.classList.add('expedition-interior');
  main.innerHTML = `${simulated ? demoControls(initial, '') : ''}
    <section class="wrap expedition-overview">
      <div class="expedition-page-heading">
        <h1>Du Mont-Blanc à l’Everest</h1>
        ${simulated ? '<a class="btn secondary" href="/expedition">Suivi réel</a>' : ''}
      </div>
      <p class="expedition-summary" id="expedition-summary"></p>
      <ol class="expedition-peaks expedition-overview-peaks" id="expedition-stages"></ol>
      <p class="notice" role="status" id="expedition-feedback"></p>
    </section>`;
  const summary = main.querySelector('#expedition-summary');
  const cards = main.querySelector('#expedition-stages');
  const feedback = main.querySelector('#expedition-feedback');
  cards.innerHTML = stages.map(staticPeak).join('');
  function update(meters) {
    const current = activeStage(meters);
    summary.textContent = current
      ? 'Objectif de la cordée · ' + current.name + ' · ' + whole(meters) + ' m cumulés'
      : 'Les deux sommets sont atteints · ' + whole(meters) + ' m cumulés';
    cards.innerHTML = stages.map(stage => stageCard(stage, meters, simulated)).join('');
    feedback.textContent = '';
  }
  if (simulated) bindSimulation(main, update);
  else refreshProgress(api, data => update(data.meters), error => { feedback.textContent = error.message; });
}

// These map paths are polylines. Draw a single prefix instead of revealing a
// repeating SVG dash pattern, which can wrap on recalculation on Safari.
export function routePrefix(line) {
  const points = line.slice(1).trim().split(/\s+/).map(pair => pair.split(',').map(Number));
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }

  return percentage => {
    if (percentage <= 0) return '';
    if (percentage >= 100) return line;
    const distance = lengths[lengths.length - 1] * percentage / 100;
    if (distance <= 0) return '';
    const end = lengths.findIndex(length => length >= distance);
    const from = points[end - 1];
    const to = points[end];
    const fraction = (distance - lengths[end - 1]) / (lengths[end] - lengths[end - 1]);
    const tip = from.map((value, axis) => value + (to[axis] - value) * fraction);
    return 'M' + [...points.slice(0, end), tip].join(' ');
  };
}

function everestPanorama(stage, panorama) {
  const khumbu = routeMaps.everest.bonuses[0];
  const joinAt = 100 * bonusThreshold(stage, 0, khumbu) / stage.goal;
  const originalPrefix = routePrefix(panorama.line);
  const join = originalPrefix(joinAt).split(' ');
  // Widen the illustrated approach and retain the original timing above the cascade.
  const start = [106, 433];
  const approach = 'M' + [start, [136, 436], [167, 432], [194, 420], [220, 423],
    [247, 410], [270, 405], [291, 395], join.at(-1)].join(' ');
  const approachPrefix = routePrefix(approach);
  const prefix = percent => {
    if (percent <= joinAt) return approachPrefix(100 * percent / joinAt);
    const rest = originalPrefix(percent).split(' ').slice(join.length - 1);
    return [approach, ...rest].join(' ');
  };
  const [cascade, ...remaining] = panorama.bonuses;
  return {
    ...panorama,
    start,
    line: prefix(100),
    prefix,
    bonuses: [{ ...cascade, offset: [1, -1] }, ...remaining],
  };
}

export function summitFlag(id = '') {
  return `<g${id ? ` id="${id}"` : ''} class="summit-flag" hidden>
    <path class="summit-pole" d="M505 61V15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <path class="summit-pennant" d="M507 17 C528 11 549 23 571 17 L568 32 L572 45 C549 51 528 39 507 45Z" fill="#ab1251" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>
    <text x="537" y="34" class="summit-flag-name" fill="#fff" font-size="9" font-weight="800" letter-spacing=".2" text-anchor="middle">AS VAUBAN</text>
  </g>`;
}

function expeditionMap(stage, map, panorama) {
  const view = panorama ?? map;
  const mode = panorama ? 'panorama' : 'carte';
  const image = view.photo ? 'puncak-jaya-photo.webp' : stage.id + (panorama ? '-panorama.webp?v=3' : '.webp');
  const alt = view.photo ? 'Arête rocheuse du Puncak Jaya au-dessus des nuages' : (panorama ? 'Vue oblique du relief' : 'Vue cartographique orientée au nord') + ' · ' + stage.name;
  const mask = view.gap ? `mask="url(#expedition-mask-${mode})"` : '';
  const position = ([x, y]) => `left:${x / 7.2}%;top:${y / 4.8}%`;
  return `<div class="expedition-ascent-art" data-map-view="${mode}" ${panorama ? '' : 'hidden'}>
    <img src="/cartes/${image}" ${panorama ? '' : 'loading="lazy"'} alt="${alt}">
    <svg viewBox="0 0 720 480" aria-hidden="true">
      ${view.gap ? `<defs><mask id="expedition-mask-${mode}">
        <path class="expedition-mask-line" d="${view.solid}"></path>
        <path class="expedition-mask-line expedition-gap" d="${view.gap}"></path>
      </mask></defs>` : ''}
      <path class="expedition-ascent-line expedition-ascent-outline" d="${view.line}" ${mask}></path>
      <path class="expedition-ascent-line" d="${view.line}" ${mask}></path>
      <path class="expedition-ascent-line expedition-ascent-climbed" ${mask}></path>
      <circle class="pin" cx="${view.start[0]}" cy="${view.start[1]}" r="6" fill="#c8f68a" stroke="#0c2233" stroke-width="3"></circle>
      <g transform="translate(${view.summit[0] - 505} ${view.summit[1] - 61})">
        ${summitFlag()}
      </g>
    </svg>
    ${panorama ? '' : '<span class="expedition-north" aria-hidden="true">↑ N</span>'}
    <span class="map-start-label" style="${position(view.start)}">Départ Vauban</span>
    ${stage.id === 'everest' ? `<button type="button" class="expedition-landmark expedition-arrival" id="everest-arrival"
      aria-disabled="true" aria-controls="everest-summit-dialog" aria-haspopup="dialog" style="${position(view.summit)}">
      <span class="expedition-landmark-dot" aria-hidden="true">+</span>
      <span class="expedition-landmark-name" data-align="-1">Arrivée · ${whole(stage.goal)} m</span>
    </button>` : `<span class="expedition-route-label" style="${position(view.summit)}" data-end="summit">${map.summitName}${stage.id === 'puncak-jaya' ? '' : ' · ' + whole(stage.goal) + ' m'}</span>`}
    ${stageBonuses(stage).map((item, index) => {
      const percent = 100 * item.at / stage.goal;
      const marker = item.at === undefined ? view.bonuses[index] : {
        point: (view.prefix ?? routePrefix(view.line))(panorama ? percent : mapProgress(percent, panoramas[stage.id].progress))
          .split(' ').at(-1).split(',').map(Number),
        offset: item.offset ?? [0, 1],
      };
      return `<button type="button" class="expedition-landmark${item.poster ? ' expedition-poster-landmark' : ''}" data-landmark="${index}" ${item.at === 500 ? 'data-history' : ''} aria-disabled="true" style="${position(marker.point)}">
        <span class="expedition-landmark-dot" aria-hidden="true">+</span>
        <span class="expedition-landmark-name" data-align="${Math.sign(marker.offset[0])}" data-above="${marker.offset[1] < 0}">${item.label}</span>
      </button>`;
    }).join('')}
  </div>`;
}

const everestSummit = {
  galleryLabel: 'Diaporama du sommet de l’Everest',
  slides: [
    {
      src: '/cartes/everest-sommet-lever.webp',
      title: 'Lever du soleil depuis le sommet',
      alt: 'Les crêtes de l’Himalaya s’étendent sous le sommet de l’Everest au lever du soleil.',
      author: 'Carlos Pauner',
      source: 'https://commons.wikimedia.org/wiki/File:Amanecer_desde_la_cima_del_Everest_por_Carlos_Pauner.JPG',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
    {
      src: '/cartes/everest-sommet-kami.webp',
      title: 'Kami Rita Sherpa au sommet',
      alt: 'Kami Rita Sherpa au sommet de l’Everest.',
      author: 'Victor L. Vescovo',
      source: 'https://commons.wikimedia.org/wiki/File:Kami_Rita_Sherpa_Mt_Everest_Summit_May_2010.jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    {
      src: '/cartes/everest-sommet-jyoti.webp',
      title: 'Jyoti Ratre au sommet',
      alt: 'Portrait de Jyoti Ratre au sommet de l’Everest.',
      author: 'Jyoti Ratre',
      source: 'https://commons.wikimedia.org/wiki/File:At_the_top_of_the_Mount_Everest.jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
  ],
};

function everestFinish() {
  const photo = everestSummit.slides[0];
  return `<div id="expedition-finish" class="expedition-finish" hidden>
    <p>Mont-Blanc et Everest gravis ensemble.</p>
    <figure class="summit-gallery-figure">
      <img src="${photo.src}" alt="${photo.alt}" loading="lazy" width="1280" height="960">
      <figcaption>
        <strong class="summit-gallery-title">${photo.title}</strong>
        <div class="summit-gallery-credit"><a href="${photo.source}">${photo.author}</a> · <a href="${photo.licenseUrl}">${photo.license}</a> · Format web redimensionné</div>
      </figcaption>
    </figure>
    <button class="btn secondary" type="button" id="everest-summit-open">Voir les photos du sommet</button>
  </div>`;
}

export function expeditionPeak(main, api, stage, params, createSummitGallery) {
  const simulated = params.get('demo') === '1';
  const initial = Math.min(stage.end, Math.max(stage.start, simulation(params)));
  const map = routeMaps[stage.id];
  const bonuses = stageBonuses(stage);
  const originalPanorama = panoramas[stage.id];
  const panorama = stage.id === 'everest' ? everestPanorama(stage, originalPanorama) : originalPanorama;
  const showMapToggle = !['puncak-jaya', 'everest'].includes(stage.id);
  const previous = stages[stage.index - 1];
  const next = stages[stage.index + 1];
  const overview = simulated ? '/expedition?demo=1&metres=' + initial : '/expedition';
  document.body.classList.add('expedition-interior');
  main.innerHTML = `${simulated ? demoControls(initial, stage.id) : ''}
    <section class="hero"><div class="hero-inner">
      <div class="expedition-peak-copy">
        <a class="expedition-back" id="expedition-return" href="${overview}">Retour au parcours</a>
        <p class="overline">${stage.continent} · ${stage.place}</p>
        ${stage.id === 'everest' ? `<h1 class="map-title">${everestBadge()}</h1>` : `<h1>${stage.name}</h1>`}
        <div class="readout"><strong id="expedition-meters">–</strong><span> / ${whole(stage.goal)} m</span></div>
        <div class="track" role="progressbar" aria-label="Progression vers ${stage.name}" aria-valuemin="0" aria-valuemax="${stage.goal}"><div></div></div>
        <p class="meta" id="expedition-peak-status" role="status"></p>
        <a class="btn secondary expedition-next" id="expedition-next" hidden></a>
        ${stage.id === 'everest' ? everestFinish() : ''}
      </div>
      <figure class="expedition-ascent" data-peak="${stage.id}">
        ${expeditionMap(stage, map, panorama)}
        ${showMapToggle ? expeditionMap(stage, map) : ''}
        <figcaption>
          <div class="expedition-map-toolbar">
            <strong>${map.title}</strong>
            ${showMapToggle ? `<div class="expedition-map-views" role="group" aria-label="Vue du sommet">
              <button type="button" data-map-mode="panorama" aria-pressed="true">Panorama</button>
              <button type="button" data-map-mode="carte" aria-pressed="false">Carte</button>
            </div>` : ''}
          </div>
          ${panoramas[stage.id].photo ? '<span>Ascension illustrée sur une photographie du sommet.</span>' : map.gap ? '<span>Pointillés : dernier tronçon schématisé.</span>' : ''}
          <a class="expedition-osm-credit" href="${map.osm}">© OpenStreetMap (ODbL)</a>
          <details class="expedition-map-credits">
            <summary>Sources et crédits</summary>
            <small><a href="${map.source}">Source du parcours</a> · <a href="/cartes/${stage.id}.geojson">Données du tracé</a><br>
            ${panoramas[stage.id].photo
              ? '<a href="https://commons.wikimedia.org/wiki/File:Puncakjaya.jpg">Photo d’Alfindra Primaldhi</a> · recadrée et contrastée · <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>.'
              : `Relief produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.<br>
            <a href="https://s2maps.eu">Sentinel-2 cloudless</a> by <a href="https://eox.at/">EOX IT Services GmbH</a> (contains modified Copernicus Sentinel data 2024) · <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>. Imagerie reprojetée pour le défi.`}</small>
          </details>
        </figcaption>
      </figure>
    </div></section>
    <dialog class="expedition-bonus" aria-labelledby="expedition-bonus-title">
      <h2 id="expedition-bonus-title"></h2>
      <p></p>
      ${bonuses.some(item => item.poster) ? `<figure class="bonus-photo bonus-poster" hidden>
        <img alt="">
        <button type="button" class="btn secondary bonus-poster-link">Voir l’affiche en grand</button>
      </figure>` : ''}
      <form method="dialog"><button class="btn secondary" autofocus>Retour à la carte</button></form>
    </dialog>
    ${bonuses.some(item => item.poster) ? `<dialog id="bonus-poster-dialog" aria-labelledby="bonus-poster-title">
      <header class="bonus-poster-toolbar">
        <h2 id="bonus-poster-title"></h2>
        <form method="dialog"><button class="btn secondary" autofocus>Retour au bonus</button></form>
      </header>
      <img class="bonus-poster-large" alt="">
    </dialog>` : ''}
    ${stage.id === 'everest' ? `<dialog id="everest-summit-dialog" aria-labelledby="everest-summit-title">
      <header class="bonus-poster-toolbar">
        <h2 id="everest-summit-title">Au sommet de l’Everest</h2>
        <form method="dialog"><button class="btn secondary" autofocus>Retour au parcours</button></form>
      </header>
      <div class="everest-summit-photos"></div>
      <p class="everest-summit-format">Photos redimensionnées pour le web.</p>
    </dialog>` : ''}`;
  const count = main.querySelector('#expedition-meters');
  const status = main.querySelector('#expedition-peak-status');
  const track = main.querySelector('[role="progressbar"]');
  const climbed = main.querySelector('[data-map-view="carte"] .expedition-ascent-climbed');
  const panoramaClimbed = main.querySelector('[data-map-view="panorama"] .expedition-ascent-climbed');
  const flags = main.querySelectorAll('.summit-flag');
  const projected = panoramas[stage.id].progress;
  const flatPrefix = climbed ? routePrefix(map.line) : null;
  const panoramaPrefix = panorama.prefix ?? routePrefix(panorama.line);
  const viewButtons = [...main.querySelectorAll('[data-map-mode]')];
  const views = [...main.querySelectorAll('[data-map-view]')];
  viewButtons.forEach(button => button.addEventListener('click', () => {
    const mode = button.dataset.mapMode;
    views.forEach(view => { view.hidden = view.dataset.mapView !== mode; });
    viewButtons.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
  }));
  const nextLink = main.querySelector('#expedition-next');
  const back = main.querySelector('#expedition-return');
  const finish = main.querySelector('#expedition-finish');
  const summitDialog = main.querySelector('#everest-summit-dialog');
  const arrival = main.querySelector('#everest-arrival');
  if (summitDialog) {
    function openSummit() {
      if (finish.hidden) return;
      summitDialog.querySelector('.everest-summit-photos').replaceChildren(createSummitGallery(everestSummit));
      summitDialog.showModal();
      summitDialog.scrollTop = 0;
    }
    main.querySelector('#everest-summit-open').addEventListener('click', openSummit);
    arrival.addEventListener('click', openSummit);
  }
  const dialog = main.querySelector('.expedition-bonus');
  const markers = [...main.querySelectorAll('[data-landmark]')];
  const posterPreview = dialog.querySelector('.bonus-poster');
  const posterDialog = main.querySelector('#bonus-poster-dialog');
  if (posterPreview) {
    posterPreview.querySelector('button').addEventListener('click', () => {
      posterDialog.querySelector('h2').textContent = dialog.querySelector('h2').textContent;
      const poster = posterDialog.querySelector('img');
      poster.src = posterPreview.querySelector('img').src;
      poster.alt = dialog.querySelector('p').textContent;
      posterDialog.showModal();
      posterDialog.scrollTop = 0;
    });
  }
  markers.forEach(button => {
    const index = Number(button.dataset.landmark);
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      const item = bonuses[index];
      dialog.querySelector('h2').textContent = item.title ?? item.label;
      const story = dialog.querySelector('p');
      story.textContent = item.body;
      story.classList.toggle('visually-hidden', Boolean(item.poster));
      if (posterPreview) {
        posterPreview.hidden = !item.poster;
        if (item.poster) posterPreview.querySelector('img').src = item.poster;
      }
      dialog.showModal();
    });
  });
  function update(meters) {
    const done = stageProgress(stage, meters);
    const percentage = 100 * done / stage.goal;
    const complete = done === stage.goal;
    flags.forEach(flag => flag.toggleAttribute('hidden', !complete));
    count.textContent = whole(done);
    track.setAttribute('aria-valuenow', done);
    track.firstElementChild.style.width = percentage + '%';
    const evenPanorama = stage.id === 'everest';
    if (climbed) climbed.setAttribute('d', flatPrefix(evenPanorama ? mapProgress(percentage, projected) : percentage));
    const screenProgress = projected && !evenPanorama ? panoramaProgress(percentage, projected) : percentage;
    panoramaClimbed.setAttribute('d', panoramaPrefix(screenProgress));
    markers.forEach(button => {
      const index = Number(button.dataset.landmark);
      const item = bonuses[index];
      const threshold = bonusThreshold(stage, index, item);
      const unlocked = done >= threshold;
      button.setAttribute('aria-disabled', String(!unlocked));
      button.setAttribute('aria-label', unlocked ? 'Bonus · ' + item.label : item.label + ' · bonus à ' + whole(threshold) + ' m');
    });
    status.textContent = complete ? 'Sommet atteint !'
      : meters < stage.start ? 'Se débloque après ' + previous.name
      : whole(stage.goal - done) + ' m jusqu’au sommet';
    nextLink.hidden = !complete || !next;
    if (finish) {
      finish.hidden = !complete;
      arrival.setAttribute('aria-disabled', String(!complete));
      arrival.setAttribute('aria-label', complete ? 'Arrivée · Voir les photos du sommet' : 'Arrivée · ' + whole(stage.goal) + ' m');
      if (!complete && summitDialog.open) summitDialog.close();
    }
    if (complete && next) {
      nextLink.href = stageUrl(next, simulated, meters);
      nextLink.textContent = 'Continuer vers ' + next.name;
    }
    if (simulated) back.href = '/expedition?demo=1&metres=' + meters;
  }
  if (simulated) bindSimulation(main, update);
  else refreshProgress(api, data => update(data.meters), error => { status.textContent = error.message; });
}
