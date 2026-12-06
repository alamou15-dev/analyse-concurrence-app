// G1 — Chaque piste existe et contient les 4 sections d'écran + le rendu commun (mêmes textes partout).
import fs from 'node:fs';
import path from 'node:path';
import { REFONTE, ECRANS } from './pw.mjs';
const PISTES = ['a', 'b', 'c'];
const fautes = [];
for (const p of PISTES) {
  const f = path.join(REFONTE, `piste-${p}.html`);
  if (!fs.existsSync(f)) { fautes.push(`piste-${p}.html absente`); continue; }
  const h = fs.readFileSync(f, 'utf8');
  for (const e of ECRANS) {
    const n = (h.match(new RegExp(`data-ecran="${e}"`, 'g')) || []).length;
    if (n !== 1) fautes.push(`piste-${p} : ${n} section(s) data-ecran="${e}" (attendu 1)`);
  }
  for (const s of ['commun/donnees.js', 'commun/rendu.js', 'commun/icones.js', 'commun/base.css', 'leaflet']) {
    if (!h.includes(s)) fautes.push(`piste-${p} : ${s} non chargé`);
  }
  if (!/Hallmark · piste/.test(h)) fautes.push(`piste-${p} : tampon de direction artistique absent`);
}
const styles = PISTES.map((p) => { const f = path.join(REFONTE, `piste-${p}.html`); return fs.existsSync(f) ? (fs.readFileSync(f, 'utf8').match(/<style>[\s\S]*<\/style>/) || [''])[0] : ''; });
if (new Set(styles).size !== PISTES.length) fautes.push('deux pistes ont la même feuille de style');
if (fautes.length) { console.log(fautes.join('\n')); process.exit(1); }
console.log(`STRUCTURE-OK ${PISTES.length} pistes x ${ECRANS.length} ecrans`);
