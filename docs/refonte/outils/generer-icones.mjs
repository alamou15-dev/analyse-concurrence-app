// Extrait les icônes Lucide (licence ISC) utilisées par l'appli vers docs/refonte/commun/icones.js
// Usage : node docs/refonte/outils/generer-icones.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ici = path.dirname(fileURLToPath(import.meta.url));
const racine = path.resolve(ici, '../../..');
const noms = ['locate-fixed', 'map', 'users', 'chart-column', 'info', 'rotate-ccw', 'store', 'chevron-up', 'chevron-down',
  'arrow-left', 'building', 'calendar', 'circle-check', 'map-pin', 'euro', 'triangle-exclamation-point', 'search'];
const out = {};
for (const n of noms) {
  const f = path.join(racine, 'node_modules/lucide/dist/esm/icons', `${n}.mjs`);
  if (!fs.existsSync(f)) { console.error('absente', n); process.exit(1); }
  const node = (await import(pathToFileURL(f).href)).default;
  out[n] = node.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
}
fs.writeFileSync(path.join(racine, 'docs/refonte/commun/icones.js'),
  `// Icônes Lucide (ISC) — générées par outils/generer-icones.mjs\nwindow.ICONES = ${JSON.stringify(out, null, 1)};\n`);
console.log('OK', Object.keys(out).length, 'icônes');
