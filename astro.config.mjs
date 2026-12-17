import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { createBrandMiddleware } from './src/server/brandLookup.js';

function brandValidationPlugin() {
  return {
    name: 'brand-validation-middleware',
    configureServer(server) {
      server.middlewares.use(createBrandMiddleware());
    },
  };
}

function socialScraperPlugin() {
  const inFlight = new Map();
  const memoryCache = new Map();
  const CACHE_TTL_MS = 5 * 60 * 1000;

  return {
    name: 'social-scraper-middleware',
    configureServer(server) {
      server.middlewares.use('/api/scrape-social', async (req, res) => {
        try {
          const url = new URL(req.url || '/', 'http://localhost');
          const nom = (url.searchParams.get('nom') || '').trim();
          const siren = (url.searchParams.get('siren') || '').trim();
          const siteWeb = (url.searchParams.get('siteWeb') || '').trim() || null;
          const urlFacebook = (url.searchParams.get('urlFacebook') || '').trim() || null;
          const urlInstagram = (url.searchParams.get('urlInstagram') || '').trim() || null;
          const urlTiktok = (url.searchParams.get('urlTiktok') || '').trim() || null;
          const urlX = (url.searchParams.get('urlX') || '').trim() || null;
          const forceRefresh = url.searchParams.get('refresh') === '1';

          if (!nom) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'Paramètre "nom" requis.' }));
            return;
          }

          const cacheKey = `${siren || nom.toUpperCase()}`;
          const cached = memoryCache.get(cacheKey);
          if (!forceRefresh && cached && Date.now() - cached.ts < CACHE_TTL_MS) {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify(cached.data));
            return;
          }

          let job = inFlight.get(cacheKey);
          if (!job) {
            const { scrapeCompanySocials } = await server.ssrLoadModule('/src/api/scrapper2.js');
            job = scrapeCompanySocials({
              nom,
              siren,
              siteWeb,
              urlFacebook,
              urlInstagram,
              urlTiktok,
              urlX,
              saveToFile: true,
            }).finally(() => {
              inFlight.delete(cacheKey);
            });
            inFlight.set(cacheKey, job);
          }

          const data = await job;
          memoryCache.set(cacheKey, { ts: Date.now(), data });

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(data));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: err?.message || 'Erreur lors du scraping temps réel.' }));
        }
      });

      server.middlewares.use('/api/image-proxy', async (req, res) => {
        try {
          const url = new URL(req.url || '/', 'http://localhost');
          const target = url.searchParams.get('url');
          if (!target || !target.startsWith('https://')) {
            res.statusCode = 400;
            res.end('Invalid URL');
            return;
          }

          const upstream = await fetch(target, {
            headers: {
              'User-Agent': 'Mozilla/5.0',
            },
          });

          if (!upstream.ok) {
            res.statusCode = upstream.status;
            res.end('Upstream error');
            return;
          }

          const contentType = upstream.headers.get('content-type') || 'image/jpeg';
          const buffer = Buffer.from(await upstream.arrayBuffer());
          res.statusCode = 200;
          res.setHeader('Content-Type', contentType);
          res.setHeader('Cache-Control', 'public, max-age=3600');
          res.end(buffer);
        } catch {
          res.statusCode = 502;
          res.end('Proxy error');
        }
      });
    },
  };
}

export default defineConfig({
  integrations: [react()],
  vite: {
    plugins: [tailwindcss(), socialScraperPlugin(), brandValidationPlugin()],
  },
});
