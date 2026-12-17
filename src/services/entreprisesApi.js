import axios from 'axios';
import { calculateHaversineDistance } from '../utils/geo.js';
import { computeThreatScore } from '../utils/threat.js';
import { NAF_SECTORS } from '../data/nafSectors.js';

export const SECTORS = [
  { id: 'restauration', name: 'Restauration', naf: '56.10A,56.10C' },
  { id: 'boulangerie', name: 'Boulangerie & Pâtisserie', naf: '10.71C' },
  { id: 'coiffure', name: 'Coiffure & Esthétique', naf: '96.02A' },
  { id: 'fitness', name: 'Sport & Fitness', naf: '93.13Z' },
  { id: 'immobilier', name: 'Agence immobilière', naf: '68.31Z' },
  { id: 'commerce', name: 'Commerce alimentaire', naf: '47.11B' },
  { id: 'pharmacie', name: 'Pharmacie & Santé', naf: '47.73Z' },
];

export const ALL_SECTORS = [...SECTORS, ...NAF_SECTORS];

const NAF_LABELS_BY_CODE = new Map(
  NAF_SECTORS.map((s) => [s.naf.toUpperCase(), s.name])
);

export function getNafLabel(code) {
  if (!code) return 'Non renseigné';
  const normalized = String(code).trim().toUpperCase();
  return NAF_LABELS_BY_CODE.get(normalized) || code;
}

export function findSectorById(sectorId) {
  return ALL_SECTORS.find((s) => s.id === sectorId) || SECTORS[0];
}

const WORKFORCE_LABELS = {
  NN: 'Non renseigné',
  '00': '0 salarié',
  '01': '1–2 salariés',
  '02': '3–5 salariés',
  '03': '6–9 salariés',
  '11': '10–19 salariés',
  '12': '20–49 salariés',
  '21': '50–99 salariés',
  '22': '100–199 salariés',
};

export function formatWorkforce(code) {
  if (!code) return 'Non renseigné';
  return WORKFORCE_LABELS[code] || `Tranche ${code}`;
}

export { computeThreatScore, explainThreatScore } from '../utils/threat.js';

/**
 * Erreur levée quand une API publique ne répond pas (réseau, 5xx, quota 429).
 * Aucune donnée de remplacement n'est fabriquée : l'interface affiche l'erreur
 * et propose de réessayer.
 */
export class ApiUnavailableError extends Error {
  constructor(message, { status = null, isRateLimit = false, retryAfterSeconds = null, cause } = {}) {
    super(message);
    this.name = 'ApiUnavailableError';
    this.status = status;
    this.isRateLimit = isRateLimit;
    this.retryAfterSeconds = retryAfterSeconds;
    if (cause) this.cause = cause;
  }
}

function isCancellation(err) {
  return axios.isCancel?.(err) || err?.name === 'CanceledError' || err?.name === 'AbortError';
}

/** Convertit une erreur axios en ApiUnavailableError (les annulations sont renvoyées telles quelles). */
export function toApiError(err, serviceName = 'API Recherche d’entreprises') {
  if (isCancellation(err) || err instanceof ApiUnavailableError) return err;
  // Un bug de code (TypeError…) ne doit pas être présenté comme une panne réseau.
  const isHttpOrNetwork = err?.isAxiosError || err?.response || err?.request || err?.code === 'ERR_NETWORK';
  if (!isHttpOrNetwork) return err;
  const status = err?.response?.status ?? null;
  if (status === 429) {
    const raw = err.response.headers?.['retry-after'];
    const retryAfterSeconds = Number.isFinite(Number(raw)) && raw !== undefined ? Number(raw) : null;
    return new ApiUnavailableError(`${serviceName} : quota de requêtes atteint (HTTP 429).`, {
      status, isRateLimit: true, retryAfterSeconds, cause: err,
    });
  }
  const detail = status ? `HTTP ${status}` : 'réseau injoignable';
  return new ApiUnavailableError(`${serviceName} indisponible (${detail}).`, { status, cause: err });
}

function mapApiResultsToPlaces(results, { lat, lng, defaultNaf }) {
  return results
    .map((item) => {
      const activeMatch = item.matching_etablissements?.find(
        (e) => e.etat_administratif === 'A'
      );
      const etab = activeMatch || item.matching_etablissements?.[0] || item.siege || {};
      if (etab.etat_administratif === 'F') return null;

      const pLat = etab.latitude ? Number(etab.latitude) : null;
      const pLng = etab.longitude ? Number(etab.longitude) : null;

      const enseigne =
        etab.liste_enseignes?.[0] ||
        etab.nom_commercial ||
        etab.enseigne ||
        item.nom_complet ||
        'Établissement actif';

      const siret = etab.siret || item.siege?.siret || item.siren || '—';
      const adresse =
        etab.geo_adresse ||
        etab.adresse ||
        item.siege?.geo_adresse ||
        item.siege?.adresse ||
        'Adresse non renseignée';

      const trancheEffectif =
        etab.tranche_effectif_salarie || item.tranche_effectif_salarie || 'NN';
      const dateCreation = etab.date_creation || item.date_creation || '';

      const distance =
        typeof pLat === 'number' &&
        typeof pLng === 'number' &&
        !Number.isNaN(pLat) &&
        !Number.isNaN(pLng)
          ? calculateHaversineDistance(lat, lng, pLat, pLng)
          : null;

      return {
        id: siret !== '—' ? siret : item.siren,
        name: enseigne,
        siret,
        siren: item.siren || siret.slice(0, 9),
        category: etab.activite_principale || item.activite_principale || defaultNaf,
        address: adresse,
        lat: pLat,
        lng: pLng,
        trancheEffectif,
        effectifLabel: formatWorkforce(trancheEffectif),
        dateCreation,
        distance,
        threat: computeThreatScore({
          distance,
          trancheEffectif,
          dateCreation,
        }),
      };
    })
    .filter(Boolean)
    .sort((a, b) => (a.distance ?? 999999) - (b.distance ?? 999999));
}

/**
 * Interroge l'endpoint géographique /near_point de l'API Recherche d'Entreprises (data.gouv.fr)
 * avec support pagination et AbortController pour annuler les requêtes obsolètes.
 */
export async function fetchNearbyCompetitors({
  lat,
  lng,
  radiusMeters,
  sectorId,
  page = 1,
  signal,
}) {
  const sector = findSectorById(sectorId);
  const radiusKm = Number((radiusMeters / 1000).toFixed(2));

  try {
    const res = await axios.get('https://recherche-entreprises.api.gouv.fr/near_point', {
      params: {
        lat,
        long: lng,
        radius: radiusKm,
        activite_principale: sector.naf,
        etat_administratif: 'A',
        per_page: 25,
        page,
      },
      signal,
    });

    const results = Array.isArray(res.data?.results) ? res.data.results : [];
    const mapped = mapApiResultsToPlaces(results, {
      lat,
      lng,
      defaultNaf: sector.naf.split(',')[0],
    });

    return {
      places: mapped,
      totalResults: res.data?.total_results ?? mapped.length,
      totalPages: res.data?.total_pages ?? 1,
      page,
    };
  } catch (err) {
    throw toApiError(err);
  }
}

/**
 * Recherche directe d'une enseigne ou entreprise par nom dans l'API /search
 * et tri par distance Haversine depuis le point cible.
 */
export async function searchCompetitorsByName({
  query,
  lat,
  lng,
  sectorId,
  signal,
}) {
  const sector = findSectorById(sectorId);
  let res;
  try {
    res = await axios.get('https://recherche-entreprises.api.gouv.fr/search', {
      params: {
        q: query,
        etat_administratif: 'A',
        per_page: 25,
      },
      signal,
    });
  } catch (err) {
    throw toApiError(err);
  }

  const results = Array.isArray(res.data?.results) ? res.data.results : [];
  return mapApiResultsToPlaces(results, {
    lat,
    lng,
    defaultNaf: sector.naf.split(',')[0],
  });
}

/**
 * Récupère toutes les informations détaillées d'une entreprise par SIREN/SIRET
 * via l'API Recherche d'Entreprises (data.gouv.fr).
 */
export async function fetchCompanyDetails({ siren, siret, signal }) {
  const query = siren || (siret ? siret.slice(0, 9) : '');
  if (!query) {
    throw new Error('Identifiant SIREN ou SIRET manquant.');
  }
  // SIRET demandé (14 chiffres) : c'est CET établissement que la fiche doit montrer.
  const wantedSiret = /^\d{14}$/.test(siret || '') ? siret : '';

  const search = (q) =>
    axios.get('https://recherche-entreprises.api.gouv.fr/search', {
      params: {
        q,
        per_page: 1,
      },
      signal,
    });

  // Chercher par SIREN ne renvoie que quelques établissements (souvent le seul siège) :
  // on cherche d'abord par SIRET, l'API renvoie alors l'établissement demandé dans matching_etablissements.
  let item = null;
  if (wantedSiret) {
    const bySiret = await search(wantedSiret);
    const results = Array.isArray(bySiret.data?.results) ? bySiret.data.results : [];
    item = results.find((r) => r.siren === wantedSiret.slice(0, 9)) || null;
  }
  if (!item) {
    const bySiren = await search(query);
    const results = Array.isArray(bySiren.data?.results) ? bySiren.data.results : [];
    // Recherche plein texte : on n'accepte que l'entreprise du SIREN demandé (jamais une autre société).
    item = /^\d{9}$/.test(query) ? results.find((r) => r.siren === query) : results[0];
  }
  if (!item) {
    throw new Error('Entreprise introuvable dans le répertoire officiel.');
  }

  const matchingList = Array.isArray(item.matching_etablissements) ? item.matching_etablissements : [];
  const requestedEtab = wantedSiret
    ? matchingList.find((e) => e.siret === wantedSiret) || (item.siege?.siret === wantedSiret ? item.siege : null)
    : null;
  // Établissement demandé introuvable : on montre le siège, mais en le disant (jamais comme si c'était lui).
  const etablissementIntrouvable = Boolean(wantedSiret) && !requestedEtab;
  const selectedEtab =
    requestedEtab ||
    (wantedSiret ? item.siege : matchingList.find((e) => e.etat_administratif === 'A') || item.siege) ||
    {};

  const financeEntries = item.finances ? Object.entries(item.finances).sort((a, b) => b[0].localeCompare(a[0])) : [];
  const latestFinance = financeEntries[0]
    ? { year: financeEntries[0][0], ...financeEntries[0][1] }
    : null;

  const complements = item.complements || {};
  const labels = [
    complements.est_alim_confiance && 'Alim’confiance',
    complements.est_bio && 'Bio',
    complements.est_ess && 'ESS',
    complements.est_rge && 'RGE',
    complements.est_societe_mission && 'Société à mission',
  ].filter(Boolean);

  return {
    etablissementIntrouvable,
    siretDemande: wantedSiret || null,
    siren: item.siren || '—',
    siret: selectedEtab.siret || item.siege?.siret || '—',
    nomComplet:
      selectedEtab.liste_enseignes?.[0] ||
      selectedEtab.nom_commercial ||
      item.nom_complet ||
      'Établissement sans nom',
    raisonSociale: item.nom_raison_sociale || item.nom_complet || '—',
    sigle: item.sigle || null,
    categorieEntreprise: item.categorie_entreprise || 'Non renseignée',
    natureJuridique: item.nature_juridique || '—',
    activitePrincipale: selectedEtab.activite_principale || item.activite_principale || '—',
    etatAdministratif: selectedEtab.etat_administratif || item.etat_administratif || 'A',
    dateCreation: selectedEtab.date_creation || item.date_creation || '—',
    effectifLabel: formatWorkforce(
      selectedEtab.tranche_effectif_salarie || item.tranche_effectif_salarie
    ),
    nbEtablissements: item.nombre_etablissements ?? 1,
    nbEtablissementsOuverts: item.nombre_etablissements_ouverts ?? 1,
    adresse:
      selectedEtab.geo_adresse ||
      selectedEtab.adresse ||
      item.siege?.geo_adresse ||
      item.siege?.adresse ||
      'Adresse non renseignée',
    lat: selectedEtab.latitude ? Number(selectedEtab.latitude) : null,
    lng: selectedEtab.longitude ? Number(selectedEtab.longitude) : null,
    siegeAdresse: item.siege?.geo_adresse || item.siege?.adresse || '—',
    dirigeants: Array.isArray(item.dirigeants) ? item.dirigeants : [],
    latestFinance,
    labels,
    tva: Array.isArray(item.tva) ? item.tva[0] : null,
  };
}

function normalizeForMatch(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function scoreOsmMatch(inseePlace, osmPlace, distanceMeters) {
  let score = Math.max(0, 100 - distanceMeters);
  const inseeAddr = normalizeForMatch(inseePlace.address);
  const osmAddr = normalizeForMatch(osmPlace.address);
  if (osmAddr && inseeAddr) {
    const numMatch = osmAddr.match(/^\d+/);
    if (numMatch && inseeAddr.includes(numMatch[0])) score += 30;
    const words = osmAddr.split(' ').filter((w) => w.length >= 4);
    if (words.some((w) => inseeAddr.includes(w))) score += 25;
  }
  const inseeName = normalizeForMatch(inseePlace.name);
  const osmName = normalizeForMatch(osmPlace.osmName);
  if (osmName && inseeName && (inseeName.includes(osmName) || osmName.includes(inseeName))) {
    score += 40;
  }
  return score;
}

/**
 * Associe chaque établissement INSEE au POI OpenStreetMap le plus pertinent
 * selon la proximité GPS, l'adresse et le nom d'enseigne.
 */
export function matchOsmWithInsee(
  inseePlaces = [],
  osmPlaces = [],
  { maxDistanceMeters = 80 } = {}
) {
  return inseePlaces.map((place) => {
    let bestMatch = null;
    let bestScore = -1;

    if (typeof place.lat === 'number' && typeof place.lng === 'number') {
      for (const osm of osmPlaces) {
        if (typeof osm.lat !== 'number' || typeof osm.lng !== 'number') continue;
        const dist = calculateHaversineDistance(place.lat, place.lng, osm.lat, osm.lng);
        if (dist > maxDistanceMeters) continue;
        const score = scoreOsmMatch(place, osm, dist);
        if (score > bestScore) {
          bestScore = score;
          bestMatch = { ...osm, matchDistanceMeters: Math.round(dist) };
        }
      }
    }

    return {
      ...place,
      nafLabel: getNafLabel(place.category),
      osm: bestMatch,
    };
  });
}

/**
 * Récupère les commerces OpenStreetMap (Overpass API) autour d'un point GPS.
 */
export async function fetchOsmPlacesAround({ lat, lng, radiusMeters = 500, signal }) {
  const query = `[out:json][timeout:10];(node["name"]["amenity"](around:${radiusMeters},${lat},${lng});node["name"]["shop"](around:${radiusMeters},${lat},${lng});way["name"]["amenity"](around:${radiusMeters},${lat},${lng});way["name"]["shop"](around:${radiusMeters},${lat},${lng}););out center tags;`;
  const res = await axios.post(
    'https://overpass-api.de/api/interpreter',
    `data=${encodeURIComponent(query)}`,
    {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 12000,
      signal,
    }
  );

  const elements = Array.isArray(res.data?.elements) ? res.data.elements : [];
  return elements
    .map((el) => {
      const tags = el.tags || {};
      const elLat = el.lat ?? el.center?.lat;
      const elLng = el.lon ?? el.center?.lon;
      if (typeof elLat !== 'number' || typeof elLng !== 'number') return null;
      const address = [tags['addr:housenumber'], tags['addr:street'], tags['addr:postcode'], tags['addr:city']]
        .filter(Boolean)
        .join(' ');
      return {
        osmId: `${el.type}/${el.id}`,
        osmName: tags.name || '',
        osmCategory: tags.amenity || tags.shop || '',
        address,
        lat: elLat,
        lng: elLng,
        osmWebsite: tags.website || tags['contact:website'] || null,
        osmPhone: tags.phone || tags['contact:phone'] || null,
        osmOpeningHours: tags.opening_hours || null,
      };
    })
    .filter(Boolean);
}

/**
 * Relie depuis une adresse (ou des coordonnées GPS) les données terrain OpenStreetMap
 * et les données légales officielles INSEE / Recherche d'entreprises.
 */
export async function relierAdresseOsmEtInsee({
  adresse = '',
  lat,
  lng,
  radiusMeters = 500,
  sectorId = 'restauration',
  signal,
} = {}) {
  let targetLat = lat;
  let targetLng = lng;
  let resolvedLabel = adresse;

  if ((typeof targetLat !== 'number' || typeof targetLng !== 'number') && adresse.trim()) {
    const geoRes = await axios.get('https://data.geopf.fr/geocodage/search', {
      params: { q: adresse.trim(), limit: 1 },
      signal,
    });
    const feature = geoRes.data?.features?.[0];
    if (!feature?.geometry?.coordinates) {
      throw new Error(`Adresse introuvable : "${adresse}"`);
    }
    targetLng = feature.geometry.coordinates[0];
    targetLat = feature.geometry.coordinates[1];
    resolvedLabel = feature.properties?.label || adresse;
  }

  if (typeof targetLat !== 'number' || typeof targetLng !== 'number') {
    throw new Error('Veuillez fournir une adresse ou des coordonnées GPS valides.');
  }

  const [inseeRes, osmPlaces] = await Promise.all([
    fetchNearbyCompetitors({
      lat: targetLat,
      lng: targetLng,
      radiusMeters,
      sectorId,
      page: 1,
      signal,
    }),
    fetchOsmPlacesAround({ lat: targetLat, lng: targetLng, radiusMeters, signal }).catch(() => []),
  ]);

  return {
    coords: { lat: targetLat, lng: targetLng, label: resolvedLabel },
    places: matchOsmWithInsee(inseeRes.places, osmPlaces),
    osmCount: osmPlaces.length,
    inseeCount: inseeRes.places.length,
  };
}
