// G5 — Commit « docs(refonte): 3 pistes visuelles » sur la branche locale ameliorations,
// limité à docs/refonte/**, arbre propre, rien de poussé.
import { execSync } from 'node:child_process';
const git = (c) => execSync(`git ${c}`, { encoding: 'utf8' }).trim();
const fautes = [];
const branche = git('rev-parse --abbrev-ref HEAD');
if (branche !== 'ameliorations') fautes.push(`branche courante : ${branche}`);
const sujet = git('log -1 --format=%s');
if (sujet !== 'docs(refonte): 3 pistes visuelles') fautes.push(`dernier commit : « ${sujet} »`);
const fichiers = git('diff-tree --no-commit-id --name-only -r HEAD').split('\n').filter(Boolean);
const hors = fichiers.filter((f) => !f.startsWith('docs/refonte/'));
if (!fichiers.length) fautes.push('commit vide');
if (hors.length) fautes.push(`fichiers hors docs/refonte : ${hors.join(', ')}`);
const sale = git('status --porcelain');
if (sale) fautes.push(`arbre non propre :\n${sale}`);
const distantes = git('branch -r');
if (/origin\/ameliorations/.test(distantes)) fautes.push('origin/ameliorations existe (poussé ?)');
const surMain = git('branch -r --contains HEAD');
if (surMain) fautes.push(`le commit est sur une branche distante : ${surMain}`);
if (fautes.length) { console.log(fautes.join('\n')); process.exit(1); }
console.log(`GIT-OK commit local docs-only non pousse (${fichiers.length} fichiers)`);
