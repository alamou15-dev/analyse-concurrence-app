import { describe, it, expect } from 'vitest';
import { explainThreatScore, computeThreatScore, THREAT_THRESHOLDS } from '../src/utils/threat.js';

const NOW = new Date('2026-12-04T12:00:00Z');

describe('explainThreatScore — proximité', () => {
  it('donne 3 points à 400 m ou moins (borne incluse)', () => {
    expect(explainThreatScore({ distance: 400, trancheEffectif: 'NN', now: NOW }).criteria.proximity.points).toBe(3);
    expect(explainThreatScore({ distance: 0, trancheEffectif: 'NN', now: NOW }).criteria.proximity.points).toBe(3);
  });
  it('donne 2 points entre 401 m et 1 000 m', () => {
    expect(explainThreatScore({ distance: 401, now: NOW }).criteria.proximity.points).toBe(2);
    expect(explainThreatScore({ distance: 1000, now: NOW }).criteria.proximity.points).toBe(2);
  });
  it('donne 1 point au-delà de 1 000 m', () => {
    expect(explainThreatScore({ distance: 1001, now: NOW }).criteria.proximity.points).toBe(1);
  });
  it("donne le minimum (1 point) quand la distance est inconnue, sans l'inventer", () => {
    const r = explainThreatScore({ distance: null, now: NOW });
    expect(r.criteria.proximity.points).toBe(1);
    expect(r.criteria.proximity.label).toMatch(/inconnue/i);
  });
});

describe('explainThreatScore — effectif', () => {
  it.each([
    ['NN', 1], [undefined, 1], ['00', 1], ['01', 1],
    ['02', 2], ['03', 2],
    ['11', 3], ['12', 3], ['22', 3],
  ])('tranche %s → %i point(s)', (code, pts) => {
    expect(explainThreatScore({ distance: 2000, trancheEffectif: code, now: NOW }).criteria.workforce.points).toBe(pts);
  });
});

describe('explainThreatScore — ancienneté', () => {
  it('donne 2 points à 5 ans ou plus', () => {
    expect(explainThreatScore({ distance: 2000, dateCreation: '2021-06-01', now: NOW }).criteria.seniority.points).toBe(2);
  });
  it('donne 1 point entre 2 et 4 ans', () => {
    expect(explainThreatScore({ distance: 2000, dateCreation: '2024-01-15', now: NOW }).criteria.seniority.points).toBe(1);
    expect(explainThreatScore({ distance: 2000, dateCreation: '2022-01-15', now: NOW }).criteria.seniority.points).toBe(1);
  });
  it('donne 0 point à moins de 2 ans ou date absente', () => {
    expect(explainThreatScore({ distance: 2000, dateCreation: '2026-02-01', now: NOW }).criteria.seniority.points).toBe(0);
    expect(explainThreatScore({ distance: 2000, dateCreation: '', now: NOW }).criteria.seniority.points).toBe(0);
    expect(explainThreatScore({ distance: 2000, dateCreation: 'n/a', now: NOW }).criteria.seniority.points).toBe(0);
  });
});

describe('explainThreatScore — total et niveau', () => {
  it('additionne les trois critères (maximum 8)', () => {
    const r = explainThreatScore({ distance: 100, trancheEffectif: '12', dateCreation: '2010-01-01', now: NOW });
    expect(r.total).toBe(8);
    expect(r.max).toBe(8);
    expect(r.level).toBe('Élevé');
  });
  it('respecte les seuils : ≥ 6 Élevé, ≥ 4 Modéré, sinon Faible', () => {
    expect(THREAT_THRESHOLDS).toEqual({ high: 6, medium: 4 });
    // 2 (600 m) + 2 (3-5 sal.) + 2 (ancien) = 6
    expect(explainThreatScore({ distance: 600, trancheEffectif: '02', dateCreation: '2015-01-01', now: NOW }).level).toBe('Élevé');
    // 2 + 1 + 2 = 5
    expect(explainThreatScore({ distance: 600, trancheEffectif: 'NN', dateCreation: '2015-01-01', now: NOW }).level).toBe('Modéré');
    // 1 + 1 + 2 = 4
    expect(explainThreatScore({ distance: 3000, trancheEffectif: '00', dateCreation: '2015-01-01', now: NOW }).level).toBe('Modéré');
    // 1 + 1 + 1 = 3
    expect(explainThreatScore({ distance: 3000, trancheEffectif: '00', dateCreation: '2024-01-01', now: NOW }).level).toBe('Faible');
  });
  it('computeThreatScore renvoie le même niveau que explainThreatScore', () => {
    const input = { distance: 350, trancheEffectif: '03', dateCreation: '2025-03-01', now: NOW };
    expect(computeThreatScore(input)).toBe(explainThreatScore(input).level);
  });
});
