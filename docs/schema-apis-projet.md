# Schéma simplifié des appels API du projet

Vue d'ensemble de toutes les API appelées par l'application (côté navigateur et côté serveur).

```mermaid
flowchart LR
    UI["Interface Web (ExplorerApp & ConcurrentDetail)"]

    subgraph Public["APIs Publiques (sans clé, depuis le navigateur)"]
        GEO["Géoplateforme IGN\n(Adresse -> GPS)"]
        ENT["API Recherche Entreprises\n(Concurrents & SIRET)"]
        COMM["API Géo Communes\n(Population INSEE)"]
        OSM["OpenStreetMap\n(Cartes Leaflet)"]
    end

    subgraph Server["Middlewares Serveur Astro (/api/*)"]
        BL["/api/brand-lookup\n(Agent DeepSeek)"]
        BV["/api/brand-verify\n(Décision liquid/d1.3-ultra)"]
        BS["/api/brand-screenshot\n(Capture Selenium)"]
        HL["/api/hunter-logo\n(Proxy Logo)"]
        SS["/api/scrape-social\n(Bouton Actualiser)"]
    end

    subgraph External["APIs Externes (avec clés .env ou officielles)"]
        OR["OpenRouter\n(DeepSeek & Liquid)"]
        BR["Brave Web Search\n(Site & Réseaux sociaux)"]
        INSEE["INSEE Sirene V3.11\n(Établissements & État)"]
        BODACC["BODACC\n(Annonces légales)"]
        HUNTER["Hunter.io\n(Logos)"]
        APIFY["Apify\n(Posts Instagram / Facebook)"]
    end

    UI --> GEO
    UI --> ENT
    UI --> COMM
    UI --> OSM

    UI --> BL
    UI --> BV
    UI --> BS
    UI --> HL
    UI --> SS

    BL --> OR
    BL --> ENT
    BL --> BR
    BL --> INSEE
    BL --> BODACC

    BV --> OR
    HL --> HUNTER
    SS --> APIFY
```

## Détail rapide

- **Navigateur (temps réel, sans clé)** :
  - `data.geopf.fr/geocodage/search` : autocomplétion d'adresse ([apiClient.js](../src/services/apiClient.js)).
  - `recherche-entreprises.api.gouv.fr` : concurrents autour du point, recherche par nom, fiche entreprise ([entreprisesApi.js](../src/services/entreprisesApi.js), [zoneApi.js](../src/services/zoneApi.js)).
  - `geo.api.gouv.fr/communes` : population municipale INSEE ([zoneApi.js](../src/services/zoneApi.js)).
  - `tile.openstreetmap.org` : fonds de carte Leaflet ([CarteConcurrence.jsx](../src/components/CarteConcurrence.jsx), [ConcurrentDetail.jsx](../src/components/ConcurrentDetail.jsx)).
- **Serveur Astro (via middlewares)** :
  - `/api/brand-lookup` → [test_deepseek.js](../src/api/test_deepseek.js) orchestre **OpenRouter (DeepSeek)** + **Brave Web Search** + **API Entreprises** + **INSEE Sirene V3.11** + **BODACC**.
  - `/api/brand-verify` → **OpenRouter (`liquid/d1.3-ultra`)** valide chaque champ ([brandLookup.js](../src/server/brandLookup.js)).
  - `/api/brand-screenshot` → **Selenium** capture le site officiel ([brandLookup.js](../src/server/brandLookup.js)).
  - `/api/hunter-logo` → **Hunter.io** récupère le logo ([brandLookup.js](../src/server/brandLookup.js)).
  - `/api/scrape-social` → **Apify** récupère les derniers posts Instagram/Facebook sur clic du bouton « Actualiser » ([scrapper2.js](../src/api/scrapper2.js)).

