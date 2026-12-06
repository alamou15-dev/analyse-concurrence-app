import { describe, it, expect } from 'vitest';
import {
  computeInhabitantsPerCompetitor,
  isoDateYearsBefore,
  extractRecentClosures,
  pickCommuneForSearch,
  countActiveEstablishments,
} from '../src/utils/zone.js';

describe('computeInhabitantsPerCompetitor', () => {
  it('divise la population par le nombre de concurrents et arrondit', () => {
    expect(computeInhabitantsPerCompetitor(44002, 300)).toBe(147);
    expect(computeInhabitantsPerCompetitor(1000, 3)).toBe(333);
  });
  it('renvoie null sans concurrent ou sans population valide (pas de division par zéro)', () => {
    expect(computeInhabitantsPerCompetitor(44002, 0)).toBeNull();
    expect(computeInhabitantsPerCompetitor(null, 10)).toBeNull();
    expect(computeInhabitantsPerCompetitor(0, 10)).toBeNull();
    expect(computeInhabitantsPerCompetitor(Number.NaN, 10)).toBeNull();
  });
});

describe('isoDateYearsBefore', () => {
  it('recule de N années au jour près', () => {
    expect(isoDateYearsBefore(new Date('2026-12-04T10:00:00Z'), 3)).toBe('2023-12-04');
  });
  it('utilise le jour calendaire de Paris (23 h 30 UTC = lendemain à Paris)', () => {
    expect(isoDateYearsBefore(new Date('2026-12-04T23:30:00Z'), 3)).toBe('2023-12-05');
  });
});

describe('pickCommuneForSearch', () => {
  it('garde la commune quand ce n’est pas Paris/Lyon/Marseille', () => {
    const r = pickCommuneForSearch([{ nom: 'Puteaux', code: '92062', population: 44002 }], []);
    expect(r).toEqual({ nom: 'Puteaux', code: '92062', population: 44002, isArrondissement: false });
  });
  it('remplace Paris par son arrondissement (les établissements y sont codés 751xx)', () => {
    const r = pickCommuneForSearch(
      [{ nom: 'Paris', code: '75056', population: 2103778 }],
      [{ nom: 'Paris 8e Arrondissement', code: '75108', population: 35317 }]
    );
    expect(r).toEqual({ nom: 'Paris 8e Arrondissement', code: '75108', population: 35317, isArrondissement: true });
  });
  it('renvoie null quand le point n’est dans aucune commune', () => {
    expect(pickCommuneForSearch([], [])).toBeNull();
  });
});

const unit = (over) => ({
  siren: '111111111',
  nom_complet: 'RESTO TEST',
  etat_administratif: 'C',
  date_fermeture: '2025-04-04',
  activite_principale: '56.10A',
  matching_etablissements: [],
  ...over,
});
const etab = (over) => ({
  siret: '11111111100011',
  commune: '92062',
  etat_administratif: 'F',
  date_fermeture: '2025-04-04',
  adresse: '1 RUE TEST 92800 PUTEAUX',
  activite_principale: '56.10A',
  ...over,
});

describe('extractRecentClosures', () => {
  const opts = { codeCommune: '92062', sinceIso: '2023-12-04', todayIso: '2026-12-04' };

  it('garde un établissement fermé dans la commune depuis la date limite', () => {
    const list = extractRecentClosures([unit({ matching_etablissements: [etab()] })], opts);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ siret: '11111111100011', dateFermeture: '2025-04-04', name: 'RESTO TEST' });
  });

  it('écarte les fermetures trop anciennes, futures, hors commune ou encore ouvertes', () => {
    const list = extractRecentClosures([
      unit({ matching_etablissements: [etab({ date_fermeture: '2023-12-03' })] }),
      unit({ siren: '2', matching_etablissements: [etab({ siret: '2', date_fermeture: '2027-01-01' })] }),
      unit({ siren: '3', matching_etablissements: [etab({ siret: '3', commune: '92026' })] }),
      unit({ siren: '4', matching_etablissements: [etab({ siret: '4', etat_administratif: 'A', date_fermeture: null })] }),
    ], opts);
    expect(list).toEqual([]);
  });

  it('inclut la borne de début (exactement 3 ans)', () => {
    const list = extractRecentClosures([unit({ matching_etablissements: [etab({ date_fermeture: '2023-12-04' })] })], opts);
    expect(list).toHaveLength(1);
  });

  it('dédoublonne par SIRET et trie du plus récent au plus ancien', () => {
    const a = unit({ matching_etablissements: [etab({ siret: 'A', date_fermeture: '2024-01-10' })] });
    const b = unit({ siren: '9', matching_etablissements: [etab({ siret: 'B', date_fermeture: '2026-05-13' }), etab({ siret: 'A', date_fermeture: '2024-01-10' })] });
    const list = extractRecentClosures([a, b], opts);
    expect(list.map((c) => c.siret)).toEqual(['B', 'A']);
  });

  it('préfère l’enseigne au nom légal quand elle existe', () => {
    const list = extractRecentClosures([unit({ matching_etablissements: [etab({ liste_enseignes: ['CHEZ TOTO'] })] })], opts);
    expect(list[0].name).toBe('CHEZ TOTO');
  });

  it('tolère une réponse vide ou mal formée', () => {
    expect(extractRecentClosures(undefined, opts)).toEqual([]);
    expect(extractRecentClosures([{ siren: 'x' }], opts)).toEqual([]);
  });
});

describe('countActiveEstablishments', () => {
  it('compte les établissements OUVERTS situés dans la commune, sans doublon', () => {
    const results = [
      unit({ etat_administratif: 'A', matching_etablissements: [etab({ siret: 'A1', etat_administratif: 'A', date_fermeture: null }), etab({ siret: 'A2', etat_administratif: 'A', date_fermeture: null })] }),
      unit({ siren: '2', etat_administratif: 'A', matching_etablissements: [etab({ siret: 'A1', etat_administratif: 'A', date_fermeture: null })] }),
    ];
    expect(countActiveEstablishments(results, '92062')).toBe(2);
  });
  it('ignore les établissements fermés, hors commune ou d’entreprises cessées', () => {
    const results = [
      unit({ etat_administratif: 'A', matching_etablissements: [etab({ siret: 'F1' })] }),
      unit({ siren: '2', etat_administratif: 'A', matching_etablissements: [etab({ siret: 'X1', etat_administratif: 'A', commune: '92026', date_fermeture: null })] }),
      unit({ siren: '3', etat_administratif: 'C', matching_etablissements: [etab({ siret: 'C1', etat_administratif: 'A', date_fermeture: null })] }),
    ];
    expect(countActiveEstablishments(results, '92062')).toBe(0);
  });
  it('tolère une réponse vide', () => {
    expect(countActiveEstablishments(undefined, '92062')).toBe(0);
  });
});

describe('extractRecentClosures — sites fermés d’entreprises encore actives', () => {
  it('compte aussi le site fermé d’une chaîne toujours active', () => {
    const list = extractRecentClosures([
      unit({ etat_administratif: 'A', date_fermeture: null, matching_etablissements: [etab({ siret: 'CHAINE1', date_fermeture: '2024-06-18' })] }),
    ], { codeCommune: '92062', sinceIso: '2023-12-04', todayIso: '2026-12-04' });
    expect(list.map((c) => c.siret)).toEqual(['CHAINE1']);
  });
});
