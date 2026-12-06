/**
 * Fonctions pures pour l'analyse de zone (ratio habitants / concurrent,
 * fermetures récentes). Aucune donnée n'est inventée : tout vient des API.
 */

// Paris, Lyon et Marseille : les établissements sont codés par arrondissement
// municipal (751xx, 6938x, 132xx) dans la base Sirene, pas par la commune.
const COMMUNES_A_ARRONDISSEMENTS = new Set(['75056', '69123', '13055']);

/** Choisit la commune (ou l'arrondissement) à utiliser pour les filtres `code_commune`. */
export function pickCommuneForSearch(communes, arrondissements) {
  const commune = Array.isArray(communes) ? communes[0] : null;
  if (!commune?.code) return null;
  const arr = Array.isArray(arrondissements) ? arrondissements[0] : null;
  if (COMMUNES_A_ARRONDISSEMENTS.has(commune.code) && arr?.code) {
    return { nom: arr.nom, code: arr.code, population: arr.population ?? null, isArrondissement: true };
  }
  return { nom: commune.nom, code: commune.code, population: commune.population ?? null, isArrondissement: false };
}

export function needsArrondissement(code) {
  return COMMUNES_A_ARRONDISSEMENTS.has(code);
}

/** « 1 concurrent pour N habitants » : N arrondi, ou null si non calculable. */
export function computeInhabitantsPerCompetitor(population, competitors) {
  if (typeof population !== 'number' || !Number.isFinite(population) || population <= 0) return null;
  if (typeof competitors !== 'number' || !Number.isFinite(competitors) || competitors <= 0) return null;
  return Math.round(population / competitors);
}

/**
 * Nombre d'établissements OUVERTS (etat_administratif = A) situés dans la commune,
 * appartenant à une entreprise active du secteur. Dédoublonné par SIRET.
 */
export function countActiveEstablishments(results, codeCommune) {
  if (!Array.isArray(results)) return 0;
  const sirets = new Set();
  for (const unit of results) {
    if (unit?.etat_administratif !== 'A') continue;
    const etabs = Array.isArray(unit.matching_etablissements) ? unit.matching_etablissements : [];
    for (const e of etabs) {
      if (e?.etat_administratif === 'A' && e.commune === codeCommune && e.siret) sirets.add(e.siret);
    }
  }
  return sirets.size;
}

/** Date du jour (AAAA-MM-JJ) à l'heure de Paris : les dates Sirene sont des dates françaises. */
export function parisIsoDate(now) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(now);
}

/** Date ISO (AAAA-MM-JJ) située `years` ans avant `now` (jour calendaire de Paris). */
export function isoDateYearsBefore(now, years) {
  const [y, m, d] = parisIsoDate(now).split('-');
  return `${String(Number(y) - years).padStart(4, '0')}-${m}-${d}`;
}

/**
 * Extrait les établissements fermés dans la commune entre `sinceIso` et `todayIso` (inclus).
 * @param {Array} results - `results` de /search (unités légales avec matching_etablissements)
 */
export function extractRecentClosures(results, { codeCommune, sinceIso, todayIso }) {
  if (!Array.isArray(results)) return [];
  const bySiret = new Map();
  for (const unit of results) {
    const etabs = Array.isArray(unit?.matching_etablissements) ? unit.matching_etablissements : [];
    for (const e of etabs) {
      const date = e?.date_fermeture;
      if (e?.etat_administratif !== 'F' || !date || e.commune !== codeCommune) continue;
      if (date < sinceIso || date > todayIso) continue;
      if (!e.siret || bySiret.has(e.siret)) continue;
      bySiret.set(e.siret, {
        siret: e.siret,
        siren: unit.siren,
        name: e.liste_enseignes?.[0] || e.nom_commercial || unit.nom_complet || 'Établissement sans nom',
        address: e.adresse || e.geo_adresse || 'Adresse non renseignée',
        dateFermeture: date,
        dateCreation: e.date_creation || null,
        activite: unit.activite_principale || e.activite_principale || '—',
      });
    }
  }
  return [...bySiret.values()].sort((a, b) => b.dateFermeture.localeCompare(a.dateFermeture));
}
