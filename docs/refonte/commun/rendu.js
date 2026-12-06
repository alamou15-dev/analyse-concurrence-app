/*
 * Rendu commun des maquettes de refonte (pistes A, B, C).
 * Même structure d'information que l'appli (src/components/*.jsx) et mêmes textes ;
 * chaque piste ne change que le visuel via sa propre feuille de style et window.PISTE
 * (fond de carte, forme des marqueurs). Les libellés fixes sont recopiés des composants.
 */
(function () {
  const G = window.GC;
  const I = window.ICONES;
  const P = window.PISTE || {};

  // U+202F (espace fine des nombres fr-FR) remplacée à l'affichage par une espace insécable :
  // certaines polices n'ont pas ce glyphe. Même texte une fois les espaces normalisées.
  const esc = (s) =>
    String(s).replace(/ /g, ' ').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (nom, cls = '') =>
    `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[nom]}</svg>`;
  const niveau = (t) => ({ 'Élevé': 'eleve', 'Modéré': 'modere', 'Faible': 'faible' }[t] || 'modere');
  const RAYONS = ['500m', '1km', '2km', '5km'];

  // ---------- En-têtes ----------
  function selectSecteur() {
    const id = `secteur-${uid()}`;
    return `<label for="${id}" class="sr-only">Secteur d'activité</label>
      <select id="${id}" class="champ champ--secteur">${G.secteurs
        .map((s) => `<option value="${s.id}"${s.id === 'restauration' ? ' selected' : ''}>${esc(s.label)}</option>`)
        .join('')}</select>`;
  }
  let n = 0;
  const uid = () => ++n;
  function rayons(actif) {
    return `<div class="rayons" role="group" aria-label="Rayon de chalandise">${RAYONS.map(
      (r) => `<button type="button" class="rayon${r === actif ? ' is-actif' : ''}" aria-pressed="${r === actif}">${r}</button>`
    ).join('')}</div>`;
  }
  function adresse() {
    return `<div class="adresse">${ic('search', 'adresse__ico')}<input type="text" class="champ champ--adresse" value="${esc(G.adresse)}" placeholder="Rechercher une adresse, ville ou code postal..." aria-label="Adresse"></div>`;
  }
  function enteteBureau(rayon) {
    return `<header class="entete">
      <div class="marque">
        <h1 class="marque__titre">GéoConcurrence Pro</h1>
        <p class="marque__source">API Recherche d’Entreprises (data.gouv.fr) • Paris — La Défense / Puteaux</p>
      </div>
      <div class="controles">
        <div class="controles__secteur">${selectSecteur()}${rayons(rayon)}</div>
        <div class="controles__adresse">${adresse()}
          <button type="button" class="btn btn--gps">${ic('locate-fixed')}<span>GPS</span></button>
        </div>
      </div>
    </header>`;
  }
  function enteteMobile(rayon) {
    return `<header class="entete entete--mobile">
      <div class="marque"><h1 class="marque__titre">GéoConcurrence Pro</h1></div>
      <div class="controles__secteur">${selectSecteur()}${rayons(rayon)}</div>
      <div class="controles__adresse">${adresse()}
        <button type="button" class="btn btn--gps btn--icone" aria-label="GPS">${ic('locate-fixed')}</button>
      </div>
    </header>`;
  }

  // ---------- Indicateurs ----------
  function kpisBureau(panne) {
    const k = G.kpi;
    const v = (x) => (panne ? '—' : x);
    return `<section class="kpis" aria-label="Indicateurs clés">
      <div class="kpi kpi--acteurs"><span class="kpi__label">${esc(panne ? k.acteursPanneLabel : k.acteursLabel)}</span><p class="kpi__valeur">${v(k.acteurs)}</p></div>
      <div class="kpi kpi--densite"><span class="kpi__label">Densité</span><p class="kpi__valeur">${v(esc(k.densite))}</p></div>
      <div class="kpi kpi--saturation"><span class="kpi__label">Saturation</span>
        ${panne ? '<p class="kpi__valeur">—</p>' : `<div class="kpi__badge"><span class="badge badge--${niveau(k.saturationNiveau)}">${esc(k.saturation)}</span></div>
        <div class="niveau niveau--${niveau(k.saturationNiveau)}" aria-hidden="true"><i></i><i></i><i></i></div>`}
      </div>
      <div class="kpi kpi--score"><span class="kpi__label">Score Opportunité</span><p class="kpi__valeur kpi__valeur--accent">${v(esc(k.score))}</p>
        ${panne ? '' : `<div class="jauge" style="--v:${k.scoreValeur}" aria-hidden="true"><i></i></div>`}
      </div>
      <div class="kpi kpi--hab"><span class="kpi__label">Habitants / concurrent</span><p class="kpi__valeur">${esc(k.hab)}</p><span class="kpi__note">${esc(k.commune)}</span></div>
    </section>`;
  }
  function kpisMobile() {
    const k = G.kpi;
    return `<div class="kpis-mobile">
      <div class="kpi kpi--acteurs"><span class="kpi__label">Acteurs dans le rayon</span><p class="kpi__valeur">${k.acteurs}</p></div>
      <div class="kpi kpi--densite"><span class="kpi__label">Densité locale</span><p class="kpi__valeur">${esc(k.densiteMobile)}</p></div>
      <div class="kpi kpi--score"><span class="kpi__label">Score d'opportunité</span><p class="kpi__valeur kpi__valeur--accent">${esc(k.score)}</p>
        <div class="jauge" style="--v:${k.scoreValeur}" aria-hidden="true"><i></i></div></div>
    </div>`;
  }

  // ---------- Bandeau de panne ----------
  function bannierePanne() {
    return `<div class="panne" role="alert">
      <div class="panne__ico">${ic('triangle-exclamation-point')}</div>
      <div class="panne__texte">
        <p class="panne__titre">Service indisponible : aucune donnée affichée</p>
        <p class="panne__detail">API Recherche d’entreprises indisponible (réseau injoignable). L’application n’affiche jamais de concurrents inventés : ne prenez pas de décision tant que les données ne sont pas chargées.</p>
      </div>
      <button type="button" class="btn btn--reessayer">${ic('rotate-ccw')}<span>Réessayer</span></button>
    </div>`;
  }

  // ---------- Analyse de la zone ----------
  function ratioCarte() {
    return `<article class="bloc bloc--ratio">
      <h2 class="bloc__titre">${ic('users')}<span>Habitants par concurrent</span></h2>
      <p class="ratio__valeur">${esc(G.ratio.valeur)}</p>
      <p class="bloc__note">${esc(G.ratio.note)}</p>
    </article>`;
  }
  function fermeturesCarte(nb) {
    const F = G.fermetures;
    return `<article class="bloc bloc--fermetures">
      <h2 class="bloc__titre">${ic('store')}<span>Fermetures récentes</span></h2>
      <p class="fermetures__phrase"><strong class="fermetures__nombre">${esc(F.nombre)}</strong> ${esc(F.phrase)} <span class="fermetures__precision">${esc(F.precision)}</span>.</p>
      <ul class="fermetures__liste">${F.items
        .slice(0, nb)
        .map(
          (c) => `<li class="fermeture"><span class="fermeture__nom">${esc(c.name)}</span><span class="fermeture__adresse">${esc(c.address)}</span><span class="fermeture__date">${esc(c.ligne)}</span></li>`
        )
        .join('')}</ul>
      <button type="button" class="lien">${esc(F.voirTout)}</button>
      <p class="bloc__source">Source : API Recherche d’entreprises (entreprises du secteur ayant un établissement dans la commune, actives ou cessées) ; on lit la date de fermeture de chaque établissement fermé situé dans la commune. Sirene ne distingue pas une fermeture définitive d’un transfert d’adresse : un déménagement compte aussi comme une fermeture.</p>
    </article>`;
  }

  // ---------- Concurrents ----------
  function detailMenace(p) {
    const d = p.detail;
    return `<div class="menace" role="region" aria-label="Détail de la note de menace">
      <p class="menace__total">Note de menace : ${d.total} / ${d.max} → ${esc(d.level)}</p>
      <ul class="menace__criteres">${d.criteres
        .map(
          (c) => `<li class="critere"><span class="critere__tete"><span class="critere__titre">${esc(c.titre)}</span><span class="critere__points">${esc(c.points)}</span></span>
          <span class="critere__barre" style="${(([, a, b]) => `--pts:${a};--max:${b}`)(c.points.match(/\+(\d+) \/ (\d+)/))}" aria-hidden="true"><i></i></span>
          <span class="critere__libelle">${esc(c.libelle)}</span><span class="critere__bareme">${esc(c.bareme)}</span></li>`
        )
        .join('')}</ul>
      <p class="menace__seuils">${esc(G.seuils)}</p>
    </div>`;
  }
  function carteConcurrent(p, ouverte) {
    return `<article class="concurrent concurrent--${niveau(p.threat)}${ouverte ? ' is-ouvert' : ''}">
      <div class="concurrent__tete">
        <h3 class="concurrent__nom">${esc(p.name)}</h3>
        <span class="badge badge--${niveau(p.threat)}">Menace ${esc(p.threat)}</span>
        <button type="button" class="btn-info${ouverte ? ' is-actif' : ''}" aria-expanded="${ouverte}" aria-label="Comment est calculée la menace de ${esc(p.name)}">${ic('info')}</button>
        ${ouverte ? detailMenace(p) : ''}
      </div>
      <p class="concurrent__adresse">${esc(p.address)}</p>
      <dl class="concurrent__donnees">
        <div><dt>SIRET</dt><dd>${esc(p.siret)}</dd></div>
        <div><dt>NAF</dt><dd>${esc(p.category)}</dd></div>
        <div><dt>Effectif</dt><dd>${esc(p.effectifLabel)}</dd></div>
        <div class="donnee--distance"><dt>Distance</dt><dd>${esc(p.distanceLabel)}</dd></div>
      </dl>
      <div class="concurrent__pied"><a class="lien-fiche" href="#ecran-fiche">Voir la fiche complète →</a></div>
    </article>`;
  }
  function onglets(actif, panne) {
    const t = [
      ['list', `Concurrents (${panne ? '—' : G.kpi.acteurs})`],
      ['zone', 'Analyse de la zone'],
    ];
    return `<div class="onglets" role="tablist" aria-label="Contenu de la colonne">${t
      .map(([id, l]) => `<button type="button" role="tab" class="onglet${id === actif ? ' is-actif' : ''}" aria-selected="${id === actif}">${esc(l)}</button>`)
      .join('')}</div>`;
  }

  // ---------- Carte ----------
  function panneauCarte(mode, rayon) {
    return `<section class="carte-panneau">
      <div class="carte-barre">
        <p class="carte-cible"><span class="carte-cible__label">Point cible :</span> <span class="carte-cible__coord">${G.cibleLabel}</span></p>
        <div class="fonds" role="group" aria-label="Sélecteur de fond de carte">
          ${[['osm', 'Clair (OSM)'], ['osmfr', 'OSM France'], ['dark', 'Sombre']]
            .map(([id, l]) => `<button type="button" class="fond${id === (P.fondActif || 'osm') ? ' is-actif' : ''}" aria-pressed="${id === (P.fondActif || 'osm')}">${l}</button>`)
            .join('')}
        </div>
      </div>
      <div class="carte-zone">
        <div class="carte" data-mode="${mode}" data-rayon="${rayon}"></div>
        <div class="legende">
          <span class="legende__item"><i class="pt pt--projet"></i>Projet</span>
          <span class="legende__item"><i class="pt pt--eleve"></i>Élevée</span>
          <span class="legende__item"><i class="pt pt--modere"></i>Modérée</span>
          <span class="legende__item"><i class="pt pt--faible"></i>Faible</span>
        </div>
      </div>
    </section>`;
  }
  function navMobile(actif, nb) {
    const items = [
      ['map', 'map', 'Carte'],
      ['list', 'users', `Concurrents (${nb})`],
      ['kpis', 'chart-column', 'Analyse'],
    ];
    return `<nav class="nav-mobile" aria-label="Navigation mobile">${items
      .map(([id, icone, l]) => `<button type="button" class="nav-mobile__item${id === actif ? ' is-actif' : ''}"${id === actif ? ' aria-current="page"' : ''}>${ic(icone)}<span>${esc(l)}</span></button>`)
      .join('')}</nav>`;
  }

  // ---------- Écrans ----------
  function appBureau({ rayon, panne, colonne }) {
    return `<div class="app app--bureau v-bureau">
      ${enteteBureau(rayon)}
      ${kpisBureau(panne)}
      ${panne ? bannierePanne() : ''}
      <main class="corps">
        <aside class="colonne">${colonne}</aside>
        ${panneauCarte(panne ? 'panne' : 'resultats', panne ? 2000 : 1000)}
      </main>
    </div>`;
  }
  function colonneListe(panne) {
    const filtre = `<div class="filtre"><input type="text" class="champ champ--filtre" placeholder="Rechercher une enseigne (ex: Bioburger) ou SIRET..." aria-label="Rechercher une enseigne"></div>`;
    if (panne) {
      return `${onglets('list', true)}${filtre}
        <div class="compteur"><span><strong>0</strong> affiché(s) sur <strong>0</strong> dans l'API</span></div>
        <div class="liste"><p class="vide">Aucune donnée affichée tant que le service ne répond pas.</p></div>`;
    }
    return `${onglets('list', false)}${filtre}
      <div class="compteur"><span><strong>${G.places.length}</strong> affiché(s) sur <strong>${G.totalResults}</strong> dans l'API</span>
        <button type="button" class="btn btn--secondaire">Charger +25</button></div>
      <div class="liste">${G.places.slice(0, 5).map((p, i) => carteConcurrent(p, i === 0)).join('')}</div>`;
  }
  function appMobile({ rayon, panne, vue }) {
    let corps = '';
    if (vue === 'kpis') {
      corps = `<div class="mobile-analyse">${kpisMobile()}${ratioCarte()}${fermeturesCarte(4)}</div>`;
    } else if (vue === 'list') {
      corps = `<div class="mobile-liste"><div class="filtre"><input type="text" class="champ champ--filtre" placeholder="Filtrer par nom, SIRET ou adresse..." aria-label="Filtrer"></div>
        <div class="liste">${G.places.slice(0, 4).map((p, i) => carteConcurrent(p, i === 0)).join('')}</div></div>`;
    } else {
      // Onglet Carte : avec données (64 acteurs) ou en panne (tirets), comme ExplorerApp.jsx
      const k = G.kpi;
      const v = (x) => (panne ? '—' : esc(x));
      corps = `<div class="mobile-carte">${panneauCarte(panne ? 'panne' : 'resultats', panne ? 2000 : 1000)}
        <div class="feuille">
          <button type="button" class="feuille__tete"><span>Synthèse Zone (${panne ? '—' : k.acteurs} acteurs)</span>${ic('chevron-up')}</button>
          <div class="feuille__kpis">
            <div class="mini"><span class="mini__label">Densité</span><strong class="mini__valeur">${v(k.densiteFeuille)}</strong></div>
            <div class="mini"><span class="mini__label">Saturation</span><strong class="mini__valeur">${v(k.saturation)}</strong></div>
            <div class="mini mini--accent"><span class="mini__label">Opportunité</span><strong class="mini__valeur">${v(k.scoreFeuille)}</strong></div>
          </div>
        </div></div>`;
    }
    return `<div class="app app--mobile v-mobile vue-${vue}">
      ${enteteMobile(rayon)}
      ${panne ? bannierePanne() : ''}
      <main class="corps-mobile">${corps}</main>
      ${navMobile(vue, panne ? '—' : G.kpi.acteurs)}
    </div>`;
  }
  function fiche() {
    const f = G.fiche;
    const grille = f.grille
      .map(([l, v, mono], i) => `<div class="grille__cell${i === f.grille.length - 1 ? ' grille__cell--large' : ''}"><dt>${esc(l)}</dt><dd${mono ? ' class="num"' : ''}>${esc(v)}</dd></div>`)
      .join('');
    return `<div class="fiche">
      <header class="fiche-entete">
        <a class="btn btn--retour" href="#ecran-liste">${ic('arrow-left')}<span>Retour à la carte</span></a>
        <div class="fiche-ref"><span>Fiche Concurrent</span><span class="pastille">${esc(f.siren)}</span></div>
      </header>
      <main class="fiche-corps">
        <section class="bloc bloc--identite">
          <div class="identite__badges"><span class="badge ${f.actif ? 'badge--faible' : 'badge--eleve'}">${esc(f.etat)}</span><span class="pastille">${esc(f.naf)}</span></div>
          <h1 class="identite__nom">${esc(f.nom)}</h1>
          <p class="identite__raison">Raison sociale : <strong>${esc(f.raisonSociale)}</strong></p>
          ${f.labels.length ? `<div class="identite__labels">${f.labels.map((l) => `<span class="label-officiel">${ic('circle-check')}${esc(l)}</span>`).join('')}</div>` : ''}
          <dl class="grille">${grille}</dl>
        </section>
        <section class="duo">
          <article class="bloc bloc--adresse">
            <h2 class="bloc__titre">${ic('map-pin')}<span>Adresse &amp; Implantation</span></h2>
            <div class="adresse-bloc"><span class="adresse-bloc__label">Établissement local</span><span class="adresse-bloc__valeur">${esc(f.adresse)}</span></div>
            <div class="adresse-bloc adresse-bloc--siege"><span class="adresse-bloc__label">Siège social</span><span class="adresse-bloc__valeur">${esc(f.siege)}</span></div>
            <p class="gps">${esc(f.gps)}</p>
          </article>
          <article class="bloc bloc--minicarte"><div class="carte carte--fiche" data-mode="fiche"></div></article>
        </section>
        <section class="duo">
          <article class="bloc bloc--dirigeants">
            <h2 class="bloc__titre">${ic('users')}<span>${esc(f.dirigeantsTitre)}</span></h2>
            <ul class="dirigeants">${f.dirigeants
              .map((d) => `<li class="dirigeant"><div><strong>${esc(d.nom)}</strong>${d.qualite ? `<span>${esc(d.qualite)}</span>` : ''}</div>${ic('building')}</li>`)
              .join('')}</ul>
          </article>
          <article class="bloc bloc--finances">
            <h2 class="bloc__titre">${ic('euro')}<span>Données Financières</span></h2>
            <div class="finances">
              <div class="finance"><span class="finance__label">${esc(f.finance.caLabel)}</span><strong class="finance__valeur">${esc(f.finance.ca)}</strong></div>
              <div class="finance finance--${f.finance.rnPositif ? 'positif' : 'negatif'}"><span class="finance__label">${esc(f.finance.rnLabel)}</span><strong class="finance__valeur">${esc(f.finance.rn)}</strong></div>
            </div>
            <p class="finance__pied">${ic('calendar')}<span>Créé le <strong class="num">${esc(f.creeLe)}</strong></span></p>
          </article>
        </section>
      </main>
    </div>`;
  }

  function construire() {
    const ecrans = {
      resultats:
        appBureau({ rayon: '1km', panne: false, colonne: `${onglets('zone', false)}<div class="zone">${ratioCarte()}${fermeturesCarte(6)}</div>` }) +
        appMobile({ rayon: '1km', panne: false, vue: 'map' }) +
        appMobile({ rayon: '1km', panne: false, vue: 'kpis' }),
      liste: appBureau({ rayon: '1km', panne: false, colonne: colonneListe(false) }) + appMobile({ rayon: '1km', panne: false, vue: 'list' }),
      fiche: fiche(),
      panne: appBureau({ rayon: '2km', panne: true, colonne: colonneListe(true) }) + appMobile({ rayon: '2km', panne: true, vue: 'map' }),
    };
    document.querySelectorAll('[data-ecran]').forEach((s) => {
      s.insertAdjacentHTML('beforeend', ecrans[s.dataset.ecran]);
    });
  }

  // ---------- Leaflet ----------
  const css = (nom) => getComputedStyle(document.documentElement).getPropertyValue(nom).trim();
  function initCartes() {
    // Les 3 fonds de l'appli (CarteConcurrence.jsx) : « Sombre » = tuiles OSM + filtre d'inversion.
    const FONDS = {
      osm: { url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', attribution: '&copy; OpenStreetMap contributors', subdomains: 'abc' },
      osmfr: { url: 'https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', attribution: '&copy; OpenStreetMap France', subdomains: 'abc' },
      dark: { url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', attribution: '&copy; OpenStreetMap contributors', subdomains: 'abc' },
    };
    const T = FONDS[P.fondActif || 'osm'];
    let enAttente = 0;
    document.querySelectorAll('.carte').forEach((el) => {
      if (!el.checkVisibility()) return;
      const mode = el.dataset.mode;
      const fiche = mode === 'fiche';
      const centre = fiche ? [G.fiche.lat, G.fiche.lng] : G.cible;
      const zoom = fiche ? 16 : mode === 'panne' ? (P.zoomPanne || 13) : (P.zoomResultats || 14);
      const map = L.map(el, { center: centre, zoom, zoomControl: true, attributionControl: true, scrollWheelZoom: false });
      enAttente += 1;
      const couche = L.tileLayer(T.url, { attribution: T.attribution, subdomains: T.subdomains || 'abcd', maxZoom: 19, detectRetina: false }).addTo(map);
      couche.once('load', () => { enAttente -= 1; if (enAttente === 0) document.documentElement.dataset.cartes = 'pretes'; });
      if (fiche) {
        L.marker([G.fiche.lat, G.fiche.lng], { icon: L.divIcon({ className: 'mq-wrap', html: '<span class="mq mq--fiche"></span>', iconSize: [22, 22], iconAnchor: [11, 11], popupAnchor: [0, -12] }) })
          .bindPopup(`<strong>${esc(G.fiche.nom)}</strong><br/>${esc(G.fiche.adresse)}`, { maxWidth: 230, autoPan: true, autoPanPaddingTopLeft: [56, 12], autoPanPaddingBottomRight: [12, 12] })
          .addTo(map)
          .openPopup();
        return;
      }
      L.circle(G.cible, {
        radius: Number(el.dataset.rayon),
        color: css('--carte-cercle'),
        weight: Number(css('--carte-cercle-epaisseur') || 2),
        dashArray: css('--carte-cercle-tirets') || null,
        fillColor: css('--carte-cercle'),
        fillOpacity: Number(css('--carte-cercle-opacite') || 0.08),
        interactive: false,
      }).addTo(map);
      if (mode !== 'panne') {
        const s = P.tailleMarqueur || 16;
        G.places.forEach((p) => {
          if (typeof p.lat !== 'number') return;
          L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'mq-wrap', html: `<span class="mq mq--${niveau(p.threat)}"></span>`, iconSize: [s, s], iconAnchor: [s / 2, s / 2] }) }).addTo(map);
        });
      }
      const sp = P.tailleProjet || 22;
      L.marker(G.cible, { zIndexOffset: 1000, icon: L.divIcon({ className: 'mq-wrap', html: '<span class="mq mq--projet"></span>', iconSize: [sp, sp], iconAnchor: [sp / 2, sp / 2] }) }).addTo(map);
    });
    if (enAttente === 0) document.documentElement.dataset.cartes = 'pretes';
  }

  construire();
  window.addEventListener('load', initCartes);
})();
