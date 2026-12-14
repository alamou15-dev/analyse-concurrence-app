import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const UPSTREAM_BASES = {
  sirene: 'https://api.insee.fr/api-sirene/3.11',
  metadonnees: 'https://api.insee.fr/metadonnees/V1',
  bdm: 'https://api.insee.fr/series/BDM/V1',
  melodi: 'https://api.insee.fr/melodi',
};

const CACHE_TTL_MS = {
  sirene: 5 * 60 * 1000,
  metadonnees: 24 * 60 * 60 * 1000,
  bdm: 60 * 60 * 1000,
  melodi: 30 * 60 * 1000,
};

const REQUIRES_KEY = new Set(['sirene', 'metadonnees']);

/**
 * Lit la clé INSEE_API_KEY depuis process.env ou le fichier .env à la racine.
 */
export function resolveInseeApiKey() {
  if (process.env.INSEE_API_KEY) return process.env.INSEE_API_KEY.trim();
  const moduleDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve('.env'),
    path.resolve(moduleDir, '../../.env'),
  ];
  for (const envPath of candidates) {
    try {
      const envContent = readFileSync(envPath, 'utf-8');
      const match = envContent.match(/^\s*(?:export\s+)?INSEE_API_KEY\s*=\s*(.+?)\s*$/m);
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

/**
 * Crée le middleware Vite/Connect pour /api/insee/* (Sirene V3.11, Métadonnées, BDM, Melodi).
 */
export function createInseeMiddleware() {
  const memoryCache = new Map();

  return async (req, res) => {
    try {
      const rawUrl = req.url || '/';
      const parsed = new URL(rawUrl, 'http://localhost');
      const cleanPath = parsed.pathname.replace(/^\/+/, '');
      const segments = cleanPath.split('/');
      const service = segments[0];
      const restPath = segments.slice(1).join('/');
      const apiKey = resolveInseeApiKey();

      if (service === 'status' || !service) {
        const configured = Boolean(apiKey);
        return sendJson(res, 200, {
          configured,
          services: {
            sirene: configured,
            metadonnees: configured,
            bdm: true,
            melodi: true,
          },
        });
      }

      const base = UPSTREAM_BASES[service];
      if (!base) {
        return sendJson(res, 404, { error: `Service INSEE inconnu : ${service}` });
      }

      if (REQUIRES_KEY.has(service) && !apiKey) {
        return sendJson(res, 503, {
          code: 'INSEE_KEY_MISSING',
          error: 'Clé INSEE_API_KEY non configurée dans .env (portail-api.insee.fr).',
        });
      }

      const targetUrl = `${base}/${restPath}${parsed.search || ''}`;
      const cached = memoryCache.get(targetUrl);
      const ttl = CACHE_TTL_MS[service] ?? 5 * 60 * 1000;
      if (cached && Date.now() - cached.ts < ttl) {
        res.statusCode = cached.status;
        res.setHeader('Content-Type', cached.contentType);
        res.setHeader('X-Cache', 'HIT');
        res.end(cached.body);
        return;
      }

      const headers = {
        Accept: service === 'bdm' ? 'application/xml, application/json' : 'application/json',
        'User-Agent': 'GeoConcurrence-Pro/1.0',
      };
      // Melodi et BDM sont des API publiques : envoyer X-INSEE-Api-Key-Integration sans souscription dédiée provoque un 401.
      if (REQUIRES_KEY.has(service) && apiKey) {
        headers['X-INSEE-Api-Key-Integration'] = apiKey;
      }

      const upstream = await fetch(targetUrl, { headers });
      const contentType = upstream.headers.get('content-type') || 'application/json; charset=utf-8';
      const body = await upstream.text();

      if (upstream.ok) {
        memoryCache.set(targetUrl, {
          ts: Date.now(),
          status: upstream.status,
          contentType,
          body,
        });
      }

      res.statusCode = upstream.status;
      res.setHeader('Content-Type', contentType);
      res.setHeader('X-Cache', 'MISS');
      res.end(body);
    } catch (err) {
      sendJson(res, 502, {
        error: err?.message || 'Erreur lors de la communication avec les API INSEE.',
      });
    }
  };
}
