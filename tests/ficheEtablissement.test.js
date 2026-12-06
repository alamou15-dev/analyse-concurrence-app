import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('axios', () => {
  const get = vi.fn();
  return { default: { get, isCancel: (e) => e?.__cancel === true } };
});

const axios = (await import('axios')).default;
const { fetchCompanyDetails } = await import('../src/services/entreprisesApi.js');

// Réponses réelles simplifiées de /search (relevées le 2026-12-04) : le Starbucks de La Défense
// (SIRET 44533010300034) appartient à CAFE SIRENE FRANCE, dont le siège est à Paris 15e.
const SIEGE = { siret: '44533010301073', adresse: '83-85 83 RUE SAINT-CHARLES 75015 PARIS', date_creation: '2022-11-07', etat_administratif: 'A', latitude: '48.847111349', longitude: '2.2861523295', activite_principale: '82.11Z', tranche_effectif_salarie: '22' };
const DEFENSE = { siret: '44533010300034', adresse: '5 A 7 5 PLACE DE LA DEFENSE 92400 COURBEVOIE', date_creation: '2003-12-15', etat_administratif: 'A', latitude: '48.891693461', longitude: '2.2411277166', activite_principale: '56.10C', tranche_effectif_salarie: '11' };
const entreprise = (matching) => ({
  data: {
    results: [{
      siren: '445330103',
      nom_complet: 'CAFE SIRENE FRANCE (STARBUCKS COFFEE)',
      nom_raison_sociale: 'CAFE SIRENE FRANCE',
      siege: SIEGE,
      matching_etablissements: matching,
      nombre_etablissements: 150,
      nombre_etablissements_ouverts: 118,
    }],
  },
});

// Accolades : une fonction renvoyée par beforeEach serait rappelée par vitest comme « nettoyage ».
beforeEach(() => {
  axios.get.mockReset();
});

describe('fetchCompanyDetails — fiche de l’établissement demandé (défaut : retombait sur le siège)', () => {
  it('affiche l’établissement demandé par son SIRET (adresse, SIRET et date de création), pas le siège', async () => {
    // Comme l'API réelle : chercher par SIREN ne renvoie pas l'établissement, chercher par SIRET le renvoie.
    axios.get.mockImplementation(async (_url, { params }) => (params.q === DEFENSE.siret ? entreprise([DEFENSE]) : entreprise([])));
    const c = await fetchCompanyDetails({ siren: '445330103', siret: DEFENSE.siret });
    expect(c.siret).toBe('44533010300034');
    expect(c.adresse).toBe('5 A 7 5 PLACE DE LA DEFENSE 92400 COURBEVOIE');
    expect(c.dateCreation).toBe('2003-12-15');
    expect(c.lat).toBeCloseTo(48.8917, 3);
    expect(c.siegeAdresse).toBe('83-85 83 RUE SAINT-CHARLES 75015 PARIS');
    expect(c.etablissementIntrouvable).toBe(false);
  });

  it('établissement introuvable : le signale et affiche le siège comme tel', async () => {
    axios.get.mockResolvedValue(entreprise([]));
    const c = await fetchCompanyDetails({ siren: '445330103', siret: '44533010399999' });
    expect(c.etablissementIntrouvable).toBe(true);
    expect(c.siretDemande).toBe('44533010399999');
    expect(c.siret).toBe('44533010301073');
    expect(c.adresse).toBe('83-85 83 RUE SAINT-CHARLES 75015 PARIS');
  });

  it('sans SIRET demandé : affiche le siège sans alerte', async () => {
    axios.get.mockResolvedValue(entreprise([]));
    const c = await fetchCompanyDetails({ siren: '445330103', siret: '' });
    expect(c.etablissementIntrouvable).toBe(false);
    expect(c.siret).toBe('44533010301073');
  });

  it('repli par SIREN : refuse une autre entreprise renvoyée par l’API (pas de siège d’une autre société)', async () => {
    const autre = { data: { results: [{ siren: '999999999', nom_complet: 'AUTRE SOCIETE', siege: { siret: '99999999900011', adresse: 'AILLEURS' }, matching_etablissements: [] }] } };
    axios.get.mockResolvedValue(autre);
    await expect(fetchCompanyDetails({ siren: '445330103', siret: '44533010300034' })).rejects.toThrow('Entreprise introuvable');
  });
});
