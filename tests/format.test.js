import { describe, it, expect } from 'vitest';
import { formatDensity } from '../src/utils/geo.js';

const sansEspacesFines = (s) => s.replace(/[\u202f\u00a0]/g, ' ');

describe('formatDensity — un seul format français (défaut : « 20.4 » sur téléphone, « 20,4 » sur ordinateur)', () => {
  it('écrit la densité avec une virgule décimale et un chiffre après la virgule', () => {
    expect(formatDensity(64 / Math.PI)).toBe('20,4');
    expect(formatDensity(8)).toBe('8,0');
    expect(formatDensity(0)).toBe('0,0');
  });

  it('sépare les milliers à la française', () => {
    expect(sansEspacesFines(formatDensity(1234.56))).toBe('1 234,6');
  });

  it('renvoie un tiret pour une valeur non numérique', () => {
    expect(formatDensity(NaN)).toBe('—');
    expect(formatDensity(undefined)).toBe('—');
  });
});
