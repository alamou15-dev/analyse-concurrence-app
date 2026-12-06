// G2 — Compare le texte visible de chaque écran de chaque piste (390 et 1280 px) à la référence
// générée depuis le code de l'appli (reference-textes.json) :
//  1) chaque texte attendu est présent ; 2) aucun nombre affiché n'est absent de la référence ;
//  3) les ancres relevées sur les captures actuelles (_captures/) sont présentes là où elles s'affichent.
import fs from 'node:fs';
import path from 'node:path';
import { chargerPlaywright, ouvrir, arreterServeur, PISTES, ECRANS, LARGEURS, ICI, SCRIPT_TEXTE, normaliser } from './pw.mjs';

const ref = JSON.parse(fs.readFileSync(path.join(ICI, 'reference-textes.json'), 'utf8'));
const nombres = (s) => (normaliser(s).replace(/(\d) (?=\d{3}\b)/g, '$1').match(/\d+(?:[.,]\d+)?/g) || []);
// Ancres (relevées à la main sur _captures/) et écran où chacune doit apparaître
const ANCRES = {
  '1280': { resultats: ['64', '1286' /* liste */, '20,4', '27 / 100', '194', '82 902', '427', '133', '04/12/2023'], liste: ['1286', '3 m', '46 m', '112 m', '8 / 8'] },
  '390': { resultats: ['64', '20.4', '27 / 100', '194', '82 902', '427', '133', '04/12/2023'], liste: ['3 m', '46 m', '112 m', '8 / 8'] },
};
ANCRES['1280'].resultats = ANCRES['1280'].resultats.filter((x) => x !== '1286');

const { chromium } = await chargerPlaywright();
const browser = await chromium.launch();
let ok = 0;
const erreurs = [];
try {
  for (const p of PISTES) {
    for (const w of LARGEURS) {
      const { ctx, page } = await ouvrir(browser, p, w);
      for (const e of ECRANS) {
        const texte = normaliser(await page.evaluate(SCRIPT_TEXTE, `[data-ecran="${e}"]`));
        const attendus = ref.ecrans[String(w)][e].map(normaliser);
        const manquants = [...new Set(attendus.filter((a) => !texte.includes(a)))];
        const autorises = new Set(attendus.flatMap(nombres));
        const inventes = [...new Set(nombres(texte).filter((x) => !autorises.has(x)))];
        const ancres = (ANCRES[String(w)][e] || []).filter((a) => !texte.includes(a));
        if (manquants.length || inventes.length || ancres.length) {
          erreurs.push(`piste-${p} ${w} ${e}\n   manquants: ${JSON.stringify(manquants)}\n   nombres hors référence: ${JSON.stringify(inventes)}\n   ancres absentes: ${JSON.stringify(ancres)}`);
        } else ok += 1;
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  arreterServeur();
}
const total = PISTES.length * LARGEURS.length * ECRANS.length;
if (erreurs.length) { console.log(erreurs.join('\n')); console.log(`TEXTES-ECHEC ${ok}/${total}`); process.exit(1); }
console.log(`TEXTES-OK ${ok}/${total} ecrans conformes`);
