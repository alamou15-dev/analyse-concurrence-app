/**
 * Note de menace concurrentielle : règles explicites et explicables.
 *
 * Trois critères sont additionnés (total sur 8) :
 *  1. Proximité (distance à vol d'oiseau, formule de Haversine)
 *     ≤ 400 m → 3 pts · ≤ 1 000 m → 2 pts · au-delà ou inconnue → 1 pt
 *  2. Effectif salarié (tranche INSEE)
 *     10 salariés et plus (code ≥ 11) → 3 pts · 3 à 9 salariés (02, 03) → 2 pts
 *     0 à 2 salariés (00, 01) ou non renseigné (NN) → 1 pt
 *  3. Ancienneté (année de création)
 *     5 ans et plus → 2 pts · 2 à 4 ans → 1 pt · moins de 2 ans ou inconnue → 0 pt
 *
 * Niveau : total ≥ 6 → « Élevé », ≥ 4 → « Modéré », sinon « Faible ».
 * C'est une heuristique pédagogique (pas un modèle statistique validé).
 */

export const THREAT_THRESHOLDS = { high: 6, medium: 4 };
export const THREAT_MAX_POINTS = 8;

export const THREAT_RULES = [
  {
    id: 'proximity',
    title: 'Proximité',
    max: 3,
    rule: '≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt',
  },
  {
    id: 'workforce',
    title: 'Effectif salarié',
    max: 3,
    rule: '10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt',
  },
  {
    id: 'seniority',
    title: 'Ancienneté',
    max: 2,
    rule: '5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt',
  },
];

function formatMeters(m) {
  return m < 1000 ? `${m} m` : `${(m / 1000).toFixed(2).replace('.', ',')} km`;
}

function scoreProximity(distance) {
  if (typeof distance !== 'number' || Number.isNaN(distance)) {
    return { points: 1, label: 'Distance inconnue (coordonnées absentes) : minimum retenu' };
  }
  if (distance <= 400) return { points: 3, label: `${formatMeters(distance)} : très proche (≤ 400 m)` };
  if (distance <= 1000) return { points: 2, label: `${formatMeters(distance)} : proche (≤ 1 km)` };
  return { points: 1, label: `${formatMeters(distance)} : éloigné (> 1 km)` };
}

function scoreWorkforce(trancheEffectif) {
  const code = parseInt(trancheEffectif, 10);
  if (Number.isNaN(code)) return { points: 1, label: 'Effectif non renseigné' };
  if (code >= 11) return { points: 3, label: '10 salariés ou plus' };
  if (code >= 2) return { points: 2, label: '3 à 9 salariés' };
  return { points: 1, label: '0 à 2 salariés' };
}

function scoreSeniority(dateCreation, now) {
  const year = parseInt(String(dateCreation ?? '').slice(0, 4), 10);
  if (Number.isNaN(year)) return { points: 0, label: 'Date de création inconnue', age: null };
  const age = now.getFullYear() - year;
  if (age >= 5) return { points: 2, label: `Créé en ${year} (${age} ans) : installé`, age };
  if (age >= 2) return { points: 1, label: `Créé en ${year} (${age} ans)`, age };
  return { points: 0, label: `Créé en ${year} : récent (< 2 ans)`, age };
}

export function levelFromTotal(total) {
  if (total >= THREAT_THRESHOLDS.high) return 'Élevé';
  if (total >= THREAT_THRESHOLDS.medium) return 'Modéré';
  return 'Faible';
}

/**
 * Détaille la note de menace d'un établissement.
 * @param {{distance?: number|null, trancheEffectif?: string, dateCreation?: string, now?: Date}} input
 */
export function explainThreatScore({ distance, trancheEffectif, dateCreation, now = new Date() } = {}) {
  const criteria = {
    proximity: scoreProximity(distance),
    workforce: scoreWorkforce(trancheEffectif),
    seniority: scoreSeniority(dateCreation, now),
  };
  const total = criteria.proximity.points + criteria.workforce.points + criteria.seniority.points;
  return { criteria, total, max: THREAT_MAX_POINTS, level: levelFromTotal(total) };
}

/** Niveau seul (« Élevé » | « Modéré » | « Faible »), compatible avec l'ancienne signature. */
export function computeThreatScore(input) {
  return explainThreatScore(input).level;
}
