// G3 — Pour chaque piste, à 390 et 1280 px :
//  - débordement horizontal : aucun élément ne dépasse la largeur de la fenêtre (hors calques de carte) ;
//  - contraste : chaque texte visible a un rapport >= 4,5:1 (>= 3:1 si grand texte) avec son fond réel
//    (fonds semi-transparents composés). Textes posés sur les tuiles de carte exclus (fond non calculable).
import { chargerPlaywright, ouvrir, arreterServeur, PISTES, ECRANS, LARGEURS } from './pw.mjs';

const AUDIT = (largeur) => {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r, g, b, a }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const mix = (haut, bas) => ({ r: haut.r * haut.a + bas.r * (1 - haut.a), g: haut.g * haut.a + bas.g * (1 - haut.a), b: haut.b * haut.a + bas.b * (1 - haut.a), a: 1 });
  const fond = (el) => {
    const couches = [];
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      if (n.classList.contains('carte-zone') || n.classList.contains('leaflet-container')) {
        // texte sur la carte : seulement si un ancêtre plus proche a un fond opaque
        break;
      }
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c && c.a > 0) { couches.push(c); if (c.a >= 1) return couches.reduceRight((acc, x) => mix(x, acc)); }
    }
    const opaqueTrouve = couches.some((c) => c.a >= 1);
    if (!opaqueTrouve) {
      // remonte jusqu'au body si on n'est pas sur la carte
      if (el.closest('.carte-zone, .leaflet-container')) return null;
      couches.push({ r: 255, g: 255, b: 255, a: 1 });
    }
    return couches.reduceRight((acc, x) => mix(x, acc));
  };
  const problemes = [];
  // Débordement
  const dw = document.documentElement.scrollWidth;
  if (dw > largeur + 1) problemes.push(`page plus large que la fenêtre : ${dw}px`);
  document.querySelectorAll('[data-ecran] *').forEach((el) => {
    if (el.closest('.leaflet-pane, .leaflet-control-container')) return;
    if (!el.checkVisibility()) return;
    const r = el.getBoundingClientRect();
    if (r.width && r.right > largeur + 1) problemes.push(`déborde (${Math.round(r.right)}px) : ${el.className || el.tagName}`);
  });
  // Contraste
  const vus = new Set();
  const marcheur = document.createTreeWalker(document.querySelector('.planche'), NodeFilter.SHOW_TEXT);
  while (marcheur.nextNode()) {
    const t = marcheur.currentNode;
    if (!t.textContent.trim()) continue;
    const el = t.parentElement;
    if (!el || vus.has(el) || !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    if (!el.closest('[data-ecran]')) continue;
    if (el.closest('.sr-only, option, .leaflet-control-attribution')) continue;
    vus.add(el);
    const cs = getComputedStyle(el);
    const c = parse(cs.color);
    const f = fond(el);
    if (!f || !c) continue;
    const coul = c.a < 1 ? mix(c, f) : c;
    const L1 = lum(coul), L2 = lum(f);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const taille = parseFloat(cs.fontSize), gras = parseInt(cs.fontWeight, 10) >= 700;
    const grand = taille >= 24 || (taille >= 18.66 && gras);
    const seuil = grand ? 3 : 4.5;
    if (ratio < seuil) problemes.push(`contraste ${ratio.toFixed(2)} < ${seuil} : « ${t.textContent.trim().slice(0, 40)} » (${cs.color} sur rgb(${Math.round(f.r)},${Math.round(f.g)},${Math.round(f.b)}))`);
  }
  return problemes;
};

const { chromium } = await chargerPlaywright();
const browser = await chromium.launch();
let ok = 0;
const sorties = [];
try {
  for (const p of PISTES) {
    for (const w of LARGEURS) {
      const { ctx, page } = await ouvrir(browser, p, w);
      const pb = await page.evaluate(AUDIT, w);
      if (pb.length) sorties.push(`piste-${p} ${w}px :\n   ${[...new Set(pb)].slice(0, 25).join('\n   ')}`);
      else ok += ECRANS.length;
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  arreterServeur();
}
const total = PISTES.length * LARGEURS.length * ECRANS.length;
if (sorties.length) { console.log(sorties.join('\n')); console.log(`RENDU-ECHEC ${ok}/${total}`); process.exit(1); }
console.log(`RENDU-OK ${ok}/${total} debordement=0 contraste-AA`);
