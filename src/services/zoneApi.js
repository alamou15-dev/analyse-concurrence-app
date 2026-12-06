import axios from 'axios';
import {
  pickCommuneForSearch,
  needsArrondissement,
  computeInhabitantsPerCompetitor,
  isoDateYearsBefore,
  parisIsoDate,
  extractRecentClosures,
  countActiveEstablishments,
} from '../utils/zone.js';
import { toApiError } from './entreprisesApi.js';

const GEO_URL = 'https://geo.api.gouv.fr/communes';
const SEARCH_URL = 'https://recherche-entreprises.api.gouv.fr/search';

// L'API Recherche d'entreprises accepte au plus 7 requêtes/s par IP :
// on espace les pages de 170 ms (≈ 6 requêtes/s max) et on plafonne à 60 pages
// (1 500 entreprises, ≈ 15 s) ; au-delà, le résultat est annoncé comme partiel.
const DEFAULT_DELAY_MS = 170;
export const DEFAULT_MAX_PAGES = 60;
const PER_PAGE = 25;

const abortError = () => Object.assign(new Error('aborted'), { name: 'AbortError' });

export const wait = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(abortError());
    if (ms <= 0) return resolve();
    const onAbort = () => {
      clearTimeout(t);
      reject(abortError());
    };
    const t = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });

const MAX_RETRIES_429 = 2;

/** GET avec nouvelle tentative sur HTTP 429 (attente = Retry-After, plafonnée à 10 s). */
async function getWithRetry(url, config, { retryDelayMs = 2000 } = {}) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await axios.get(url, config);
    } catch (err) {
      const status = err?.response?.status;
      if (status !== 429 || attempt >= MAX_RETRIES_429) throw err;
      const retryAfter = Number(err.response.headers?.['retry-after']);
      const delay = Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter, 10) * 1000 : retryDelayMs;
      await wait(delay, config.signal);
    }
  }
}

/**
 * Commune (ou arrondissement pour Paris/Lyon/Marseille) contenant le point,
 * avec sa population municipale (geo.api.gouv.fr, données INSEE).
 */
export async function fetchCommuneAtPoint({ lat, lng, signal }) {
  try {
    const fields = 'nom,code,population';
    const res = await axios.get(GEO_URL, { params: { lat, lon: lng, fields }, signal });
    const communes = Array.isArray(res.data) ? res.data : [];
    let arrondissements = [];
    if (communes[0] && needsArrondissement(communes[0].code)) {
      const arr = await axios.get(GEO_URL, {
        params: { lat, lon: lng, fields, type: 'arrondissement-municipal' },
        signal,
      });
      arrondissements = Array.isArray(arr.data) ? arr.data : [];
    }
    return pickCommuneForSearch(communes, arrondissements);
  } catch (err) {
    throw toApiError(err, 'API Découpage administratif (geo.api.gouv.fr)');
  }
}

/**
 * Parcourt /search filtré par commune (code_commune) et secteur (activite_principale),
 * SANS filtre d'état : on obtient les entreprises actives ET cessées, avec leurs
 * établissements situés dans la commune (ouverts et fermés). Une seule lecture sert à :
 *  - compter les établissements ouverts → ratio habitants / concurrent ;
 *  - lister les établissements fermés ces `years` dernières années.
 * L'API ne propose ni filtre par date de fermeture ni tri : il faut lire toutes les pages.
 */
export async function fetchZoneInsights({
  commune,
  naf,
  now = new Date(),
  years = 3,
  maxPages = DEFAULT_MAX_PAGES,
  delayMs = DEFAULT_DELAY_MS,
  signal,
  onProgress,
  retryDelayMs = 2000,
}) {
  const sinceIso = isoDateYearsBefore(now, years);
  const todayIso = parisIsoDate(now);
  const all = [];
  let totalPages = 1;
  let totalCompanies = 0;

  try {
    for (let page = 1; page <= Math.min(totalPages, maxPages); page += 1) {
      if (page > 1) await wait(delayMs, signal);
      const res = await getWithRetry(
        SEARCH_URL,
        { params: { code_commune: commune.code, activite_principale: naf, per_page: PER_PAGE, page }, signal },
        { retryDelayMs }
      );
      const results = Array.isArray(res.data?.results) ? res.data.results : [];
      totalPages = Number(res.data?.total_pages ?? 1) || 1;
      totalCompanies = Number(res.data?.total_results ?? 0);
      all.push(...results);
      onProgress?.({ page, totalPages: Math.min(totalPages, maxPages) });
    }
  } catch (err) {
    if (err?.name === 'AbortError' || err?.name === 'CanceledError') throw err;
    throw toApiError(err, 'API Recherche d’entreprises');
  }

  const complete = totalPages <= maxPages;
  const competitors = countActiveEstablishments(all, commune.code);
  const items = extractRecentClosures(all, { codeCommune: commune.code, sinceIso, todayIso });
  return {
    ratio: {
      competitors,
      population: commune.population ?? null,
      inhabitantsPerCompetitor: computeInhabitantsPerCompetitor(commune.population, competitors),
      complete,
    },
    closures: {
      items,
      count: items.length,
      sinceIso,
      years,
      scannedCompanies: all.length,
      totalCompanies,
      complete,
    },
  };
}
