// Catalogue des sommets du futur Défi Escalade – Les 5 Continents.
// Préparation uniquement : aucun branchement au compteur ni à la base D1.
export const summits = Object.freeze([
  { id: 'mont-blanc', name: 'Mont-Blanc', continent: 'Europe', country: 'France / Italie', altitude: 4807, active: true },
  { id: 'kilimandjaro', name: 'Kilimandjaro', continent: 'Afrique', country: 'Tanzanie', altitude: 5895, active: false },
  { id: 'puncak-jaya', name: 'Puncak Jaya', continent: 'Océanie', country: 'Indonésie', altitude: 4884, active: false },
  { id: 'aconcagua', name: 'Aconcagua', continent: 'Amériques', country: 'Argentine', altitude: 6961, active: false },
  { id: 'everest', name: 'Everest', continent: 'Asie', country: 'Népal / Chine', altitude: 8848.86, active: false },
]);
export const expeditionGoal = summits.reduce((total, summit) => total + summit.altitude, 0);
