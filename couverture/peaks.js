const peaks = [
  { id: 'mont-blanc', name: 'Mont-Blanc', continent: 'Europe', goal: 4807, image: 'mont-blanc-paysage.webp', place: 'Alpes' },
  { id: 'kilimandjaro', name: 'Kilimandjaro', continent: 'Afrique', goal: 5895, image: 'kilimandjaro.webp', place: 'Tanzanie' },
  { id: 'puncak-jaya', name: 'Puncak Jaya', continent: 'Océanie', goal: 4884, image: 'puncak-jaya.webp', place: 'Nouvelle-Guinée' },
  { id: 'aconcagua', name: 'Aconcagua', continent: 'Amériques', goal: 6961, image: 'aconcagua.webp', place: 'Andes · Argentine' },
  { id: 'everest', name: 'Everest', continent: 'Asie', goal: 8849, image: 'everest.webp', place: 'Himalaya' },
];

const expeditionPeaks = ['mont-blanc', 'everest'];
const peaksById = new Map(peaks.map(peak => [peak.id, peak]));

let start = 0;
export const stages = expeditionPeaks.map((id, index) => {
  const peak = peaksById.get(id);
  const stage = { ...peak, index, start, end: start + peak.goal };
  start = stage.end;
  return stage;
});
export const expeditionGoal = start;

export function stageProgress(stage, meters) {
  return Math.min(stage.goal, Math.max(0, meters - stage.start));
}

export function activeStage(meters) {
  return stages.find(stage => meters < stage.end) ?? null;
}
