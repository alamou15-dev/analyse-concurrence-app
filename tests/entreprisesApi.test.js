import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('axios', () => {
  const get = vi.fn();
  return { default: { get, isCancel: (e) => e?.__cancel === true } };
});

const axios = (await import('axios')).default;
const { fetchNearbyCompetitors, matchOsmWithInsee, ApiUnavailableError } = await import('../src/services/entreprisesApi.js');
const { fetchZoneInsights, fetchCommuneAtPoint } = await import('../src/services/zoneApi.js');

const base = { lat: 48.8847, lng: 2.2385, radiusMeters: 1000, sectorId: 'restauration' };

beforeEach(() => axios.get.mockReset());

describe('fetchNearbyCompetitors — plus de données inventées', () => {
  it('renvoie uniquement les établissements actifs de l’API', async () => {
    axios.get.mockResolvedValueOnce({
      data: {
        total_results: 1,
        total_pages: 1,
        results: [{
          siren: '123456789',
          nom_complet: 'VRAI RESTO',
          matching_etablissements: [{ siret: '12345678900011', etat_administratif: 'A', latitude: '48.885', longitude: '2.239', tranche_effectif_salarie: '01', date_creation: '2020-01-01' }],
        }],
      },
    });
    const r = await fetchNearbyCompetitors(base);
    expect(r.places).toHaveLength(1);
    expect(r.places[0].siret).toBe('12345678900011');
    expect(r).not.toHaveProperty('isFallback', true);
  });

  it('lève ApiUnavailableError (réseau) au lieu de renvoyer de faux concurrents', async () => {
    axios.get.mockRejectedValueOnce(Object.assign(new Error('Network Error'), { code: 'ERR_NETWORK' }));
    const p = fetchNearbyCompetitors(base);
    await expect(p).rejects.toBeInstanceOf(ApiUnavailableError);
    await expect(p).rejects.toMatchObject({ isRateLimit: false });
  });

  it('signale le quota 429 et le délai Retry-After', async () => {
    axios.get.mockRejectedValueOnce({ response: { status: 429, headers: { 'retry-after': '12' } } });
    await expect(fetchNearbyCompetitors(base)).rejects.toMatchObject({ isRateLimit: true, retryAfterSeconds: 12 });
  });

  it('ne présente pas un bug de code comme une panne réseau', async () => {
    const { toApiError } = await import('../src/services/entreprisesApi.js');
    const bug = new TypeError('x is undefined');
    expect(toApiError(bug)).toBe(bug);
  });

  it('laisse passer une annulation (AbortController) sans la transformer en panne', async () => {
    const cancel = { __cancel: true, name: 'CanceledError' };
    axios.get.mockRejectedValueOnce(cancel);
    await expect(fetchNearbyCompetitors(base)).rejects.toBe(cancel);
  });
});

describe('zoneApi — commune, ratio, fermetures', () => {
  it('fetchCommuneAtPoint interroge geo.api.gouv.fr par coordonnées', async () => {
    axios.get.mockResolvedValueOnce({ data: [{ nom: 'Puteaux', code: '92062', population: 44002 }] });
    const c = await fetchCommuneAtPoint({ lat: 48.8847, lng: 2.2385 });
    expect(axios.get.mock.calls[0][0]).toBe('https://geo.api.gouv.fr/communes');
    expect(axios.get.mock.calls[0][1].params).toMatchObject({ lat: 48.8847, lon: 2.2385, fields: 'nom,code,population' });
    expect(c).toMatchObject({ code: '92062', population: 44002 });
  });

  const page = (n, totalPages, results) => ({ data: { total_results: totalPages * 25, total_pages: totalPages, page: n, results } });
  const open = (siret) => ({ siret, commune: '92062', etat_administratif: 'A', date_fermeture: null });
  const closed = (siret, date) => ({ siret, commune: '92062', etat_administratif: 'F', date_fermeture: date });

  it('fetchZoneInsights parcourt toutes les pages de /search (commune + NAF, actives et cessées)', async () => {
    axios.get
      .mockResolvedValueOnce(page(1, 2, [{ siren: '1', etat_administratif: 'A', matching_etablissements: [open('O1'), open('O2'), closed('F1', '2025-01-01')] }]))
      .mockResolvedValueOnce(page(2, 2, [{ siren: '2', etat_administratif: 'C', matching_etablissements: [closed('F2', '2019-01-01')] }]));
    const progress = [];
    const r = await fetchZoneInsights({
      commune: { code: '92062', population: 44000 }, naf: '56.10A,56.10C', now: new Date('2026-12-04'), delayMs: 0,
      onProgress: (p) => progress.push(p),
    });
    expect(axios.get).toHaveBeenCalledTimes(2);
    const [url, { params }] = axios.get.mock.calls[0];
    expect(url).toBe('https://recherche-entreprises.api.gouv.fr/search');
    expect(params).toMatchObject({ code_commune: '92062', activite_principale: '56.10A,56.10C', per_page: 25, page: 1 });
    expect(params).not.toHaveProperty('etat_administratif');
    expect(r.ratio).toEqual({ competitors: 2, population: 44000, inhabitantsPerCompetitor: 22000, complete: true });
    expect(r.closures).toMatchObject({ count: 1, complete: true, sinceIso: '2023-12-04', years: 3, scannedCompanies: 2, totalCompanies: 50 });
    expect(r.closures.items[0].siret).toBe('F1');
    expect(progress.at(-1)).toEqual({ page: 2, totalPages: 2 });
  });

  it('fetchZoneInsights signale un résultat partiel quand le plafond de pages est atteint', async () => {
    axios.get.mockResolvedValue(page(1, 40, []));
    const r = await fetchZoneInsights({ commune: { code: '75108', population: 35000 }, naf: '56.10A', now: new Date('2026-12-04'), maxPages: 3, delayMs: 0 });
    expect(axios.get).toHaveBeenCalledTimes(3);
    expect(r.ratio.complete).toBe(false);
    expect(r.closures.complete).toBe(false);
  });

  it('fetchZoneInsights réessaie après un 429 puis continue', async () => {
    axios.get
      .mockRejectedValueOnce({ response: { status: 429, headers: { 'retry-after': '0' } } })
      .mockResolvedValueOnce(page(1, 1, [{ siren: '1', etat_administratif: 'A', matching_etablissements: [open('O1')] }]));
    const r = await fetchZoneInsights({ commune: { code: '92062', population: 100 }, naf: '56.10A', delayMs: 0, retryDelayMs: 0 });
    expect(axios.get).toHaveBeenCalledTimes(2);
    expect(r.ratio.competitors).toBe(1);
  });

  it('fetchZoneInsights abandonne après 3 refus 429 avec une ApiUnavailableError', async () => {
    const r429 = () => ({ response: { status: 429, headers: {} } });
    axios.get.mockRejectedValueOnce(r429()).mockRejectedValueOnce(r429()).mockRejectedValueOnce(r429());
    const err = await fetchZoneInsights({ commune: { code: '92062', population: 1 }, naf: '56.10A', delayMs: 0, retryDelayMs: 0 })
      .then(() => null, (e) => e);
    expect(err).toBeInstanceOf(ApiUnavailableError);
    expect(err.isRateLimit).toBe(true);
    expect(axios.get).toHaveBeenCalledTimes(3);
  });

  it('matchOsmWithInsee associe un établissement INSEE au POI OpenStreetMap proche', () => {
    const inseePlaces = [
      {
        id: '1',
        siret: '83451047100024',
        name: 'LE 80/14',
        address: '34 BOULEVARD DE NESLES 77420 CHAMPS-SUR-MARNE',
        category: '56.10C',
        lat: 48.842,
        lng: 2.587,
      },
    ];
    const osmPlaces = [
      {
        osmId: 'node/123',
        osmName: "L'Arizona",
        address: '34 Boulevard de Nesles 77420 Champs-sur-Marne',
        lat: 48.84205,
        lng: 2.58705,
        osmWebsite: 'https://larizona-77.fr',
        osmPhone: '+33123456789',
        osmOpeningHours: 'Mo-Su 11:00-23:00',
      },
    ];

    const merged = matchOsmWithInsee(inseePlaces, osmPlaces);
    expect(merged).toHaveLength(1);
    expect(merged[0].nafLabel).toBe('Restauration de type rapide');
    expect(merged[0].osm?.osmName).toBe("L'Arizona");
    expect(merged[0].osm?.osmWebsite).toBe('https://larizona-77.fr');
  });
});
