// Compteur de visites anonyme (GoatCounter, sans cookie), uniquement sur la page de garde.
// Le chiffre s'affiche discrètement en bas à droite dès que GoatCounter a compté une visite.
const site = 'https://defi-escalade-vauban.goatcounter.com';
if (location.pathname === '/' && !new URLSearchParams(location.search).has('demo')) {
  const tracker = document.createElement('script');
  tracker.async = true;
  tracker.src = 'https://gc.zgo.at/count.js';
  tracker.dataset.goatcounter = site + '/count';
  document.head.append(tracker);

  fetch(site + '/counter/TOTAL.json?nocache=' + Date.now(), { cache: 'no-store' })
    .then(response => response.ok ? response.json() : null)
    .then(data => {
      if (!data || !data.count) return;
      const counter = document.createElement('div');
      counter.className = 'visit-counter';
      counter.textContent = data.count + ' visiteurs';
      document.body.append(counter);
    })
    .catch(() => {});
}
