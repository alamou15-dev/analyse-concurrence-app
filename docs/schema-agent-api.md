# Schéma simplifié — Appels API de `test_deepseek.js`

Voici l'ordre simplifié des appels API effectués par DeepSeek dans [test_deepseek.js](../src/api/test_deepseek.js) :

```mermaid
flowchart TD
    A["1. Entrée : lookupBrandAgent(query)"] --> B["2. OpenRouter (DeepSeek)\nAnalyse la demande + choisit les outils"]
    B --> C["3. Tour 1 (en parallèle)\n• API Entreprises (recherche-entreprises.api.gouv.fr)\n• Brave Web Search (site web & réseaux)"]
    C --> D["4. OpenRouter (DeepSeek)\nRécupère le SIREN trouvé"]
    D --> E["5. Tour 2 (en parallèle)\n• INSEE Sirene (api.insee.fr)\n• BODACC (bodacc-datadila.opendatasoft.com)\n• Brave Web Search (réseaux manquants)"]
    E --> F["6. OpenRouter (DeepSeek)\nSynthétise et renvoie le JSON final"]
```

## Étapes résumées

1. **OpenRouter (DeepSeek)** reçoit la requête (`nom`, `ville`, `secteur`).
2. **Tour 1 (parallèle)** : DeepSeek appelle `recherche-entreprises.api.gouv.fr` + **Brave Web Search** pour trouver le **SIREN**, le site officiel et les réseaux sociaux.
3. **Tour 2 (parallèle)** : avec le SIREN obtenu, DeepSeek appelle **INSEE Sirene** (état actif/fermé, SIRET, NAF) + **BODACC** (annonces légales) + **Brave** si un réseau manque.
4. **Dernier tour** : DeepSeek fusionne toutes les réponses et retourne le **JSON final** (`11` champs). *(Limite : `8` tours max.)*

