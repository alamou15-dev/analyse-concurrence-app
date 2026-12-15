import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';
import { Builder } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';
import { calculateHaversineDistance } from '../utils/geo.js';
import { needsArrondissement } from '../utils/zone.js';

const BRAVE_URL = 'https://api.search.brave.com/res/v1/llm/context';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const RECHERCHE_ENTREPRISES_URL = 'https://recherche-entreprises.api.gouv.fr/search';
const RECHERCHE_NEAR_POINT_URL = 'https://recherche-entreprises.api.gouv.fr/near_point';
const GEO_COMMUNES_URL = 'https://geo.api.gouv.fr/communes';
const BAN_GEOCODE_URL = 'https://api-adresse.data.gouv.fr/search/';
const HUNTER_LOGO_BASE = 'https://logos.hunter.io';

const SCREENSHOT_CACHE_TTL_MS = 30 * 60 * 1000;
const LOOKUP_CACHE_TTL_MS = 10 * 60 * 1000;

/**
 * Lit une variable d'environnement depuis process.env ou le fichier .env à la racine.
 */
function resolveEnv(key) {
  if (process.env[key]) return process.env[key].trim();
  const moduleDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [path.resolve('.env'), path.resolve(moduleDir, '../../.env')];
  for (const envPath of candidates) {
    try {
      const content = readFileSync(envPath, 'utf-8');
      const regex = new RegExp(`^\\s*(?:export\\s+)?${key}\\s*=\\s*(.+?)\\s*$`, 'm');
      const match = content.match(regex);
      if (match?.[1]) {
        return match[1].trim().replace(/^['"]|['"]$/g, '');
      }
    } catch {
      // .env absent à cet emplacement
    }
  }
  return '';
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 100_000) {
        reject(new Error('Requête trop volumineuse.'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('JSON invalide.'));
      }
    });
    req.on('error', reject);
  });
}

/**
 * Extrait le nom de domaine nu (sans www.) depuis une URL.
 */
export function extractDomain(urlString) {
  if (!urlString || typeof urlString !== 'string') return '';
  try {
    const withProto = /^https?:\/\//i.test(urlString.trim())
      ? urlString.trim()
      : `https://${urlString.trim()}`;
    const parsed = new URL(withProto);
    if (!parsed.hostname || !parsed.hostname.includes('.')) return '';
    return parsed.hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return '';
  }
}

function normalizeHttpUrl(value) {
  if (!value || typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

function isSafeExternalUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.endsWith('.local')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Appelle l'API Brave LLM Context.
 */
export async function searchBrave(query, count = 10, { lat = 48.8847, lng = 2.2385 } = {}) {
  const apiKey = resolveEnv('BRAVE_API');
  if (!apiKey) {
    throw new Error('Clé BRAVE_API non configurée dans .env.');
  }

  const resp = await axios.get(BRAVE_URL, {
    params: {
      q: query,
      count,
      safesearch: 'strict',
      country: 'FR',
      'x-loc-lat': lat,
      'x-loc-long': lng,
    },
    headers: {
      Accept: 'application/json',
      'Accept-Encoding': 'gzip',
      'X-Subscription-Token': apiKey,
    },
    timeout: 15000,
  });

  return resp.data;
}

/**
 * Récupère le nom et le code INSEE de la commune (ou de l'arrondissement municipal
 * pour Paris, Lyon et Marseille) à partir des coordonnées GPS.
 */
async function resolveCommuneFromCoords(lat, lng) {
  try {
    const resp = await axios.get(GEO_COMMUNES_URL, {
      params: { lat, lon: lng, fields: 'nom,code,codesPostaux' },
      timeout: 5000,
    });
    const first = Array.isArray(resp.data) ? resp.data[0] : null;
    if (!first) return null;

    let code = first.code || '';
    let nom = first.nom || '';
    if (code && needsArrondissement(code)) {
      const arrResp = await axios
        .get(GEO_COMMUNES_URL, {
          params: { lat, lon: lng, fields: 'nom,code', type: 'arrondissement-municipal' },
          timeout: 5000,
        })
        .catch(() => null);
      const arr = Array.isArray(arrResp?.data) ? arrResp.data[0] : null;
      if (arr?.code) {
        code = arr.code;
        nom = arr.nom || nom;
      }
    }

    const postal = first.codesPostaux?.[0] || '';
    return {
      code,
      nom,
      label: postal ? `${nom} (${postal})` : nom,
    };
  } catch {
    return null;
  }
}

/**
 * Géocode un libellé de lieu (ville, quartier, adresse) via la BAN gratuite.
 */
async function geocodeLabel(label) {
  const cleaned = String(label || '').trim();
  if (cleaned.length < 3) return null;
  try {
    const resp = await axios.get(BAN_GEOCODE_URL, {
      params: { q: cleaned, limit: 1 },
      timeout: 5000,
    });
    const feat = resp.data?.features?.[0];
    const coords = feat?.geometry?.coordinates;
    if (!Array.isArray(coords) || coords.length < 2) return null;
    return { lat: Number(coords[1]), lng: Number(coords[0]) };
  } catch {
    return null;
  }
}

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Extrait tous les établissements ACTIFS d'une liste de résultats API Entreprises
 * et les score par pertinence de nom + proximité géographique.
 */
function pickBestActiveEstablishment(results, query, { lat, lng, codeCommune = '', sectorNaf = '' } = {}) {
  const tokens = normalizeText(query).split(' ').filter((t) => t.length >= 2);
  const sectorNafList = String(sectorNaf || '')
    .split(',')
    .map((n) => n.trim().toUpperCase())
    .filter(Boolean);
  const holdingNafs = new Set(['68.20B', '64.20Z', '70.10Z', '82.11Z']);
  const candidates = [];

  for (const item of results) {
    if (!item || item.etat_administratif === 'F') continue;

    const rawEtabs = [];
    if (Array.isArray(item.matching_etablissements)) {
      rawEtabs.push(...item.matching_etablissements);
    }
    if (item.siege) {
      rawEtabs.push(item.siege);
    }

    const seenSirets = new Set();
    for (const etab of rawEtabs) {
      if (!etab || etab.etat_administratif !== 'A') continue;
      const siret = etab.siret || '';
      if (!/^\d{14}$/.test(siret) || seenSirets.has(siret)) continue;
      seenSirets.add(siret);

      const displayName =
        etab.liste_enseignes?.[0] ||
        etab.nom_commercial ||
        etab.enseigne ||
        item.nom_complet ||
        '';
      const enseigneText = normalizeText(
        [
          ...(Array.isArray(etab.liste_enseignes) ? etab.liste_enseignes : []),
          etab.nom_commercial,
          etab.enseigne,
        ].join(' ')
      );
      const identityText = normalizeText(
        [
          displayName,
          enseigneText,
          item.nom_complet,
          item.nom_raison_sociale,
        ].join(' ')
      );
      const normDisplay = normalizeText(displayName);
      const normQuery = normalizeText(query);

      let nameHits = 0;
      for (const tok of tokens) {
        if (identityText.includes(tok)) nameHits += 1;
      }
      // Bonus quand c'est bien le nom d'enseigne local (liste_enseignes / nom_commercial)
      const matchesEnseigne =
        tokens.length > 0 && tokens.some((tok) => enseigneText.includes(tok));
      // Distingue un établissement local (magasin) du siège social administratif
      const isSiege = Boolean(
        etab.est_siege || (item.siege?.siret && etab.siret === item.siege.siret)
      );
      // Bonus fort quand le nom/enseigne commence par ou égale la recherche (évite un stand/resto dans une galerie)
      const exactNameScore =
        normDisplay === normQuery
          ? 3
          : normDisplay.startsWith(normQuery)
            ? 2
            : normDisplay.includes(normQuery)
              ? 1
              : 0;

      const eLat = etab.latitude ? Number(etab.latitude) : null;
      const eLng = etab.longitude ? Number(etab.longitude) : null;
      const distance =
        typeof eLat === 'number' &&
        typeof eLng === 'number' &&
        !Number.isNaN(eLat) &&
        !Number.isNaN(eLng)
          ? calculateHaversineDistance(lat, lng, eLat, eLng)
          : null;

      const sameCommune =
        codeCommune && etab.commune && String(etab.commune) === String(codeCommune);
      const naf = String(etab.activite_principale || item.activite_principale || '').toUpperCase();
      const matchesSector = sectorNafList.includes(naf);
      const isHolding = holdingNafs.has(naf);

      candidates.push({
        nom_entreprise: displayName || item.nom_complet || '',
        siret,
        siren: item.siren || siret.slice(0, 9),
        adresse: etab.geo_adresse || etab.adresse || '',
        code_naf: naf,
        etat_administratif: 'A',
        distance,
        nameHits,
        exactNameScore,
        matchesEnseigne,
        isSiege,
        sameCommune: Boolean(sameCommune),
        matchesSector,
        isHolding,
      });
    }
  }

  if (candidates.length === 0) return null;

  // On exige au moins un mot-clé correspondant au nom/enseigne (jamais un commerce sans rapport)
  if (tokens.length > 0) {
    const matching = candidates.filter((c) => c.nameHits > 0);
    if (matching.length === 0) return null;
    candidates.length = 0;
    candidates.push(...matching);
  }
  const pool = candidates;

  // 1. D'abord écarter les holdings / bailleurs immobiliers (ex: 68.20B) si de vrais commerces existent
  const operatingPool = pool.some((c) => !c.isHolding)
    ? pool.filter((c) => !c.isHolding)
    : pool;

  // 2. Ensuite, si de vrais établissements secondaires (non-sièges) existent dans la même commune,
  //    on les préfère au siège social administratif.
  const nonSiegeLocal = operatingPool.filter((c) => !c.isSiege && c.sameCommune);
  const finalPool =
    nonSiegeLocal.length > 0
      ? nonSiegeLocal
      : operatingPool;

  finalPool.sort((a, b) => {
    // 1. Même commune/arrondissement prioritaire
    if (a.sameCommune !== b.sameCommune) return a.sameCommune ? -1 : 1;
    // 2. Correspondance explicite sur le nom d'enseigne (magasin) avant la raison sociale
    if (a.matchesEnseigne !== b.matchesEnseigne) return a.matchesEnseigne ? -1 : 1;
    // 3. Correspondance directe sur le nom/enseigne (avant un stand dans la galerie)
    if (b.exactNameScore !== a.exactNameScore) return b.exactNameScore - a.exactNameScore;
    // 4. Plus de mots-clés correspondants
    if (b.nameHits !== a.nameHits) return b.nameHits - a.nameHits;
    // 5. Secteur NAF correspondant
    if (a.matchesSector !== b.matchesSector) return a.matchesSector ? -1 : 1;
    // 6. Établissement local avant siège administratif
    if (a.isSiege !== b.isSiege) return a.isSiege ? 1 : -1;
    // 7. Distance la plus proche du point ciblé
    const da = a.distance ?? 999_999_999;
    const db = b.distance ?? 999_999_999;
    return da - db;
  });

  const best = finalPool[0];
  return {
    nom_entreprise: best.nom_entreprise,
    siret: best.siret,
    siren: best.siren,
    adresse: best.adresse,
    code_naf: best.code_naf,
    etat_administratif: best.etat_administratif,
    distance: best.distance,
  };
}

/**
 * Vérifie qu'un SIRET proposé par l'IA/Brave existe réellement ET est actif.
 */
async function verifyActiveSiret(rawSiret) {
  const siret = String(rawSiret || '').replace(/\s+/g, '');
  if (!/^\d{14}$/.test(siret)) return null;
  try {
    const resp = await axios.get(RECHERCHE_ENTREPRISES_URL, {
      params: { q: siret, per_page: 1 },
      timeout: 6000,
    });
    const item = Array.isArray(resp.data?.results) ? resp.data.results[0] : null;
    if (!item || item.siren !== siret.slice(0, 9)) return null;
    const etab =
      item.matching_etablissements?.find((e) => e.siret === siret) ||
      (item.siege?.siret === siret ? item.siege : null);
    if (!etab || etab.etat_administratif !== 'A') return null;
    return {
      nom_entreprise: etab.liste_enseignes?.[0] || etab.nom_commercial || item.nom_complet || '',
      siret,
      siren: item.siren,
      adresse: etab.geo_adresse || etab.adresse || '',
      code_naf: etab.activite_principale || item.activite_principale || '',
      etat_administratif: 'A',
    };
  } catch {
    return null;
  }
}

/**
 * Cherche les infos officielles d'un établissement ACTIF (SIRET/SIREN/adresse/NAF)
 * via l'API publique gratuite recherche-entreprises.api.gouv.fr,
 * en combinant proximité GPS (/near_point) et recherche textuelle (/search).
 */
async function fetchOfficialHint(query, { lat, lng, codeCommune = '', sectorNaf = '' } = {}) {
  try {
    const searchParams = {
      q: query,
      etat_administratif: 'A',
      per_page: 10,
    };
    if (codeCommune) searchParams.code_commune = codeCommune;
    if (sectorNaf) searchParams.activite_principale = sectorNaf;

    const nearParams = {
      lat,
      long: lng,
      radius: 5,
      etat_administratif: 'A',
      per_page: 25,
    };
    if (sectorNaf) nearParams.activite_principale = sectorNaf;

    const [searchResp, nearResp] = await Promise.all([
      axios.get(RECHERCHE_ENTREPRISES_URL, { params: searchParams, timeout: 8000 }).catch(() => null),
      axios.get(RECHERCHE_NEAR_POINT_URL, { params: nearParams, timeout: 8000 }).catch(() => null),
    ]);

    const combinedResults = [
      ...(Array.isArray(nearResp?.data?.results) ? nearResp.data.results : []),
      ...(Array.isArray(searchResp?.data?.results) ? searchResp.data.results : []),
    ];

    let best = pickBestActiveEstablishment(combinedResults, query, { lat, lng, codeCommune, sectorNaf });

    // Si aucun résultat avec le filtre NAF/commune, retente /search sans filtre NAF mais garde le code commune si possible
    if (!best && (codeCommune || sectorNaf)) {
      const broadResp = await axios
        .get(RECHERCHE_ENTREPRISES_URL, {
          params: { q: query, etat_administratif: 'A', per_page: 20, ...(codeCommune ? { code_commune: codeCommune } : {}) },
          timeout: 8000,
        })
        .catch(() => null);
      const broadResults = Array.isArray(broadResp?.data?.results) ? broadResp.data.results : [];
      best = pickBestActiveEstablishment(broadResults, query, { lat, lng, codeCommune, sectorNaf });
    }

    return best;
  } catch {
    return null;
  }
}

function summarizeBraveSources(data) {
  const sources = data?.sources;
  if (!sources || typeof sources !== 'object') return [];
  return Object.entries(sources)
    .slice(0, 20)
    .map(([url, meta]) => ({
      url,
      title: meta?.title || '',
      hostname: meta?.hostname || '',
    }));
}

/**
 * Nettoie et valide une URL de réseau social afin de rejeter les posts individuels
 * (notamment les tweets /status/ de particuliers sur X) et ne garder que les comptes officiels.
 */
function sanitizeSocialUrl(rawUrl, network, brandNames = []) {
  const normalized = normalizeHttpUrl(rawUrl);
  if (!normalized) return '';
  let parsed;
  try {
    parsed = new URL(normalized);
  } catch {
    return '';
  }

  const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
  const pathname = parsed.pathname.replace(/\/+$/, '');
  const segments = pathname.split('/').filter(Boolean);

  if (network === 'x') {
    if (host !== 'x.com' && host !== 'twitter.com') return '';
    if (segments.length !== 1) return ''; // Rejette /user/status/..., /search, /i/..., etc.
    const handle = segments[0].toLowerCase();
    const blocked = new Set(['home', 'explore', 'search', 'hashtag', 'intent', 'share', 'i', 'settings', 'login', 'signup', 'tos', 'privacy']);
    if (blocked.has(handle)) return '';

    // Vérifie que le handle correspond au moins à un mot significatif de l'enseigne
    const brandTokens = brandNames
      .flatMap((n) => normalizeText(n).split(' '))
      .filter((t) => t.length >= 3);
    const normHandle = handle.replace(/[^a-z0-9]/g, '');
    if (brandTokens.length > 0 && !brandTokens.some((tok) => normHandle.includes(tok))) {
      return '';
    }
    return `https://x.com/${segments[0]}`;
  }

  if (network === 'instagram') {
    if (host !== 'instagram.com') return '';
    if (segments.length !== 1) return '';
    if (['p', 'reel', 'reels', 'stories', 'explore', 'accounts'].includes(segments[0].toLowerCase())) {
      return '';
    }
    return `https://www.instagram.com/${segments[0]}`;
  }

  if (network === 'tiktok') {
    if (!host.endsWith('tiktok.com')) return '';
    if (segments.length !== 1 || !segments[0].startsWith('@')) return '';
    return `https://www.tiktok.com/${segments[0]}`;
  }

  if (network === 'facebook') {
    if (!host.endsWith('facebook.com')) return '';
    if (/\/(posts|videos|watch|reel|photo|events|share)\b/i.test(pathname)) return '';
    return `${parsed.origin}${pathname}`;
  }

  return normalized;
}

function extractFallbackFromSources(query, generalSources, socialSources, officialHint) {
  const brandNames = [query, officialHint?.nom_entreprise].filter(Boolean);
  const findFirstValid = (arr, network) => {
    for (const s of arr) {
      const cleaned = sanitizeSocialUrl(s.url, network, brandNames);
      if (cleaned) return cleaned;
    }
    return '';
  };
  const skipSite = /(facebook|instagram|tiktok|twitter|x\.com|linkedin|youtube|societe\.com|pappers\.fr|verif\.com|pagesjaunes|wikipedia|annuaire-entreprises|data\.gouv\.fr|infogreffe|manageo|kompass|bodacc|yelp|tripadvisor|google\.)/i;
  const siteCandidate = generalSources.find((s) => !skipSite.test(s.url))?.url || '';

  return {
    nom_entreprise: officialHint?.nom_entreprise || query,
    siret: officialHint?.siret || '',
    siren: officialHint?.siren || '',
    adresse: officialHint?.adresse || '',
    code_naf: officialHint?.code_naf || '',
    site_entreprise: siteCandidate,
    facebook: findFirstValid(socialSources, 'facebook'),
    instagram: findFirstValid(socialSources, 'instagram'),
    x: findFirstValid(socialSources, 'x'),
    tiktok: findFirstValid(socialSources, 'tiktok'),
    description: '',
  };
}

/**
 * Interroge Brave Search + OpenRouter (DeepSeek) + API Entreprises pour
 * préremplir la fiche de validation d'une enseigne.
 */
export async function lookupBrandWithBrave({
  query,
  lat = 48.8847,
  lng = 2.2385,
  locationLabel = '',
  sectorName = '',
  sectorNaf = '',
}) {
  const trimmed = String(query || '').trim();
  if (trimmed.length < 2) {
    throw new Error('Veuillez saisir au moins 2 caractères pour rechercher une enseigne.');
  }

  // Si un libellé de lieu est fourni (ex: adresse tapée), on s'assure de cibler ses coordonnées exactes
  let searchLat = lat;
  let searchLng = lng;
  if (locationLabel) {
    const geocoded = await geocodeLabel(locationLabel);
    if (geocoded) {
      searchLat = geocoded.lat;
      searchLng = geocoded.lng;
    }
  }

  const commune = await resolveCommuneFromCoords(searchLat, searchLng);
  const resolvedLocation = String(locationLabel || commune?.label || '').trim();
  const resolvedSector = String(sectorName || '').trim();

  const braveIdentityQuery = [trimmed, resolvedSector, resolvedLocation, 'site officiel']
    .filter(Boolean)
    .join(' ');
  // Pour les réseaux sociaux (surtout X), on cherche le compte officiel de l'enseigne
  // sans le quartier/arrondissement pour éviter les tweets de particuliers parlant du magasin.
  const braveSocialQuery = `"${trimmed}" compte officiel (site:x.com OR site:instagram.com OR site:tiktok.com OR site:facebook.com)`;

  const [generalRes, socialRes, officialHint] = await Promise.all([
    searchBrave(braveIdentityQuery, 10, { lat: searchLat, lng: searchLng }),
    searchBrave(braveSocialQuery, 20, { lat: searchLat, lng: searchLng }).catch(() => ({ sources: {} })),
    fetchOfficialHint(trimmed, {
      lat: searchLat,
      lng: searchLng,
      codeCommune: commune?.code || '',
      sectorNaf,
    }),
  ]);

  const generalSources = summarizeBraveSources(generalRes);
  const socialSources = summarizeBraveSources(socialRes);

  const openRouterKey = resolveEnv('OPENROUTER_API_KEY');
  let extracted = null;
  let sourceMode = 'brave+openrouter';

  if (openRouterKey) {
    const prompt = `Tu es un assistant d'analyse d'entreprises françaises.
Analyse les résultats de recherche Brave pour l'enseigne suivante : "${trimmed}".
Localisation ciblée : "${resolvedLocation || 'France'}".
Secteur d'activité ciblé : "${resolvedSector || 'Non précisé'}" (NAF : "${sectorNaf || 'Non précisé'}").
Privilégie l'établissement correspondant à cette zone et à ce secteur.
Pour "site_entreprise", choisis UNIQUEMENT le site web commercial officiel de l'enseigne (ex: carrefour.fr ou la page officielle du magasin local), JAMAIS un annuaire légal (pappers, societe.com, annuaire-entreprises.data.gouv.fr, pagesjaunes, wikipedia) ni une page institutionnelle "/groupe" si le site commercial existe.
Pour "x", "instagram", "tiktok" et "facebook", retourne UNIQUEMENT l'URL du compte OFFICIEL de l'enseigne (ex: https://x.com/CarrefourFrance). REJETTE tout lien de tweet (/status/), de post individuel ou de compte d'un particulier qui parle simplement de l'enseigne. Laisse "" si aucun compte officiel n'est clairement identifiable.

Réponds UNIQUEMENT en JSON valide avec exactement ces clés (laisse une chaîne vide "" si introuvable, n'invente jamais de SIRET ou de lien) :
{
  "nom_entreprise": "",
  "siret": "",
  "siren": "",
  "adresse": "",
  "code_naf": "",
  "site_entreprise": "",
  "facebook": "",
  "instagram": "",
  "x": "",
  "tiktok": "",
  "description": ""
}

Données officielles de référence (API Recherche d'entreprises, si disponibles) :
${JSON.stringify(officialHint || {})}

Résultats Brave (site & identité) :
${JSON.stringify(generalSources)}

Résultats Brave (réseaux sociaux) :
${JSON.stringify(socialSources)}
`;

    try {
      const response = await axios.post(
        OPENROUTER_URL,
        {
          model: 'deepseek/deepseek-v4.1-flash-1017',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' },
          reasoning: { effort: 'medium' },
        },
        {
          headers: {
            Authorization: `Bearer ${openRouterKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 25000,
        }
      );

      const rawContent = response.data?.choices?.[0]?.message?.content;
      if (rawContent) {
        extracted = JSON.parse(rawContent);
      }
    } catch {
      sourceMode = 'brave+fallback';
    }
  } else {
    sourceMode = 'brave+fallback';
  }

  // Les champs légaux (SIRET, SIREN, adresse, NAF) viennent EXCLUSIVEMENT d'un établissement
  // ACTIF vérifié via l'API officielle recherche-entreprises.api.gouv.fr — jamais d'un LLM brut.
  const verifiedOfficial =
    officialHint || (extracted?.siret ? await verifyActiveSiret(extracted.siret) : null);

  const brandNames = [trimmed, verifiedOfficial?.nom_entreprise].filter(Boolean);
  const fallback = extractFallbackFromSources(trimmed, generalSources, socialSources, verifiedOfficial);
  const merged = {
    nom_entreprise: verifiedOfficial?.nom_entreprise || extracted?.nom_entreprise || fallback.nom_entreprise || trimmed,
    siret: verifiedOfficial?.siret || '',
    siren: verifiedOfficial?.siren || '',
    adresse: verifiedOfficial?.adresse || '',
    code_naf: verifiedOfficial?.code_naf || '',
    site_entreprise: normalizeHttpUrl(extracted?.site_entreprise || fallback.site_entreprise),
    facebook:
      sanitizeSocialUrl(extracted?.facebook, 'facebook', brandNames) || fallback.facebook,
    instagram:
      sanitizeSocialUrl(extracted?.instagram, 'instagram', brandNames) || fallback.instagram,
    x: sanitizeSocialUrl(extracted?.x, 'x', brandNames) || fallback.x,
    tiktok: sanitizeSocialUrl(extracted?.tiktok, 'tiktok', brandNames) || fallback.tiktok,
    description: extracted?.description || '',
  };

  const domain = extractDomain(merged.site_entreprise);
  const logoUrl = domain ? `${HUNTER_LOGO_BASE}/${domain}` : '';

  return {
    query: trimmed,
    location: resolvedLocation,
    sector: resolvedSector,
    sourceMode,
    data: merged,
    domain,
    logoUrl,
    hunterLogoProxyUrl: domain ? `/api/hunter-logo?domain=${encodeURIComponent(domain)}` : '',
    sources: [...generalSources.slice(0, 6), ...socialSources.slice(0, 4)],
  };
}

/**
 * Capture un screenshot PNG de la page d'accueil via Selenium WebDriver (Chrome headless).
 * Utilise la stratégie "eager" pour ne pas bloquer sur les trackers/scripts tiers,
 * et tente la racine du domaine en secours si l'URL complète échoue.
 */
export async function captureHomepageScreenshot(rawUrl) {
  const normalized = normalizeHttpUrl(rawUrl);
  if (!normalized || !isSafeExternalUrl(normalized)) {
    throw new Error('URL invalide ou non autorisée pour la capture d’écran.');
  }

  let originUrl = '';
  try {
    originUrl = new URL(normalized).origin + '/';
  } catch {
    originUrl = '';
  }

  const urlsToTry = originUrl && originUrl !== normalized ? [normalized, originUrl] : [normalized];
  let lastError = null;

  for (const targetUrl of urlsToTry) {
    const options = new chrome.Options();
    options.setPageLoadStrategy('eager');
    options.addArguments(
      '--headless=new',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--disable-extensions',
      '--disable-background-networking',
      '--disable-sync',
      '--ignore-certificate-errors',
      '--disable-blink-features=AutomationControlled',
      '--window-size=1280,800',
      '--hide-scrollbars',
      '--lang=fr-FR',
      '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
    );

    let driver = null;
    try {
      driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
      await driver.manage().setTimeouts({ pageLoad: 25000, script: 12000, implicit: 2000 });

      try {
        await driver.get(targetUrl);
      } catch (navErr) {
        const msg = String(navErr?.message || '');
        if (!/timeout|timed out/i.test(msg)) {
          throw navErr;
        }
      }

      // Attendre un bref instant que le DOM et les visuels initiaux soient peints
      await driver.executeScript('return document.readyState').catch(() => 'loading');
      await driver.sleep(1500);

      const base64Png = await driver.takeScreenshot();
      if (!base64Png || base64Png.length < 100) {
        throw new Error('La capture retournée par Chrome est vide.');
      }

      const currentUrl = await driver.getCurrentUrl().catch(() => targetUrl);
      const title = await driver.getTitle().catch(() => '');

      return {
        url: currentUrl,
        title,
        imageDataUrl: `data:image/png;base64,${base64Png}`,
        capturedAt: new Date().toISOString(),
      };
    } catch (err) {
      lastError = err;
    } finally {
      if (driver) {
        await driver.quit().catch(() => {});
      }
    }
  }

  throw new Error(
    `Capture impossible (${lastError?.message || 'le site bloque ou ne répond pas au navigateur headless'}).`
  );
}

/**
 * Crée le middleware Vite/Connect pour :
 *  - POST /api/brand-lookup
 *  - GET  /api/brand-screenshot?url=...
 *  - GET  /api/hunter-logo?domain=...
 */
export function createBrandMiddleware() {
  const lookupCache = new Map();
  const screenshotCache = new Map();
  const inFlightScreenshots = new Map();

  return async (req, res, next) => {
    const parsed = new URL(req.url || '/', 'http://localhost');
    const pathname = parsed.pathname;

    // 1. Lookup Brave + OpenRouter + Hunter Logo URL
    if (pathname === '/api/brand-lookup') {
      if (req.method !== 'POST') {
        return sendJson(res, 405, { error: 'Méthode non autorisée. Utilisez POST.' });
      }
      try {
        const body = await readJsonBody(req);
        const query = String(body.query || '').trim();
        const lat = Number.isFinite(Number(body.lat)) ? Number(body.lat) : 48.8847;
        const lng = Number.isFinite(Number(body.lng)) ? Number(body.lng) : 2.2385;
        const locationLabel = String(body.locationLabel || '').trim();
        const sectorName = String(body.sectorName || '').trim();
        const sectorNaf = String(body.sectorNaf || '').trim();
        const forceRefresh = Boolean(body.refresh);

        if (query.length < 2) {
          return sendJson(res, 400, { error: 'Veuillez saisir au moins 2 caractères.' });
        }

        const cacheKey = `${query.toLowerCase()}|${sectorNaf}|${locationLabel.toLowerCase()}|${lat.toFixed(3)},${lng.toFixed(3)}`;
        const cached = lookupCache.get(cacheKey);
        if (!forceRefresh && cached && Date.now() - cached.ts < LOOKUP_CACHE_TTL_MS) {
          return sendJson(res, 200, cached.payload);
        }

        const payload = await lookupBrandWithBrave({
          query,
          lat,
          lng,
          locationLabel,
          sectorName,
          sectorNaf,
        });
        lookupCache.set(cacheKey, { ts: Date.now(), payload });
        return sendJson(res, 200, payload);
      } catch (err) {
        return sendJson(res, 500, {
          error: err?.message || 'Erreur lors de la recherche Brave.',
        });
      }
    }

    // 2. Screenshot page d'accueil via Selenium WebDriver
    if (pathname === '/api/brand-screenshot') {
      const targetUrl = (parsed.searchParams.get('url') || '').trim();
      const forceRefresh = parsed.searchParams.get('refresh') === '1';

      if (!targetUrl) {
        return sendJson(res, 400, { error: 'Paramètre "url" requis.' });
      }

      const cached = screenshotCache.get(targetUrl);
      if (!forceRefresh && cached && Date.now() - cached.ts < SCREENSHOT_CACHE_TTL_MS) {
        return sendJson(res, 200, cached.payload);
      }

      try {
        let job = inFlightScreenshots.get(targetUrl);
        if (!job) {
          job = captureHomepageScreenshot(targetUrl).finally(() => {
            inFlightScreenshots.delete(targetUrl);
          });
          inFlightScreenshots.set(targetUrl, job);
        }
        const payload = await job;
        screenshotCache.set(targetUrl, { ts: Date.now(), payload });
        return sendJson(res, 200, payload);
      } catch (err) {
        return sendJson(res, 502, {
          error: err?.message || 'Impossible de capturer la page d’accueil avec Selenium.',
        });
      }
    }

    // 3. Proxy logo via Hunter Logo API (https://logos.hunter.io/{domain})
    if (pathname === '/api/hunter-logo') {
      const domain = extractDomain(parsed.searchParams.get('domain') || '');
      if (!domain) {
        return sendJson(res, 400, { error: 'Paramètre "domain" invalide.' });
      }

      try {
        const upstream = await fetch(`${HUNTER_LOGO_BASE}/${encodeURIComponent(domain)}`, {
          headers: { 'User-Agent': 'GeoConcurrence-Pro/1.0' },
        });
        if (!upstream.ok) {
          res.statusCode = upstream.status;
          res.end('Logo introuvable');
          return;
        }
        const contentType = upstream.headers.get('content-type') || 'image/png';
        const buffer = Buffer.from(await upstream.arrayBuffer());
        res.statusCode = 200;
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.end(buffer);
        return;
      } catch {
        res.statusCode = 502;
        res.end('Erreur proxy Hunter Logo');
        return;
      }
    }

    if (typeof next === 'function') next();
  };
}
