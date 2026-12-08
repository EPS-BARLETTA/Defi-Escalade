// Compteur de visites anonyme (GoatCounter, sans cookie), uniquement sur la page de garde.
// Le chiffre s'affiche discrètement en bas à droite dès que GoatCounter a compté une visite.
const site = 'https://defi-escalade-vauban.goatcounter.com';
if (location.pathname === '/' && !new URLSearchParams(location.search).has('demo')) {
  const tracker = document.createElement('script');
  tracker.async = true;
  tracker.src = 'https://gc.zgo.at/count.js';
  tracker.dataset.goatcounter = site + '/count';
  document.head.append(tracker);

  fetch(site + '/counter/' + encodeURIComponent('/') + '.json?nocache=' + Date.now(), { cache: 'no-store' })
    .then(response => response.ok ? response.json() : null)
    .then(data => {
      const total = data ? parseInt(String(data.count).replace(/\D/g, ''), 10) || 0 : 0;
      if (!total) return;
      const counter = document.createElement('div');
      counter.className = 'visit-counter';
      counter.textContent = total.toLocaleString('fr-FR') + ' visiteurs';
      document.body.append(counter);
    })
    .catch(() => {});
}
