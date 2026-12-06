import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchCommuneAtPoint, fetchZoneInsights, wait } from '../services/zoneApi.js';

const isAbort = (err) => err?.name === 'AbortError' || err?.name === 'CanceledError';
const sleep = wait;

const INITIAL = {
  commune: null,
  ratio: null,
  ratioStatus: 'idle',
  ratioError: null,
  closures: null,
  closuresStatus: 'idle',
  closuresError: null,
  progress: null,
};

/**
 * Charge, pour le point et le secteur choisis : la commune (population INSEE),
 * le ratio habitants / concurrent et les fermetures récentes (une seule lecture
 * paginée de l'API, avec progression).
 * Démarre après les requêtes de concurrents (délai) pour rester sous la limite
 * de 7 requêtes/s de l'API, et met en cache par commune + secteur
 * (changer de rayon ne relance rien).
 */
export default function useZoneInsights({ lat, lng, naf, delayMs = 900 }) {
  const [state, setState] = useState(INITIAL);
  const [reloadKey, setReloadKey] = useState(0);
  const cache = useRef(new Map());

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    // Nouveau point / secteur : on n'affiche plus l'ancienne commune pendant l'attente.
    setState({ ...INITIAL, ratioStatus: 'loading', closuresStatus: 'loading' });

    (async () => {
      try {
        await sleep(delayMs, signal);

        let commune;
        try {
          commune = await fetchCommuneAtPoint({ lat, lng, signal });
        } catch (err) {
          if (isAbort(err)) return;
          setState({ ...INITIAL, ratioStatus: 'error', ratioError: err, closuresStatus: 'error', closuresError: err });
          return;
        }
        if (!commune) {
          setState({ ...INITIAL, ratioStatus: 'ready', closuresStatus: 'ready' });
          return;
        }

        const key = `${commune.code}|${naf}`;
        const cached = cache.current.get(key);
        if (cached) {
          setState({ ...INITIAL, commune, ...cached, ratioStatus: 'ready', closuresStatus: 'ready' });
          return;
        }
        setState((s) => ({ ...s, commune, progress: null }));
        try {
          const insights = await fetchZoneInsights({
            commune,
            naf,
            signal,
            onProgress: (progress) => setState((s) => ({ ...s, progress })),
          });
          cache.current.set(key, insights);
          setState({ ...INITIAL, commune, ...insights, ratioStatus: 'ready', closuresStatus: 'ready' });
        } catch (err) {
          if (isAbort(err)) return;
          setState({ ...INITIAL, commune, ratioStatus: 'error', ratioError: err, closuresStatus: 'error', closuresError: err });
        }
      } catch (err) {
        // Seule l'annulation (changement de point/secteur) arrive ici en temps normal.
        if (!isAbort(err)) console.error(err);
      }
    })();

    return () => controller.abort();
  }, [lat, lng, naf, delayMs, reloadKey]);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);
  return { ...state, retry };
}
