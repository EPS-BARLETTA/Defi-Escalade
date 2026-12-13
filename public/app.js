import { bonus } from './bonus.js?v=27';
import { expeditionCover, expeditionOverview, expeditionPeak, expeditionDemoLinks, summitFlag, everestCover, everestBadge } from './expedition.js?v=34';
import { stages } from './peaks.js?v=3';

const goal = 4807;
const nidDAigle = 2372;
const main = document.querySelector('#main');
const format = new Intl.NumberFormat('fr-FR');
const whole = (value) => format.format(value);
const routesText = (count) => whole(count) + (count === 1 ? ' voie' : ' voies');
// Côté de l'étiquette sur la photo du Mont-Blanc (étapes sans étiquette : nom lisible sur la photo).
const waypointLabels = { 2372: 'below-left', 3167: 'right', 3835: 'above-left', 4362: 'below-left' };
const waypoint = [
  [nidDAigle, 'Nid d’Aigle'],
  [3167, 'Refuge de Tête Rousse'],
  [3835, 'Refuge du Goûter'],
  [4304, 'Dôme du Goûter'],
  [4362, 'Abri Vallot'],
  [4807, 'Sommet du défi'],
];

async function api(path, { body, key } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (key) headers['X-Teacher-Key-Encoded'] = encodeURIComponent(key);
  let response;
  try {
    response = await fetch('/api/' + path, {
      method: body ? 'POST' : 'GET',
      headers,
      body: body && JSON.stringify(body),
      cache: 'no-store',
    });
  } catch {
    throw new Error('Connexion indisponible. Réessaie dans un instant.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Service indisponible. Réessaie dans un instant.');
    error.status = response.status;
    throw error;
  }
  return data;
}

function notice(node, message, isError = false) {
  node.textContent = message;
  node.dataset.error = isError;
}

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function createSummitGallery(item) {
  const gallery = node('section', '', 'summit-gallery');
  gallery.setAttribute('aria-label', item.galleryLabel ?? 'Diaporama du Mont Blanc');
  const photo = document.createElement('img');
  const figure = node('figure', '', 'summit-gallery-figure');
  const caption = document.createElement('figcaption');
  const title = node('strong', '', 'summit-gallery-title');
  title.setAttribute('role', 'status');
  const credit = node('div', '', 'summit-gallery-credit');
  const author = document.createElement('a');
  const license = document.createElement('a');
  for (const link of [author, license]) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  credit.append(author, ' · ', license);
  caption.append(title, credit);
  figure.append(photo, caption);

  const nav = node('div', '', 'summit-gallery-nav');
  const previous = node('button', 'Précédente', 'btn secondary');
  const next = node('button', 'Suivante', 'btn secondary');
  previous.type = 'button';
  next.type = 'button';
  const position = node('span', '', 'summit-gallery-position');
  position.setAttribute('aria-hidden', 'true');
  nav.append(previous, position, next);

  let index = 0;
  function show(step) {
    index = (index + step + item.slides.length) % item.slides.length;
    const slide = item.slides[index];
    photo.alt = slide.alt;
    photo.src = slide.src;
    title.textContent = slide.title;
    position.textContent = (index + 1) + ' / ' + item.slides.length;
    author.href = slide.source;
    author.textContent = slide.author;
    license.href = slide.licenseUrl;
    license.textContent = slide.license;
  }
  previous.onclick = () => show(-1);
  next.onclick = () => show(1);
  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(event.key === 'ArrowLeft' ? -1 : 1);
  });
  gallery.append(figure, nav);
  show(0);
  return gallery;
}

function challengeLogo({ cover = false, counter = false } = {}) {
  const alt = cover ? 'Défi Mont Blanc · AS Escalade Lycée Vauban' : 'Défi Mont Blanc';
  const bursts = cover ? [[206, 22], [146, -7], [263, -15]].map(([x, y]) => `
    <g transform="translate(${x} ${y})">
      <g class="logo-sparks">
        <path d="M0 -22v-17 M15 -16l13 -14 M22 0h19 M15 16l13 13 M0 22v18 M-15 16l-13 13 M-22 0h-19 M-15 -16l-13 -14"/>
        <path d="M9 -21l5 -12 M21 -9l13 -5 M21 9l13 5 M9 21l5 12 M-9 21l-5 12 M-21 9l-13 5 M-21 -9l-13 -5 M-9 -21l-5 -12"/>
      </g>
    </g>`).join('') : '';
  return `<span class="challenge-logo${cover ? ' challenge-logo--cover' : ''}${counter ? ' counter-logo' : ''}">
    <span class="challenge-logo-art">
      <img src="/logo-defi-mont-blanc.png" width="2172" height="724" alt="${alt}">
      <svg viewBox="0 0 680 226.667" aria-hidden="true" focusable="false">
        <path class="logo-ascent" pathLength="100" d="M147 158 L190 145 Q202 142 193 139 L136 121 Q127 118 135 113 L162 102 Q167 100 170 94 L205 28"/>
        ${bursts}
      </svg>
      ${cover ? '<span class="logo-summit-message" aria-hidden="true"><span>AS ESCALADE</span><span>Lycée Vauban</span></span>' : ''}
    </span>
  </span>`;
}

function coverPage() {
  document.body.classList.add('cover-page');
  document.querySelector('.mast').hidden = true;
  document.querySelector('.footer').hidden = true;
  main.innerHTML = `
    <a class="cover-link" href="/suivi">
      ${challengeLogo({ cover: true })}
      <span class="cover-cta">Entrer dans le défi</span>
    </a>`;
}

function publicPage(demo = false) {
  const mapBonuses = demo ? bonus : bonus.filter(item => item.published === true);
  const approachPath = 'M 626 687 C 596 685 567 666 537 669 S 476 677 447 657 S 417 628 389 634 S 340 652 308 630 S 259 604 235 612 Q 215 616 204 597 Q 199.7 586.5 197.6 583';
  const gouterPath = 'M197.6 583.0 L196.4 581.1 L192.7 579.0 L184.8 576.9 L125.4 568.7 L107.2 565.0 L99.5 562.5 L93.6 559.1 L90.8 555.7 L90.1 552.8 L93.1 546.8 L105.2 537.0 L115.7 524.7 L126.5 507.7 L146.3 472.6 L157.2 456.4 L163.2 451.5 L176.7 447.7 L184.1 444.4 L188.8 440.6 L191.7 435.6 L192.0 427.9 L188.4 410.1 L188.7 402.5 L193.3 394.0 L197.4 390.2 L206.0 384.8 L209.6 380.4 L212.6 371.0 L213.3 358.8 L211.3 340.7 L207.1 321.9 L201.2 302.4 L188.9 271.0 L188.3 267.4 L193.5 263.9 L209.4 259.5 L227.6 257.4 L273.4 255.2 L289.5 252.1 L300.9 247.0 L319.4 230.3 L334.3 218.7 L363.2 199.7 L420.9 165.1 L471.1 125.1 L478.2 121.5 L497.1 114.4 L502.3 110.9 L507.7 104.8 L517.7 89.9 L526.8 82.2 L529.2 78.8 L527.5 76.4 L505.0 60.0';
  main.innerHTML = `
    ${demo ? `<section class="demo-bar" aria-label="Réglage de la démonstration">
      <div class="wrap demo-inner">
        <div><strong>Mode démo</strong><p>La progression est simulée. Le vrai compteur ne change pas.</p></div>
        <label>Palier simulé <select id="demo-altitude">
          <option value="0">Départ · 0 m</option>
          ${bonus.map(({ at }) => `<option value="${at}">${at === goal ? 'Sommet · ' : ''}${whole(at)} m</option>`).join('')}
        </select></label>
        <button class="btn secondary" id="demo-next">Palier suivant</button>
      </div>
    </section>${expeditionDemoLinks('mont-blanc')}` : ''}
    <section class="hero">
      <div class="hero-inner">
        <div>
          <p class="overline">Défi collectif</p>
          <h1 class="map-title">${challengeLogo()}</h1>
          <p class="intro">Au lycée Vauban, les élèves de l’AS Escalade additionnent les mètres de chaque voie réussie. Leur objectif collectif est d’atteindre les 4 807 m du Mont-Blanc, puis de poursuivre vers l’Everest.</p>
          <div class="readout"><strong id="meters">–</strong><span> / 4 807 m</span></div>
          <div class="track" role="progressbar" aria-label="Progression du défi" aria-valuemin="0" aria-valuemax="4807"><div style="width:0%"></div></div>
          <div class="hero-meta" id="meta">Chargement de la progression…</div>
          <p class="notice" id="public-notice" role="status"></p>
        </div>
        <figure class="figure">
          <div class="photo">
            <div class="map-image">
              <img src="/voie-du-gouter.webp?v=2" width="1500" height="1215" alt="Photo annotée de la voie du Goûter, de la cabane des Rognes au sommet du Mont Blanc.">
              <div class="map-approach-extension" aria-hidden="true"></div>
              <svg viewBox="0 0 720 713" preserveAspectRatio="none" aria-hidden="true">
                <path class="route-guide" d="${approachPath}"/>
                <path class="route-guide" d="${gouterPath}"/>
                <path id="approach-trail" class="route" d="${approachPath}"/>
                <path id="trail" class="route" d="${gouterPath}"/>
                <circle id="pin" class="pin" cx="626" cy="687" r="6" hidden/>
                ${summitFlag('summit-flag')}
              </svg>
              <div class="map-waypoints" id="mountain-waypoints" aria-hidden="true"></div>
              <div class="map-bonus-stops" id="mountain-bonus-stops"></div>
              <span class="map-start-label">Départ Vauban</span>
            </div>
            <div class="map-approach">
              <span>Approche jusqu’au Nid d’Aigle · relief illustré</span>
              <p id="map-approach-count">– / ${whole(nidDAigle)} m</p>
            </div>
          </div>
          <figcaption>
            <span class="pin-key" id="map-caption">Voie royale du Goûter · repères pour le défi</span><br>
            Photo de <a href="https://commons.wikimedia.org/wiki/File:Mont_Blanc_-_Go%C3%BBter_route.jpg">Christian / Camptocamp</a> (2012), adaptée pour le défi
            · <a href="https://creativecommons.org/licenses/by-sa/2.0/fr/">CC BY-SA 2.0 FR</a>
            <span class="map-bonus-hint" hidden>Touchez un repère « + » pour ouvrir son bonus.</span>
            <details class="map-news">
              <summary><span class="map-news-tag">Actualité</span> L’ancien refuge du Goûter</summary>
              <p>L’ancien refuge a été démonté à l’été 2026 et redescendu par hélicoptère. Le refuge actuel, ouvert en 2013, est toujours sur l’itinéraire à 3 835 m.
                <a href="https://www.saintgervais.com/mairie/actualites/reconstruction-de-l-ancien-refuge-du-gouter-une-premiere-mondiale-qui-entre-dans-sa-derniere-phase/">Saint-Gervais Mont-Blanc</a>
              </p>
            </details>
          </figcaption>
        </figure>
      </div>
    </section>
    <div class="wrap journey public-journey">
      <div class="expedition-transition" id="expedition-transition"></div>
    </div>
    ${mapBonuses.length ? `<dialog id="bonus-dialog" aria-labelledby="bonus-title">
      <div class="hint" id="bonus-date"></div><h2 id="bonus-title"></h2>
      <form method="dialog" class="bonus-exit"><button aria-label="Quitter le bonus" autofocus>Quitter</button></form>
      <div id="bonus-content"></div>
    </dialog>
    <dialog id="bonus-poster-dialog" class="bonus-fullscreen" aria-labelledby="bonus-poster-title">
      <header class="bonus-poster-toolbar">
        <div><span class="bonus-poster-date" id="bonus-poster-date"></span><h2 id="bonus-poster-title"></h2></div>
        <form method="dialog"><button class="btn secondary" autofocus>Retour à la carte</button></form>
      </header>
      <p class="visually-hidden" id="bonus-poster-story"></p>
      <img class="bonus-poster-large" alt="">
    </dialog>` : ''}`;
  const trail = main.querySelector('#trail');
  const distance = trail.getTotalLength();
  const approachTrail = main.querySelector('#approach-trail');
  const approachDistance = approachTrail.getTotalLength();
  approachTrail.style.strokeDasharray = approachDistance;
  approachTrail.style.strokeDashoffset = approachDistance;
  trail.style.strokeDasharray = distance;
  trail.style.strokeDashoffset = distance;
  // Calibrate the progress line to the annotated places in the photo.
  const calibration = [[nidDAigle, 197.6, 583], [3167, 192, 437], [3835, 188, 268],
    [4304, 432, 157], [4362, 477, 122], [goal, 505, 60]].map(([altitude, x, y]) => {
    let nearest = 0;
    let shortest = Infinity;
    for (let length = 0; length < distance; length += 1) {
      const point = trail.getPointAtLength(length);
      const gap = Math.hypot(point.x - x, point.y - y);
      if (gap < shortest) { shortest = gap; nearest = length; }
    }
    return [altitude, altitude === goal ? distance : nearest];
  });

  function routeLengthAt(altitude) {
    const index = calibration.findIndex(([at]) => at >= altitude);
    if (index <= 0) return 0;
    const [end, to] = calibration[index];
    const [start, from] = calibration[index - 1];
    return from + (to - from) * (altitude - start) / (end - start);
  }

  const dialog = main.querySelector('#bonus-dialog');
  const bonusContent = main.querySelector('#bonus-content');
  const posterDialog = main.querySelector('#bonus-poster-dialog');
  function openBonus(item) {
    if (item.image?.poster) {
      posterDialog.querySelector('#bonus-poster-date').textContent = whole(item.at) + ' m · ' + item.kind;
      posterDialog.querySelector('#bonus-poster-title').textContent = item.title;
      posterDialog.querySelector('#bonus-poster-story').textContent = item.body;
      const largeImage = posterDialog.querySelector('.bonus-poster-large');
      largeImage.src = item.image.src;
      largeImage.alt = item.image.alt;
      posterDialog.showModal();
      posterDialog.scrollTop = 0;
      return;
    }
    main.querySelector('#bonus-date').textContent = whole(item.at) + ' m · ' + item.kind;
    main.querySelector('#bonus-title').textContent = item.title;
    const isPoster = Boolean(item.image?.poster);
    dialog.classList.toggle('has-summit-gallery', Boolean(item.slides));
    dialog.classList.toggle('bonus-fullscreen', Boolean(item.slides));
    const story = node('p', item.body, isPoster || item.slides ? 'visually-hidden' : '');
    bonusContent.replaceChildren(story);

    if (item.image) {
      const figure = node('figure', '', 'bonus-photo');
      const img = document.createElement('img');
      img.src = item.image.src;
      img.alt = item.image.alt;
      figure.append(img);
      if (item.image.caption) figure.append(node('figcaption', item.image.caption));
      bonusContent.append(figure);
    }
    if (item.slides) bonusContent.append(createSummitGallery(item));
    if (item.virtualTour) {
      const tour = node('a', item.virtualTour.label, 'btn primary bonus-virtual-link');
      tour.href = item.virtualTour.url;
      tour.target = '_blank';
      tour.rel = 'noopener noreferrer';
      bonusContent.append(tour);
    }
    if (demo && item.at === goal && !item.slides) {
      bonusContent.append(node('p', '4 807 m · Objectif atteint en simulation', 'bonus-totals'));
    }
    if (!isPoster) {
      for (const source of item.sources ?? (item.source ? [item.source] : [])) {
        const link = node('a', source.label, 'bonus-source');
        link.href = source.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        bonusContent.append(link);
      }
    }
    const actions = node('div', '', 'dialog-actions');
    const done = node('button', item.map ? 'Voir sur la carte' : 'Fermer', 'btn primary');
    done.type = 'button';
    done.onclick = () => {
      dialog.close();
      if (item.map) {
        const map = main.querySelector('.figure');
        map.tabIndex = -1;
        map.focus();
      }
    };
    actions.append(done);
    bonusContent.append(actions);
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  // Étapes de la voie posées sur la photo. Les noms en blanc de la photo se lisent mal :
  // le Nid d'Aigle, les refuges et l'abri Vallot reçoivent une étiquette, placée du côté
  // qui laisse libres les « + » des bonus. Le Dôme du Goûter est déjà lisible sur la photo.
  // Les repères ne captent pas le toucher : les « + » restent au-dessus et cliquables.
  const { width: mapWidth, height: mapHeight } = trail.ownerSVGElement.viewBox.baseVal;
  const mapSteps = waypoint.filter(([at]) => at < goal).map(([at, title]) => {
    const marker = node('span', '', 'map-waypoint');
    const point = trail.getPointAtLength(routeLengthAt(at));
    marker.style.left = (100 * point.x / mapWidth) + '%';
    marker.style.top = (100 * point.y / mapHeight) + '%';
    const place = waypointLabels[at];
    if (place) {
      const name = node('span', title + ' · ' + whole(at) + ' m', 'map-waypoint-name');
      name.dataset.place = place;
      marker.append(name);
    }
    main.querySelector('#mountain-waypoints').append(marker);
    return { at, marker };
  });

  const mapStops = mapBonuses.map(item => {
    const button = node('button', '+', 'map-bonus-stop');
    const label = 'Bonus à ' + whole(item.at) + ' m · ' + item.title;
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.title = label;
    button.hidden = true;
    button.addEventListener('click', () => openBonus(item));
    const point = item.at < nidDAigle
      ? approachTrail.getPointAtLength(approachDistance * item.at / nidDAigle)
      : trail.getPointAtLength(routeLengthAt(item.at));
    const { width, height } = trail.ownerSVGElement.viewBox.baseVal;
    button.style.left = (100 * point.x / width) + '%';
    button.style.top = (100 * point.y / height) + '%';
    main.querySelector('#mountain-bonus-stops').append(button);
    return { at: item.at, button };
  });

  function update(data) {
    const meters = Math.min(data.meters, goal);
    const reached = meters === goal;
    main.querySelector('#meters').textContent = whole(meters);
    const continuation = main.querySelector('#expedition-transition');
    if (reached && !continuation.firstElementChild) {
      const link = node('a', 'Continuer vers l’Everest', 'btn primary');
      link.href = demo ? '/everest?demo=1' : '/everest';
      continuation.append(link);
    }
    if (!reached) continuation.replaceChildren();
    const percentage = Math.floor(100 * meters / goal);
    const progress = main.querySelector('.track');
    progress.setAttribute('aria-valuenow', meters);
    progress.firstElementChild.style.width = percentage + '%';
    const routes = routesText(data.routes);
    const sessions = data.sessions + (data.sessions === 1 ? ' séance' : ' séances');
    const status = reached ? 'Sommet atteint !' : whole(goal - meters) + ' m jusqu’au sommet';
    main.querySelector('#meta').replaceChildren(node('strong', status), node('span', demo ? 'Progression simulée' : routes + ' · ' + sessions));
    const pin = main.querySelector('#pin');
    const approachMeters = Math.min(meters, nidDAigle);
    const approachLength = approachDistance * approachMeters / nidDAigle;
    approachTrail.style.strokeDashoffset = approachDistance - approachLength;
    const approachLabel = approachMeters === nidDAigle
      ? 'Nid d’Aigle atteint · ' + whole(nidDAigle) + ' m'
      : whole(approachMeters) + ' / ' + whole(nidDAigle) + ' m';
    main.querySelector('#map-approach-count').textContent = approachLabel;

    const caption = main.querySelector('#map-caption');
    if (reached) caption.textContent = 'Le drapeau de l’AS Vauban est planté au sommet du Mont Blanc.';
    else caption.textContent = 'Voie royale du Goûter · ' + (meters < nidDAigle ? whole(nidDAigle - meters) + ' m jusqu’au Nid d’Aigle' : 'progression de l’AS Escalade Vauban');
    pin.toggleAttribute('hidden', reached);
    main.querySelector('#summit-flag').toggleAttribute('hidden', !reached);
    const length = meters < nidDAigle ? 0 : routeLengthAt(meters);
    const point = meters < nidDAigle
      ? approachTrail.getPointAtLength(approachLength)
      : trail.getPointAtLength(length);
    pin.setAttribute('cx', point.x);
    pin.setAttribute('cy', point.y);
    trail.style.strokeDashoffset = distance - length;
    for (const { at, button } of mapStops) button.hidden = meters < at;
    main.querySelector('.map-bonus-hint').hidden = !mapStops.some(stop => meters >= stop.at);
    for (const { at, marker } of mapSteps) marker.dataset.done = meters >= at;
  }
  if (demo) {
    const select = main.querySelector('#demo-altitude');
    const button = main.querySelector('#demo-next');
    function simulate() {
      const meters = Number(select.value);
      button.disabled = meters === goal;
      update({ meters, routes: 0, sessions: 0 });
    }
    button.addEventListener('click', () => { select.selectedIndex += 1; simulate(); });
    select.addEventListener('change', simulate);
    simulate();
    return;
  }
  let hasProgress = false;
  async function refresh() {
    try {
      update(await api('progress'));
      hasProgress = true;
      notice(main.querySelector('#public-notice'), '');
    } catch (error) {
      if (!hasProgress) main.querySelector('#meta').textContent = 'Progression momentanément indisponible';
      notice(main.querySelector('#public-notice'), hasProgress ? 'Actualisation momentanément indisponible.' : error.message, true);
    }
  }
  refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, 12000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
}

function counterPage() {
  const ipad = new URLSearchParams(location.search).has('ipad');
  main.classList.add('counter-page');
  main.innerHTML = `
    <div class="app-shell ${ipad ? 'ipad-counter' : ''}">
      <div class="counter-top">
        <span id="counter-logo">${challengeLogo({ counter: true })}</span>
        <button class="btn counter-fullscreen" type="button" id="toggle-fullscreen" aria-pressed="false">Plein écran</button>
      </div>
      <h1>Compteur de voies</h1>
      <p class="hint">Une voie terminée ? Un appui sur le bouton.</p>
      <section class="panel" id="join-panel">
        <form id="join" class="form-row">
          <label>Code de la séance <input name="code" required maxlength="9" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Code donné par le professeur"></label>
          <button class="btn">Rejoindre</button>
        </form>
      </section>
      <section class="panel" id="count-panel" hidden>
        <h2>Total de la séance</h2>
        <div class="counter-totals" id="my-count">
          <div class="counter-routes"><strong id="route-count">0</strong><span id="route-label">voies</span></div>
          <div class="counter-meters"><strong id="meter-count">0</strong><span>mètres</span></div>
        </div>
        <p class="hint" id="height"></p>
        <button class="btn primary wide" id="add">Valider une voie</button>
        <div class="actions"><button class="btn secondary" id="undo" disabled>Annuler la dernière saisie</button><button class="btn secondary" id="leave" ${ipad ? 'hidden' : ''}>Changer de séance</button></div>
      </section>
      <p id="feedback" class="notice" role="status" aria-live="polite"></p>
      ${ipad ? '<a class="teacher-return" id="teacher-return" href="/prof">Espace prof</a>' : ''}
    </div>`;
  const form = main.querySelector('#join');
  const joinPanel = main.querySelector('#join-panel');
  const countPanel = main.querySelector('#count-panel');
  const feedback = main.querySelector('#feedback');
  const add = main.querySelector('#add');
  const undo = main.querySelector('#undo');
  const leave = main.querySelector('#leave');
  const fullscreen = main.querySelector('#toggle-fullscreen');
  let session;
  let busy = false;
  let totals;
  let change = 0;

  function fullscreenActive() {
    return document.fullscreenElement === main || main.classList.contains('counter-expanded');
  }

  function updateFullscreenButton() {
    const active = fullscreenActive();
    fullscreen.textContent = active ? 'Quitter le plein écran' : 'Plein écran';
    fullscreen.setAttribute('aria-pressed', active);
  }

  fullscreen.addEventListener('click', async () => {
    if (document.fullscreenElement === main) {
      await document.exitFullscreen();
    } else if (main.classList.contains('counter-expanded')) {
      main.classList.remove('counter-expanded');
    } else {
      try {
        await main.requestFullscreen();
      } catch {
        main.classList.add('counter-expanded');
      }
    }
    updateFullscreenButton();
  });
  document.addEventListener('fullscreenchange', updateFullscreenButton);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && main.classList.contains('counter-expanded')) {
      main.classList.remove('counter-expanded');
      updateFullscreenButton();
    }
  });

  function render() {
    joinPanel.hidden = Boolean(session);
    countPanel.hidden = !session;
    if (!session) return;
    const closed = Boolean(totals.closed_at);
    main.querySelector('#route-count').textContent = whole(totals.routes);
    main.querySelector('#route-label').textContent = totals.routes === 1 ? 'voie' : 'voies';
    main.querySelector('#meter-count').textContent = whole(totals.meters);
    main.querySelector('#height').textContent = closed ? 'Séance terminée' : 'Chaque voie ajoute ' + totals.height + ' m.';
    add.disabled = busy || closed;
    undo.disabled = busy || closed || !!session.pending || !session.entries.length || !totals.routes;
    leave.disabled = busy;
    add.textContent = session.pending ? 'Réessayer la validation' : '+ 1 voie · ' + totals.height + ' m';
  }

  function save() {
    try { sessionStorage.setItem('mont-blanc-session', JSON.stringify(session)); } catch { /* The counter still works on this page. */ }
  }

  async function join(code, prior) {
    notice(feedback, 'Connexion à la séance…');
    const submit = form.querySelector('button');
    submit.disabled = true;
    try {
      const data = await api('join', { body: { code } });
      session = prior?.id === data.session.id ? prior : { ...data.session, code, entries: [], pending: null };
      totals = data.totals;
      save();
      render();
      add.focus();
      notice(feedback, 'Tu as rejoint la séance.');
    } catch (error) {
      notice(feedback, error.message, true);
    } finally {
      submit.disabled = false;
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const entered = form.elements.code.value.trim().replaceAll('-', '').toUpperCase();
    join(entered, entered === prior?.code ? prior : undefined);
  });
  let prior;
  try { prior = JSON.parse(sessionStorage.getItem('mont-blanc-session')); } catch { /* Manual code entry remains available. */ }
  const linkCode = location.hash.slice(1).toUpperCase();
  const code = /^[A-HJ-NP-Z2-9]{8}$/.test(linkCode) ? linkCode : prior?.code;
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  if (code) {
    form.elements.code.value = code;
    join(code, prior);
  }

  add.addEventListener('click', async () => {
    if (busy || !session) return;
    busy = true;
    change += 1;
    session.pending ??= crypto.randomUUID();
    const id = session.pending;
    save();
    render();
    try {
      const data = await api('climb', { body: { code: session.code, id } });
      totals = data.totals;
      session.entries.push(id);
      session.pending = null;
      notice(feedback, '+' + data.climb.height + ' m ajoutés à la séance.');
    } catch (error) {
      notice(feedback, error.message, true);
    } finally {
      busy = false;
      save();
      render();
    }
  });

  undo.addEventListener('click', async () => {
    if (busy || !session?.entries.length) return;
    busy = true;
    change += 1;
    render();
    try {
      const data = await api('undo', { body: { code: session.code, id: session.entries.at(-1) } });
      totals = data.totals;
      session.entries.pop();
      notice(feedback, 'Dernière voie retirée.');
    } catch (error) {
      notice(feedback, error.message, true);
    } finally {
      busy = false;
      save();
      render();
    }
  });

  leave.addEventListener('click', () => {
    session = null;
    save();
    form.reset();
    render();
    form.elements.code.focus();
    notice(feedback, '');
  });

  async function syncTotals() {
    if (!session || busy || document.hidden || totals.closed_at) return;
    const current = session;
    const version = change;
    try {
      const data = await api('join', { body: { code: current.code } });
      if (current !== session || busy || change !== version) return;
      totals = data.totals;
      render();
    } catch (error) {
      if (error.status === 404 && current === session && !busy && change === version) {
        totals.closed_at = true;
        render();
      }
    }
  }
  // Après le sommet du Mont-Blanc, le compteur affiche le logo du défi Everest.
  let everestShown = false;
  async function syncLogo() {
    if (everestShown || document.hidden) return;
    try {
      const { meters } = await api('progress');
      if (meters < goal) return;
      everestShown = true;
      main.querySelector('#counter-logo').innerHTML = `<span class="counter-logo counter-logo--everest">${everestBadge()}</span>`;
    } catch { /* Le logo du Mont-Blanc reste affiché. */ }
  }
  syncLogo();
  document.addEventListener('visibilitychange', () => { syncTotals(); syncLogo(); });
  setInterval(() => { syncTotals(); syncLogo(); }, 12000);
}

function teacherPage() {
  main.innerHTML = `
    <div class="app-shell">
      <h1>Espace professeur</h1>
      <p class="hint">Démarre une séance, puis laisse l’iPad aux élèves pour la saisie.</p>
      <section class="panel" id="login-panel">
        <form id="login" class="form-row">
          <label>Code professeur <input type="password" name="key" inputmode="numeric" autocomplete="current-password" required></label>
          <button class="btn">Se connecter</button>
        </form>
      </section>
      <div id="controls" hidden>
        <section class="panel">
          <h2>Séance du jour</h2>
          <p id="current-date" class="hint"></p>
          <div id="current"></div>
          <div class="actions teacher-launch">
            <button class="btn primary" type="button" id="launch-session">Lancer la séance du jour</button>
            <button class="btn secondary" type="button" id="open-settings">Paramètres</button>
          </div>
        </section>
        <div class="actions teacher-shortcuts">
          <button class="btn secondary" type="button" id="open-correction" aria-controls="entry-panel" aria-expanded="false">Corriger</button>
          <a class="btn secondary" href="/demo">Tester les bonus</a>
        </div>
        <section class="panel" id="entry-panel" hidden>
          <h2>Corriger une séance</h2>
          <p id="empty-correction" class="hint" hidden>Aucune séance à corriger.</p>
          <div id="correction-fields">
            <div class="form-row"><label>Séance <select id="entry-session"></select></label></div>
            <form id="edit-count" class="form-row">
              <label>Nombre de voies <input name="routes" type="number" min="0" step="1" inputmode="numeric" required></label>
              <button class="btn">Enregistrer le nombre</button>
            </form>
            <form id="edit-height" class="form-row">
              <label>Hauteur d’une voie (m) <input name="height" type="number" min="1" max="40" inputmode="numeric" required></label>
              <button class="btn">Enregistrer la hauteur</button>
              <label class="checkbox"><input name="retroactive" type="checkbox"> Appliquer aussi aux voies déjà saisies</label>
            </form>
            <details><summary>Détail des dernières voies</summary><ul class="records" id="entries"></ul></details>
          </div>
        </section>
        <section class="panel danger-zone">
          <h2>Réinitialiser le défi</h2>
          <p class="hint">Remet le compteur à 0 m. Toutes les séances et toutes les voies sont effacées définitivement.</p>
          <form id="reset-challenge" class="form-row">
            <label>Code de réinitialisation <input type="password" name="confirm" inputmode="numeric" autocomplete="off" maxlength="12" required></label>
            <button class="btn danger">Réinitialiser le défi</button>
          </form>
        </section>
      </div>
      <p id="teacher-feedback" class="notice" role="status" aria-live="polite"></p>
      <dialog id="session-settings" aria-labelledby="session-settings-title">
        <h2 id="session-settings-title">Paramètres de la séance</h2>
        <form id="session-height" class="form-row">
          <label>Hauteur d’une voie (m) <input type="number" name="height" min="1" max="40" inputmode="numeric" required></label>
          <button class="btn primary">Enregistrer</button>
        </form>
        <p class="notice" id="settings-feedback" role="status"></p>
        <div class="actions">
          <button class="btn secondary" type="button" id="finish-session" hidden>Fermer la séance</button>
          <button class="btn secondary" type="button" id="close-settings">Retour</button>
        </div>
      </dialog>
    </div>`;
  const login = main.querySelector('#login');
  const loginPanel = main.querySelector('#login-panel');
  const controls = main.querySelector('#controls');
  const current = main.querySelector('#current');
  const currentDate = main.querySelector('#current-date');
  const launch = main.querySelector('#launch-session');
  const settings = main.querySelector('#session-settings');
  const heightForm = main.querySelector('#session-height');
  const finish = main.querySelector('#finish-session');
  const correction = main.querySelector('#open-correction');
  const entryPanel = main.querySelector('#entry-panel');
  const entries = main.querySelector('#entries');
  const feedback = main.querySelector('#teacher-feedback');
  const entrySession = main.querySelector('#entry-session');
  const editCount = main.querySelector('#edit-count');
  const editHeight = main.querySelector('#edit-height');
  const date = new Intl.DateTimeFormat('fr-LU', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Luxembourg' });
  const clock = new Intl.DateTimeFormat('fr-LU', { timeStyle: 'short', timeZone: 'Europe/Luxembourg' });
  const day = new Intl.DateTimeFormat('fr-LU', { dateStyle: 'short', timeZone: 'Europe/Luxembourg' });
  const longDay = new Intl.DateTimeFormat('fr-LU', { dateStyle: 'full', timeZone: 'Europe/Luxembourg' });
  const asDate = (str) => new Date(str.replace(' ', 'T') + 'Z');
  let key = '';
  let busy = false;
  let refreshing = false;
  let selectedSession;
  let activeSession;
  let nextHeight = 9;

  function action(label, handler, style = 'secondary') {
    const button = node('button', label, 'btn ' + style);
    button.type = 'button';
    button.addEventListener('click', handler);
    return button;
  }

  async function mutate(path, body, message, errorTarget = feedback) {
    if (busy || refreshing) return false;
    busy = true;
    try {
      const data = await api(path, { key, body });
      if (path === 'teacher/open') {
        openCounter(data.code);
        return;
      }
      await refresh();
      notice(feedback, message);
      return true;
    } catch (error) {
      notice(errorTarget, error.message, true);
      return false;
    } finally {
      busy = false;
    }
  }

  function openCounter(code) {
    key = '';
    login.reset();
    controls.hidden = true;
    loginPanel.hidden = false;
    location.replace('/compteur?ipad=1#' + code);
  }

  async function refresh() {
    if (!key || refreshing) return;
    refreshing = true;
    const requestKey = key;
    try {
      const selection = entrySession.value;
      const query = selection ? '?session=' + encodeURIComponent(selection) : '';
      const { sessions, entries: records } = await api('teacher' + query, { key });
      if (requestKey !== key) return;
      activeSession = sessions.find((session) => !session.closed_at);
      loginPanel.hidden = true;
      controls.hidden = false;
      try { sessionStorage.setItem('defi-prof', '1'); } catch { /* navigation privée */ }
      const now = new Date();
      const today = day.format(now);
      const shownDate = activeSession ? asDate(activeSession.opened_at) : now;
      currentDate.textContent = longDay.format(shownDate);
      launch.textContent = activeSession
        ? day.format(shownDate) === today ? 'Reprendre la séance du jour' : 'Reprendre la séance ouverte'
        : 'Lancer la séance du jour';
      current.replaceChildren();
      if (activeSession) {
        current.append(node('p', routesText(activeSession.routes) + ' · ' + whole(activeSession.meters) + ' m', 'big'));
      } else {
        const finished = sessions.find(session => session.closed_at && day.format(asDate(session.closed_at)) === today);
        if (finished) {
          current.append(node('p', 'Dernière séance terminée · ' + routesText(finished.routes) + ' · ' + whole(finished.meters) + ' m', 'hint'));
        }
      }
      renderHeight();

      main.querySelector('#empty-correction').hidden = Boolean(sessions.length);
      main.querySelector('#correction-fields').hidden = !sessions.length;
      entrySession.replaceChildren(...sessions.map((session) => {
        const option = node('option', date.format(asDate(session.opened_at)) + ' · ' + routesText(session.routes) + ' · ' + whole(session.meters) + ' m');
        option.value = session.id;
        return option;
      }));
      if (selection && sessions.some(session => String(session.id) === selection)) entrySession.value = selection;
      selectedSession = sessions.find(session => String(session.id) === entrySession.value);
      if (selectedSession) {
        editCount.elements.routes.value = selectedSession.routes;
        editHeight.elements.height.value = selectedSession.height;
        editHeight.elements.retroactive.checked = false;
      }
      entries.replaceChildren();
      for (const entry of records) {
        const li = node('li', '');
        li.append(node('span', clock.format(asDate(entry.created_at)) + ' · +' + entry.height + ' m'),
          action('Retirer', () => {
            if (confirm('Retirer cette voie du total collectif ?')) mutate('teacher/remove', { id: entry.id }, 'Voie retirée du total.');
          }));
        entries.append(li);
      }
      if (!records.length) entries.append(node('li', 'Aucune voie dans cette séance.'));
    } catch (error) {
      if (requestKey === key) notice(feedback, error.message, true);
    } finally {
      refreshing = false;
    }
  }

  function renderHeight() {
    current.querySelector('#current-height')?.remove();
    const height = node('p', (activeSession?.height ?? nextHeight) + ' m par voie', 'hint');
    height.id = 'current-height';
    current.append(height);
  }

  login.addEventListener('submit', (event) => {
    event.preventDefault();
    if (refreshing) return;
    key = login.elements.key.value.replace(/[\s-]/g, '');
    if (!/^\d{12}$/.test(key)) {
      key = '';
      notice(feedback, 'Entre les 12 chiffres du code professeur.', true);
      return;
    }
    notice(feedback, '');
    refresh();
  });
  launch.addEventListener('click', () => {
    if (busy || refreshing) return;
    if (activeSession) openCounter(activeSession.code);
    else mutate('teacher/open', { height: nextHeight });
  });
  main.querySelector('#open-settings').addEventListener('click', () => {
    heightForm.elements.height.value = activeSession?.height ?? nextHeight;
    finish.hidden = !activeSession;
    notice(main.querySelector('#settings-feedback'), '');
    settings.showModal();
  });
  main.querySelector('#close-settings').addEventListener('click', () => settings.close());
  heightForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy || refreshing) return;
    const height = heightForm.elements.height.valueAsNumber;
    if (activeSession) {
      if (!await mutate('teacher/height', { id: activeSession.id, height }, 'Hauteur mise à jour pour les prochaines voies.', main.querySelector('#settings-feedback'))) return;
    } else {
      nextHeight = height;
      renderHeight();
    }
    settings.close();
  });
  finish.addEventListener('click', async () => {
    if (activeSession && confirm('Fermer la saisie pour cette séance ?') &&
        await mutate('teacher/close', { id: activeSession.id }, 'Séance fermée.', main.querySelector('#settings-feedback'))) settings.close();
  });
  correction.addEventListener('click', () => {
    entryPanel.hidden = !entryPanel.hidden;
    correction.setAttribute('aria-expanded', String(!entryPanel.hidden));
  });
  editCount.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!selectedSession) return;
    const routes = editCount.elements.routes.valueAsNumber;
    mutate('teacher/count', { id: selectedSession.id, expected: selectedSession.routes, routes }, 'Nombre de voies corrigé.');
  });
  editHeight.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!selectedSession) return;
    const height = editHeight.elements.height.valueAsNumber;
    const retroactive = editHeight.elements.retroactive.checked;
    mutate('teacher/height', { id: selectedSession.id, height, retroactive }, 'Hauteur corrigée.');
  });
  entrySession.addEventListener('change', refresh);
  const resetForm = main.querySelector('#reset-challenge');
  resetForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const code = resetForm.elements.confirm.value.trim();
    if (!confirm('Effacer toutes les séances et remettre le défi à 0 m ? Cette action est définitive.')) return;
    if (await mutate('teacher/reset', { confirm: code }, 'Défi réinitialisé : le compteur est revenu à 0 m.')) resetForm.reset();
  });
}

const page = location.pathname.replace(/\/$/, '');
// Le mode démo n'est proposé qu'aux professeurs connectés (bouton « Tester les bonus »).
{
  const wantsDemo = location.pathname.replace(/\/$/, '') === '/demo' || new URLSearchParams(location.search).get('demo') === '1';
  let prof = false;
  try { prof = sessionStorage.getItem('defi-prof') === '1'; } catch { /* navigation privée */ }
  if (wantsDemo && !prof) location.replace(location.pathname.replace(/\/$/, '') === '/demo' ? '/suivi' : location.pathname);
}
if (['/mont-blanc', '/suivi', '/demo'].includes(page)) {
  document.title = 'Défi Mont Blanc · AS Escalade Vauban';
  document.querySelector('#footer-challenge').textContent = 'Défi Mont Blanc';
}
const params = new URLSearchParams(location.search);
const expeditionStage = stages.slice(1).find(stage => page === '/sommet/' + stage.id);
document.querySelector('#back').hidden = !page;
if (page === '/expedition' || expeditionStage) {
  const back = document.querySelector('#back');
  back.href = '/expedition';
  back.textContent = 'Les deux sommets';
}
if (page === '/compteur') counterPage();
else if (page === '/prof') teacherPage();
else if (page === '/demo') publicPage(true);
else if (page === '/suivi') publicPage();
else if (page === '/mont-blanc') coverPage();
else {
  document.title = 'Défi Escalade · Du Mont-Blanc à l’Everest';
  if (page === '/everest') everestCover(main, params);
  else if (page === '/expedition') expeditionOverview(main, api, params);
  else if (expeditionStage) expeditionPeak(main, api, expeditionStage, params, createSummitGallery);
  else expeditionCover(main, api, challengeLogo);
}
