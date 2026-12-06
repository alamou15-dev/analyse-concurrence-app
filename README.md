# Analyse de la Concurrence Locale (GéoConcurrence Pro)

Application web qui aide un **futur commerçant ou entrepreneur** à étudier la concurrence autour d'une adresse avant de s'installer : elle affiche sur une carte les établissements **actifs** du même secteur, leur note de menace (expliquée), la densité de la zone, le nombre d'habitants par concurrent dans la commune et les fermetures récentes du secteur. Toutes les données viennent d'**API publiques de l'État** (aucune donnée inventée).

> Projet de formation. L'idée et les croquis sont de l'élève (`docs/presentation-idee.md`, `docs/wireframes/`) ; le code a été écrit avec l'aide d'outils d'IA (voir `.agent/skills/`).

## Fonctionnalités

| Écran / zone | Ce qu'on y trouve |
| --- | --- |
| En-tête | Secteur d'activité (codes NAF), rayon (500 m → 5 km), recherche d'adresse avec suggestions, bouton GPS |
| Indicateurs | Acteurs dans le rayon, densité / km², saturation, score d'opportunité, **habitants par concurrent** |
| Liste | Fiches des concurrents triées par distance, **note de menace avec bouton « i »** qui détaille le calcul, filtre par nom / SIRET |
| Analyse de la zone | **Ratio habitants / concurrent** et **fermetures des 3 dernières années** dans la commune (liste avec date et SIRET) |
| Carte | Leaflet + OpenStreetMap, point cible déplaçable, cercle du rayon, marqueurs colorés par menace |
| Fiche concurrent (`/concurrent`) | Détail d'une entreprise (dirigeants, finances publiées, labels…) |

Sur téléphone (< 1024 px) : carte avec volet « Synthèse Zone », onglets **Carte / Concurrents / Analyse** en bas d'écran.

### Note de menace (comment elle est calculée)

Trois critères sont additionnés (total sur 8 points) — code : `src/utils/threat.js`, tests : `tests/threat.test.js`.

| Critère | Barème |
| --- | --- |
| Proximité (distance à vol d'oiseau, Haversine) | ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou distance inconnue : 1 pt |
| Effectif salarié (tranche INSEE) | 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt |
| Ancienneté (année de création) | 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt |

Niveau : **6 pts et plus = Élevé**, **4 à 5 = Modéré**, **moins de 4 = Faible**. C'est un indicateur simple : il ne mesure ni le chiffre d'affaires, ni la qualité, ni la clientèle.

## Stack technique

- [Astro 7](https://astro.build) (pages statiques) + îles **React 19** (`client:only`)
- **Tailwind CSS 4** + variables de `src/styles/tokens.css` (design system : `docs/design-system/`)
- **Leaflet** (carte) avec tuiles OpenStreetMap
- **axios** (appels HTTP), **lucide-react** (icônes)
- **Vitest** (tests unitaires des fonctions de calcul et des appels API simulés)
- `apify-client` : uniquement pour les scripts d'essai locaux de `secret/` (non versionnés), pas pour l'application

## Installation et lancement en local

Prérequis : Node.js 22.23.4 ou plus récent (exigé par Astro 7 ; testé avec Node 24.13) et npm.

```bash
npm ci            # installe les dépendances exactes du package-lock.json
npm run dev       # serveur de développement : http://localhost:4321
npm run test      # tests unitaires (Vitest)
npm run build     # build de production dans dist/
npm run preview   # sert le build de production
```

## Variables d'environnement

L'application web **n'a besoin d'aucune clé** : les API utilisées sont publiques et gratuites.

| Variable | Utilisée par | Obligatoire |
| --- | --- | --- |
| `APIFY_TOKEN` | scripts d'essai `secret/*.js` (Apify : Google Maps, Instagram, Facebook…) | Non (seulement pour ces scripts) |

```bash
cp .env.example .env          # puis renseigner APIFY_TOKEN dans .env
node --env-file=.env secret/test_api_google_search.js
```

`.env` et `secret/` sont dans `.gitignore` : un jeton ne doit **jamais** être écrit dans le code ni commité. Si un jeton a été commité par erreur, il faut le **régénérer** dans la console Apify (le supprimer du code ne suffit pas, il reste dans l'historique git).

## API externes utilisées et fonctionnement

### 1. Géocodage d'adresse — Géoplateforme IGN

- **Endpoint** : `GET https://data.geopf.fr/geocodage/search` (`src/services/apiClient.js`)
- **Paramètres** : `q` (texte saisi, ≥ 3 caractères, appel 300 ms après la dernière frappe), `limit=5`
- **Données exploitées** : `properties.label`, `properties.postcode`, `geometry.coordinates` (longitude, latitude)
- **Erreurs** : en cas d'échec, la liste de suggestions est simplement vidée

### 2. Concurrents autour du point — API Recherche d'entreprises (DINUM)

- **Endpoint** : `GET https://recherche-entreprises.api.gouv.fr/near_point` (`fetchNearbyCompetitors`, `src/services/entreprisesApi.js`)
- **Paramètres** : `lat`, `long`, `radius` (en km, ≤ 50), `activite_principale` (codes NAF du secteur, séparés par des virgules), `per_page=25`, `page`. Les 4 premières pages (100 entreprises) sont chargées en parallèle, puis « Charger +25 ».
- **Données exploitées** : pour chaque entreprise, l'établissement actif (`matching_etablissements[].etat_administratif = "A"`) : enseigne, SIRET, adresse, latitude/longitude, tranche d'effectif, date de création. La distance est recalculée (formule de Haversine, `src/utils/geo.js`).
- **Recherche par nom** : `GET https://recherche-entreprises.api.gouv.fr/search?q=…&etat_administratif=A&per_page=25` quand on tape ≥ 2 caractères dans le filtre.
- **Fiche détaillée** : `GET https://recherche-entreprises.api.gouv.fr/search?q=<SIREN>&per_page=1`.
- Remarque mesurée : `etat_administratif` n'est pas documenté pour `/near_point` et n'y change pas les résultats ; le tri actif/fermé est donc fait côté application.

### 3. Population et ratio habitants / concurrent — geo.api.gouv.fr + Recherche d'entreprises

- **Commune du point** : `GET https://geo.api.gouv.fr/communes?lat=…&lon=…&fields=nom,code,population` (`fetchCommuneAtPoint`, `src/services/zoneApi.js`). On interroge par **coordonnées** plutôt que par `codePostal` (également supporté par l'API) car un code postal peut couvrir plusieurs communes ; les coordonnées donnent la commune exacte. Pour **Paris, Lyon et Marseille**, on redemande avec `type=arrondissement-municipal`, car les établissements y sont codés par arrondissement (ex. 75108).
- **Concurrents dans la commune** : `GET https://recherche-entreprises.api.gouv.fr/search?code_commune=…&activite_principale=…&per_page=25&page=…`, toutes les pages (entreprises actives et cessées). On compte les **établissements ouverts situés dans la commune** (dédoublonnés par SIRET).
- **Affichage** : « 1 concurrent pour N habitants » avec N = population municipale INSEE ÷ établissements ouverts. Calculé sur la **commune entière**, pas sur le rayon. Aucune « moyenne » n'est affichée : il n'existe pas de valeur de référence sourcée par l'API, et l'application n'en invente pas.

### 4. Fermetures récentes — Recherche d'entreprises

- Même lecture que ci-dessus (une seule série de requêtes sert aux deux indicateurs).
- L'API ne propose **ni filtre par date de fermeture, ni filtre d'état sur les établissements, ni tri** (`etat_administratif` ne vaut que `A` ou `C` et porte sur l'entreprise). On lit donc toutes les pages et on garde les établissements **fermés** (`etat_administratif = "F"`) **situés dans la commune** dont la `date_fermeture` est comprise entre aujourd'hui moins 3 ans et aujourd'hui. Cela inclut les entreprises cessées **et** les sites fermés d'entreprises encore actives (chaînes). Attention : Sirene ne distingue pas une fermeture définitive d'un **transfert d'adresse** ; un déménagement compte donc aussi (c'est écrit à l'écran : « cessation d'activité ou déménagement »).
- **Affichage** : « X établissements du même secteur fermés depuis le JJ/MM/AAAA », liste triée du plus récent au plus ancien (enseigne, adresse, date, SIRET).

### Gestion des erreurs et limites de débit

- **Limite de l'API Recherche d'entreprises** : 7 requêtes/s par adresse IP (30/s par opérateur). Au-delà : **HTTP 429** avec l'en-tête **`Retry-After`** (délai en secondes).
- En cas de 429 pendant la lecture « commune », l'application réessaie 2 fois (attente = `Retry-After`, 10 s au plus, sinon 2 s). Elle espace les pages de cette lecture de 170 ms (≈ 6 requêtes/s au maximum), démarre cette lecture après celle des concurrents, met en cache le résultat par commune + secteur (changer de rayon ne relance rien) et plafonne à **60 pages** (1 500 entreprises). Au-delà, le résultat est annoncé comme **partiel** (« au moins X »).
- **Panne réseau, erreur 5xx ou 429** : un bandeau rouge « ⚠️ Service indisponible : aucune donnée affichée » apparaît avec le message (et le délai `Retry-After` s'il est fourni) et un bouton **Réessayer**. La liste et les indicateurs sont vidés (affichés « — ») : l'application **n'affiche jamais de données d'exemple**, car de faux concurrents (avec de faux SIRET) pourraient être pris pour des vrais et fausser une décision.
- Les annulations (nouvelle recherche avant la fin de la précédente, via `AbortController`) ne sont pas traitées comme des erreurs.

## Structure du projet

```
src/
  components/   ExplorerApp (écran principal), CarteConcurrence (carte), ThreatInfo (détail de la note),
                ZoneInsights + useZoneInsights (ratio et fermetures), ConcurrentDetail (fiche)
  services/     apiClient.js (géocodage), entreprisesApi.js (concurrents), zoneApi.js (commune, ratio, fermetures)
  utils/        geo.js (Haversine), threat.js (note de menace), zone.js (calculs ratio / fermetures)
  pages/        index.astro, concurrent.astro
tests/          tests Vitest
docs/           idée du projet, wireframes, design system
secret/         scripts d'essai Apify (non versionnés, jeton dans .env)
```

## Livrables présents dans ce dépôt

1. Idée du projet : `docs/presentation-idee.md`
2. Wireframes papier / maquette : `docs/wireframes/`
3. Design System : `docs/design-system/`
4. Skills IA : `.agent/skills/`
5. Code source : `src/` — tests : `tests/`

## Limites connues

- **Ratio sur la commune, pas sur le rayon** : la population n'est disponible qu'à la commune (ou l'arrondissement). Dans une commune très étendue ou à cheval sur plusieurs quartiers, le ratio peut différer de la réalité du quartier visé.
- **Secteur = activité principale de l'entreprise** : `activite_principale` filtre sur l'unité légale, pas sur l'établissement. Un établissement d'une entreprise de restauration peut donc être un bureau ou une cuisine centrale, et inversement un commerce dont la maison-mère a un autre code NAF n'apparaît pas.
- **Grandes villes** : au-delà de 1 500 entreprises du secteur dans la commune (ex. certains arrondissements de Paris), ratio et fermetures sont partiels et affichés « au moins / au plus ».
- **Établissements par entreprise** : on utilise les établissements que l'API renvoie dans `matching_etablissements` (première page, paramètre `page_etablissements` non parcouru). Une enseigne avec un très grand nombre de sites dans la même commune pourrait être sous-comptée.
- **Fermeture ≠ faillite** : un établissement « fermé » peut avoir simplement déménagé (voir plus haut).
- **Entreprises non diffusibles** : l'API exclut les entreprises qui ont demandé la non-diffusion de leurs données ; elles ne sont pas comptées.
- **Note de menace et score d'opportunité** : heuristiques simples (pas de chiffre d'affaires, d'avis clients ni de fréquentation).
- La durée de chargement de l'analyse de zone dépend du nombre d'entreprises (environ 5 à 15 s pour une commune de 50 000 à 80 000 habitants).
- Pas de compte utilisateur ni de sauvegarde côté serveur.
