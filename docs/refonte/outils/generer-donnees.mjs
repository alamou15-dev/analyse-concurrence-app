// Génère, à partir de l'instantané API et des fonctions DE L'APPLI elle-même :
//  - docs/refonte/commun/donnees.js  : les données d'exemple affichées par les 3 pistes ;
//  - docs/refonte/outils/reference-textes.json : la liste des textes attendus, écran par écran.
// Les libellés fixes ci-dessous sont recopiés mot pour mot des composants src/components/*.jsx.
// Usage : node docs/refonte/outils/generer-donnees.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ici = path.dirname(fileURLToPath(import.meta.url));
const racine = path.resolve(ici, '../../..');
const imp = (p) => import(pathToFileURL(path.join(racine, p)).href);

const { formatDistance } = await imp('src/utils/geo.js');
const { explainThreatScore, THREAT_RULES, THREAT_THRESHOLDS } = await imp('src/utils/threat.js');
const { SECTORS } = await imp('src/services/entreprisesApi.js');

const snap = JSON.parse(fs.readFileSync(path.join(ici, 'instantane-api.json'), 'utf8'));
// Date de l'instantané : l'ancienneté (« 23 ans ») dépend de la date du jour.
const NOW = new Date('2026-12-04T12:00:00+01:00');

const fmtInt = (n) => (typeof n === 'number' ? n.toLocaleString('fr-FR') : '—');
const fmtDate = (iso) => (iso ? iso.split('-').reverse().join('/') : '—');
const formatCurrency = (val) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(val);

// ---------- KPIs (formules recopiées de ExplorerApp.jsx) ----------
function kpisPour(count, radius) {
  const areaKm2 = Math.PI * Math.pow(radius / 1000, 2);
  const density = count / areaKm2;
  let saturation = 'Faible';
  let saturationKey = 'Faible';
  if (density >= 8) { saturation = 'Saturé'; saturationKey = 'Élevé'; }
  else if (density >= 3) { saturation = 'Modéré'; saturationKey = 'Modéré'; }
  const opportunity = Math.max(15, Math.min(95, 88 - Math.round(density * 3)));
  return { count, density, saturation, saturationKey, opportunity };
}

const places = snap.places.map((p) => {
  const detail = explainThreatScore({ distance: p.distance, trancheEffectif: p.trancheEffectif, dateCreation: p.dateCreation, now: NOW });
  return {
    id: p.id,
    name: p.name,
    siret: p.siret,
    siren: p.siren,
    category: p.category,
    address: p.address,
    lat: p.lat,
    lng: p.lng,
    effectifLabel: p.effectifLabel,
    distanceLabel: formatDistance(p.distance),
    threat: detail.level,
    detail: {
      total: detail.total,
      max: detail.max,
      level: detail.level,
      criteres: THREAT_RULES.map((r) => ({
        titre: r.title,
        points: `+${detail.criteria[r.id].points} / ${r.max}`,
        libelle: detail.criteria[r.id].label,
        bareme: `Barème : ${r.rule}`,
      })),
    },
  };
});

const k = kpisPour(places.length, 1000);
const ratio = snap.ratio;
const commune = snap.commune;
const cl = snap.closures;
const radiusLabel = formatDistance(1000);

const seuils =
  `Seuils : ${THREAT_THRESHOLDS.high} pts et plus = Élevé · ${THREAT_THRESHOLDS.medium} à ${THREAT_THRESHOLDS.high - 1} = Modéré · ` +
  `moins de ${THREAT_THRESHOLDS.medium} = Faible. Indicateur simple, à croiser avec une visite terrain ` +
  `(il ne mesure ni le chiffre d’affaires ni la qualité).`;

const f = snap.fiche;
const GC = {
  source: snap._source,
  cible: snap.cible,
  cibleLabel: `${snap.cible[0].toFixed(4)}, ${snap.cible[1].toFixed(4)}`,
  secteurs: SECTORS.map((s) => ({ id: s.id, label: `${s.name} (${s.naf})` })),
  adresse: 'Place de la Défense 92800 Puteaux',
  totalResults: snap.totalResults,
  kpi: {
    acteursLabel: `Acteurs (${radiusLabel})`,
    acteursPanneLabel: `Acteurs (${formatDistance(2000)})`,
    acteurs: String(k.count),
    densite: `${k.density.toFixed(1).replace('.', ',')} / km²`,
    densiteMobile: `${k.density.toFixed(1)} / km²`,
    densiteFeuille: `${k.density.toFixed(1)}/km²`,
    saturation: k.saturation,
    saturationNiveau: k.saturationKey,
    score: `${k.opportunity} / 100`,
    scoreFeuille: `${k.opportunity}/100`,
    scoreValeur: k.opportunity,
    hab: `1 pour ${ratio.complete ? '' : '≤ '}${ratio.inhabitantsPerCompetitor.toLocaleString('fr-FR')} hab.`,
    commune: `Commune : ${commune.nom}`,
  },
  ratio: {
    valeur: `1 concurrent pour ${ratio.complete ? '' : 'au plus '}${fmtInt(ratio.inhabitantsPerCompetitor)} hab.`,
    note:
      `${commune.nom} : ${fmtInt(commune.population)} habitants (population municipale INSEE, geo.api.gouv.fr) ÷ ` +
      `${ratio.complete ? '' : 'au moins '}${fmtInt(ratio.competitors)} établissements ouverts du secteur dans la commune ` +
      `(API Recherche d’entreprises). Calculé sur la commune entière, pas sur le rayon choisi.`,
  },
  fermetures: {
    nombre: `${cl.complete ? '' : 'au moins '}${fmtInt(cl.count)}`,
    phrase: `établissement${cl.count > 1 ? 's' : ''} du même secteur fermé${cl.count > 1 ? 's' : ''} depuis le ${fmtDate(cl.sinceIso)} (${cl.years} ans) à ${commune.nom}`,
    precision: '(cessation d’activité ou déménagement)',
    items: cl.items.map((c) => ({ name: c.name, address: c.address, ligne: `Fermé le ${fmtDate(c.dateFermeture)} · SIRET ${c.siret}` })),
    voirTout: `Voir les ${fmtInt(cl.count)} fermetures`,
  },
  seuils,
  places,
  fiche: {
    siren: `SIREN ${f.siren}`,
    etat: f.etatAdministratif === 'A' ? 'Établissement actif' : 'Fermé',
    actif: f.etatAdministratif === 'A',
    naf: `NAF ${f.activitePrincipale}`,
    nom: f.nomComplet,
    raisonSociale: f.raisonSociale + (f.sigle ? ` (${f.sigle})` : ''),
    labels: f.labels,
    grille: [
      ['SIRET Établissement', f.siret, true],
      ['Catégorie INSEE', f.categorieEntreprise, true],
      ['Date de création', f.dateCreation, true],
      ['Effectif salarié', f.effectifLabel, false],
      ['Réseau ouvert', `${f.nbEtablissementsOuverts} / ${f.nbEtablissements} étab.`, true],
      ['Nature juridique', f.natureJuridique, true],
      ['N° TVA Intracommunautaire', f.tva || 'Non renseigné', true],
    ],
    adresse: f.adresse,
    siege: f.siegeAdresse,
    lat: f.lat,
    lng: f.lng,
    gps: `GPS : ${f.lat.toFixed(6)}, ${f.lng.toFixed(6)}`,
    dirigeants: f.dirigeants.slice(0, 6).map((d) => ({ nom: d.denomination || `${d.prenoms || ''} ${d.nom || ''}`.trim(), qualite: d.qualite })),
    dirigeantsTitre: `Dirigeants (${f.dirigeants.length})`,
    finance: f.latestFinance
      ? {
          caLabel: `Chiffre d'affaires (${f.latestFinance.year})`,
          ca: formatCurrency(f.latestFinance.ca),
          rnLabel: `Résultat net (${f.latestFinance.year})`,
          rn: formatCurrency(f.latestFinance.resultat_net),
          rnPositif: f.latestFinance.resultat_net >= 0,
        }
      : null,
    creeLe: f.dateCreation,
  },
};

fs.writeFileSync(
  path.join(racine, 'docs/refonte/commun/donnees.js'),
  `// Généré par docs/refonte/outils/generer-donnees.mjs — ne pas modifier à la main.\n` +
    `// ${snap._source}\nwindow.GC = ${JSON.stringify(GC, null, 1)};\n`
);

// ---------- Référence des textes attendus, écran par écran ----------
const carte = (p) => [p.name, `Menace ${p.threat}`, p.address, 'SIRET', p.siret, 'NAF', p.category, 'Effectif', p.effectifLabel, 'Distance', p.distanceLabel, 'Voir la fiche complète →'];
const detail = (p) => [
  `Note de menace : ${p.detail.total} / ${p.detail.max} → ${p.detail.level}`,
  ...p.detail.criteres.flatMap((c) => [c.titre, c.points, c.libelle, c.bareme]),
  seuils,
];
const enteteCommun = ['GéoConcurrence Pro', GC.secteurs[0].label, '500m', '1km', '2km', '5km', GC.adresse];
const enteteBureau = [...enteteCommun, 'API Recherche d’Entreprises (data.gouv.fr) • Paris — La Défense / Puteaux', 'GPS'];
const kpiBureau = [GC.kpi.acteursLabel, GC.kpi.acteurs, 'Densité', GC.kpi.densite, 'Saturation', GC.kpi.saturation, 'Score Opportunité', GC.kpi.score, 'Habitants / concurrent', GC.kpi.hab, GC.kpi.commune];
const kpiBureauPanne = [GC.kpi.acteursPanneLabel, 'Densité', 'Saturation', 'Score Opportunité', 'Habitants / concurrent', GC.kpi.hab, GC.kpi.commune, '—'];
const panneauCarte = ['Point cible :', GC.cibleLabel, 'Clair (OSM)', 'OSM France', 'Sombre', 'Projet', 'Élevée', 'Modérée', 'Faible'];
const ratioBloc = ['Habitants par concurrent', GC.ratio.valeur, GC.ratio.note];
const sourceFermetures =
  'Source : API Recherche d’entreprises (entreprises du secteur ayant un établissement dans la commune, actives ou cessées) ; on lit la date de fermeture de chaque établissement fermé situé dans la commune. Sirene ne distingue pas une fermeture définitive d’un transfert d’adresse : un déménagement compte aussi comme une fermeture.';
const fermBloc = (n) => [
  'Fermetures récentes',
  GC.fermetures.nombre,
  `${GC.fermetures.nombre} ${GC.fermetures.phrase} ${GC.fermetures.precision}.`,
  ...GC.fermetures.items.slice(0, n).flatMap((c) => [c.name, c.address, c.ligne]),
  GC.fermetures.voirTout,
  sourceFermetures,
];
const navMobile = (n) => ['Carte', `Concurrents (${n})`, 'Analyse'];
const panneMsg = [
  'Service indisponible : aucune donnée affichée',
  'API Recherche d’entreprises indisponible (réseau injoignable). L’application n’affiche jamais de concurrents inventés : ne prenez pas de décision tant que les données ne sont pas chargées.',
  'Réessayer',
];
const fi = GC.fiche;
const ficheBloc = [
  'Retour à la carte', 'Fiche Concurrent', fi.siren, fi.etat, fi.naf, fi.nom, `Raison sociale : ${fi.raisonSociale}`,
  ...fi.labels,
  ...fi.grille.flatMap(([a, b]) => [a, b]),
  'Adresse & Implantation', 'Établissement local', fi.adresse, 'Siège social', fi.siege, fi.gps,
  fi.dirigeantsTitre, ...fi.dirigeants.flatMap((d) => [d.nom, d.qualite].filter(Boolean)),
  'Données Financières', fi.finance.caLabel, fi.finance.ca, fi.finance.rnLabel, fi.finance.rn, `Créé le ${fi.creeLe}`,
];

// Nombre de cartes concurrents affichées par les maquettes (les premières, triées par distance)
export const NB_CARTES = { 1280: 5, 390: 4 };

const ref = {
  _note: 'Textes attendus par écran. Comparaison sur le texte visible, espaces normalisés. Généré par generer-donnees.mjs.',
  ancresCaptures: ['64', '1286', '20,4', '27 / 100', '194', '82 902', '427', '133', '04/12/2023', '3 m', '46 m', '112 m', '8 / 8'],
  ecrans: {
    '1280': {
      resultats: [...enteteBureau, ...kpiBureau, `Concurrents (${GC.kpi.acteurs})`, 'Analyse de la zone', ...ratioBloc, ...fermBloc(6), ...panneauCarte],
      liste: [
        ...enteteBureau, ...kpiBureau, `Concurrents (${GC.kpi.acteurs})`, 'Analyse de la zone',
        'Rechercher une enseigne (ex: Bioburger) ou SIRET...', `${places.length} affiché(s) sur ${GC.totalResults} dans l'API`, 'Charger +25',
        ...places.slice(0, NB_CARTES[1280]).flatMap(carte), ...detail(places[0]), ...panneauCarte,
      ],
      fiche: [...ficheBloc, fi.nom],
      panne: [
        ...enteteBureau, ...kpiBureauPanne, ...panneMsg, 'Concurrents (—)', 'Analyse de la zone',
        'Rechercher une enseigne (ex: Bioburger) ou SIRET...', "0 affiché(s) sur 0 dans l'API", 'Aucune donnée affichée tant que le service ne répond pas.',
        ...panneauCarte,
      ],
    },
    '390': {
      resultats: [
        ...enteteCommun, ...panneauCarte, `Synthèse Zone (${GC.kpi.acteurs} acteurs)`, 'Densité', GC.kpi.densiteFeuille, 'Saturation', GC.kpi.saturation, 'Opportunité', GC.kpi.scoreFeuille,
        'Acteurs dans le rayon', GC.kpi.acteurs, 'Densité locale', GC.kpi.densiteMobile, "Score d'opportunité", GC.kpi.score,
        ...ratioBloc, ...fermBloc(4), ...navMobile(GC.kpi.acteurs),
      ],
      liste: [...enteteCommun, 'Filtrer par nom, SIRET ou adresse...', ...places.slice(0, NB_CARTES[390]).flatMap(carte), ...detail(places[0]), ...navMobile(GC.kpi.acteurs)],
      fiche: [...ficheBloc, fi.nom],
      panne: [...enteteCommun, ...panneMsg, ...panneauCarte, 'Synthèse Zone (— acteurs)', 'Densité', 'Saturation', 'Opportunité', '—', ...navMobile('—')],
    },
  },
};
fs.writeFileSync(path.join(ici, 'reference-textes.json'), JSON.stringify(ref, null, 1));
console.log(`OK donnees.js (${places.length} concurrents) + reference-textes.json`);
