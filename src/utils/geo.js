/**
 * Calcule la distance en mètres entre deux coordonnées GPS (formule de Haversine).
 */
export function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const p1 = (lat1 * Math.PI) / 180;
  const p2 = (lat2 * Math.PI) / 180;
  const dp = ((lat2 - lat1) * Math.PI) / 180;
  const dl = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dp / 2) ** 2 +
    Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Formate une distance en mètres ou kilomètres.
 */
export function formatDistance(meters) {
  if (typeof meters !== 'number' || Number.isNaN(meters)) return '—';
  return meters < 1000
    ? `${meters} m`
    : `${(meters / 1000).toFixed(2).replace('.', ',')} km`;
}

/**
 * Formate une densité (établissements / km²) au format français : virgule décimale,
 * un chiffre après la virgule, espaces des milliers (ex. 20,4). Même rendu sur ordinateur et sur téléphone.
 */
export function formatDensity(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—';
  return value.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/**
 * Détermine un niveau de menace concurrentielle cohérent selon la proximité.
 */
export function computeThreatLevel(distanceMeters) {
  if (distanceMeters <= 450) return 'Élevé';
  if (distanceMeters <= 1200) return 'Modéré';
  return 'Faible';
}
