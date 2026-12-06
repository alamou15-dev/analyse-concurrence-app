// Charge Playwright sans l'ajouter aux dépendances de l'appli :
// 1) paquet « playwright » résoluble normalement, sinon 2) le cache npx (npx playwright).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';
import http from 'node:http';

export async function chargerPlaywright() {
  try { return await import('playwright'); } catch {}
  const caches = [process.env.npm_config_cache, path.join(os.homedir(), 'AppData/Local/npm-cache'), path.join(os.homedir(), '.npm')]
    .filter(Boolean).map((c) => path.join(c, '_npx'));
  const trouves = [];
  for (const c of caches) {
    if (!fs.existsSync(c)) continue;
    for (const d of fs.readdirSync(c)) {
      const pj = path.join(c, d, 'node_modules/playwright/package.json');
      if (fs.existsSync(pj)) {
        const v = JSON.parse(fs.readFileSync(pj, 'utf8')).version;
        if (!v.includes('alpha')) trouves.push({ v, dir: path.dirname(pj) });
      }
    }
  }
  if (!trouves.length) throw new Error('Playwright introuvable : lancez « npx playwright install chromium ».');
  trouves.sort((a, b) => b.v.localeCompare(a.v, undefined, { numeric: true }));
  return await import(pathToFileURL(path.join(trouves[0].dir, 'index.mjs')).href);
}

export const ICI = path.dirname(fileURLToPath(import.meta.url));
export const REFONTE = path.resolve(ICI, '..');
export const PISTES = (process.env.PISTES || 'a,b,c').split(',');
export const ECRANS = ['resultats', 'liste', 'fiche', 'panne'];
export const LARGEURS = [1280, 390];
export const viewport = (w) => (w === 1280 ? { width: 1280, height: 800 } : { width: 390, height: 844 });
export const echelle = (w) => (w === 1280 ? 1 : 2);
// Petit serveur local : les tuiles OpenStreetMap exigent un Referer http (pas file://).
let serveur = null;
let base = '';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.json': 'application/json' };
export async function demarrerServeur() {
  if (serveur) return base;
  serveur = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
    const f = path.resolve(REFONTE, rel);
    if (!f.startsWith(REFONTE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => serveur.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${serveur.address().port}/`;
  return base;
}
export function arreterServeur() { if (serveur) { serveur.close(); serveur = null; } }
export const urlPiste = (p) => `${base}piste-${p}.html`;

/** Ouvre une piste à une largeur et attend polices + tuiles de carte. */
export async function ouvrir(browser, piste, largeur) {
  await demarrerServeur();
  const ctx = await browser.newContext({ viewport: viewport(largeur), deviceScaleFactor: echelle(largeur), locale: 'fr-FR' });
  const page = await ctx.newPage();
  await page.goto(urlPiste(piste), { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => document.documentElement.dataset.cartes === 'pretes', null, { timeout: 45000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  return { ctx, page };
}

/** Texte visible d'un écran (sans text-transform, champs = valeur ou placeholder, select = option choisie). */
export const SCRIPT_TEXTE = (sel) => {
  const racine = document.querySelector(sel);
  const morceaux = [];
  const visible = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  const marche = (n) => {
    if (n.nodeType === 3) { morceaux.push(n.textContent); return; }
    if (n.nodeType !== 1) return;
    const el = n;
    const contenu = getComputedStyle(el).display === 'contents';
    if (!contenu && !visible(el)) return;
    if (el.classList.contains('sr-only')) return;
    if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
    if (el.tagName === 'SELECT') { morceaux.push(' ' + el.options[el.selectedIndex].text + ' '); return; }
    if (el.tagName === 'INPUT') { morceaux.push(' ' + (el.value || el.placeholder) + ' '); return; }
    const bloc = getComputedStyle(el).display !== 'inline';
    if (bloc) morceaux.push(' ');
    el.childNodes.forEach(marche);
    if (bloc) morceaux.push(' ');
  };
  marche(racine);
  return morceaux.join('');
};
export const normaliser = (s) => s.replace(/[\s  ]+/g, ' ').trim();
