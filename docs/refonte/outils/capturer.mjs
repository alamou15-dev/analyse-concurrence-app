// Capture chaque écran de chaque piste en 390 et 1280 px, puis la planche comparative.
// Usage : node docs/refonte/outils/capturer.mjs [a|b|c ...]
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chargerPlaywright, ouvrir, arreterServeur, PISTES, ECRANS, LARGEURS, REFONTE } from './pw.mjs';

const choix = process.argv.slice(2).filter((x) => PISTES.includes(x));
const pistes = choix.length ? choix : PISTES;
const dossier = path.join(REFONTE, 'captures');
fs.mkdirSync(dossier, { recursive: true });
const { chromium } = await chargerPlaywright();
const browser = await chromium.launch();
try {
  for (const p of pistes) {
    for (const w of LARGEURS) {
      const { ctx, page } = await ouvrir(browser, p, w);
      for (const e of ECRANS) {
        const f = path.join(dossier, `piste-${p}-${w}-${e}.png`);
        await page.locator(`[data-ecran="${e}"]`).screenshot({ path: f, animations: 'disabled' });
        console.log('capture', path.basename(f));
      }
      await ctx.close();
    }
  }
  // Planche comparative : les 3 pistes côte à côte, écran résultats en 390 px.
  if (pistes.length === PISTES.length || process.argv.includes('--planche')) {
    const NOMS = { a: 'A — Atlas', b: 'B — Vigie', c: 'C — Comptoir' };
    const cols = PISTES.map((p) => {
      const src = pathToFileURL(path.join(dossier, `piste-${p}-390-resultats.png`)).href;
      return `<figure><figcaption>Piste ${NOMS[p]}</figcaption><img src="${src}" width="390"></figure>`;
    }).join('');
    const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><style>
      body{margin:0;background:#E9EBEE;font-family:system-ui,sans-serif}
      main{display:flex;gap:28px;align-items:flex-start;padding:28px}
      figure{margin:0;width:390px}
      figcaption{font-size:22px;font-weight:700;color:#1A1F27;margin:0 0 12px}
      img{display:block;width:390px;height:auto;box-shadow:0 0 0 1px #C5CAD1}
    </style><main>${cols}</main></html>`;
    const tmp = path.join(dossier, '_planche.html');
    fs.writeFileSync(tmp, html);
    const ctx = await browser.newContext({ viewport: { width: 3 * 390 + 2 * 28 + 56, height: 900 }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
    await page.locator('main').screenshot({ path: path.join(REFONTE, 'comparatif.png') });
    await ctx.close();
    fs.unlinkSync(tmp);
    console.log('planche comparatif.png');
  }
} finally {
  await browser.close();
  arreterServeur();
}
