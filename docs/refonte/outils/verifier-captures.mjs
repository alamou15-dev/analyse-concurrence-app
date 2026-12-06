// G4 — Les 24 captures existent avec la bonne largeur (1280 px, ou 390 px rendus en x2 = 780 px)
// et la planche comparative aligne les 3 pistes (largeur >= 3 x 390).
import fs from 'node:fs';
import path from 'node:path';
import { REFONTE, ECRANS, LARGEURS, echelle } from './pw.mjs';
const PISTES = ['a', 'b', 'c'];
const taille = (f) => { const b = fs.readFileSync(f); if (b.toString('ascii', 1, 4) !== 'PNG') throw new Error(`${f} n'est pas un PNG`); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), octets: b.length }; };
const fautes = [];
let n = 0;
for (const p of PISTES) for (const w of LARGEURS) for (const e of ECRANS) {
  const f = path.join(REFONTE, 'captures', `piste-${p}-${w}-${e}.png`);
  if (!fs.existsSync(f)) { fautes.push(`absente : ${path.basename(f)}`); continue; }
  const t = taille(f);
  if (t.w !== w * echelle(w)) fautes.push(`${path.basename(f)} : largeur ${t.w} (attendu ${w * echelle(w)})`);
  else if (t.h < 600 || t.octets < 20000) fautes.push(`${path.basename(f)} : image suspecte (${t.w}x${t.h}, ${t.octets} o)`);
  else n += 1;
}
const planche = path.join(REFONTE, 'comparatif.png');
if (!fs.existsSync(planche)) fautes.push('comparatif.png absente');
else { const t = taille(planche); if (t.w < 3 * 390) fautes.push(`comparatif.png trop étroite (${t.w})`); }
if (fautes.length) { console.log(fautes.join('\n')); process.exit(1); }
console.log(`CAPTURES-OK ${n} captures + comparatif`);
