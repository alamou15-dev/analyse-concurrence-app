// Généré par docs/refonte/outils/generer-donnees.mjs — ne pas modifier à la main.
// Instantané pris le 2026-12-04 avec les services de l'appli (src/services/entreprisesApi.js, zoneApi.js) : point Place de la Défense 92800 Puteaux (data.geopf.fr), secteur Restauration, rayon 1 km. Valeurs identiques aux captures _captures/.
window.GC = {
 "source": "Instantané pris le 2026-12-04 avec les services de l'appli (src/services/entreprisesApi.js, zoneApi.js) : point Place de la Défense 92800 Puteaux (data.geopf.fr), secteur Restauration, rayon 1 km. Valeurs identiques aux captures _captures/.",
 "cible": [
  48.891676,
  2.241092
 ],
 "cibleLabel": "48.8917, 2.2411",
 "secteurs": [
  {
   "id": "restauration",
   "label": "Restauration (56.10A,56.10C)"
  },
  {
   "id": "boulangerie",
   "label": "Boulangerie & Pâtisserie (10.71C)"
  },
  {
   "id": "coiffure",
   "label": "Coiffure & Esthétique (96.02A)"
  },
  {
   "id": "fitness",
   "label": "Sport & Fitness (93.13Z)"
  },
  {
   "id": "immobilier",
   "label": "Agence immobilière (68.31Z)"
  },
  {
   "id": "commerce",
   "label": "Commerce alimentaire (47.11B)"
  },
  {
   "id": "pharmacie",
   "label": "Pharmacie & Santé (47.73Z)"
  }
 ],
 "adresse": "Place de la Défense 92800 Puteaux",
 "totalResults": 1286,
 "kpi": {
  "acteursLabel": "Acteurs (1,00 km)",
  "acteursPanneLabel": "Acteurs (2,00 km)",
  "acteurs": "64",
  "densite": "20,4 / km²",
  "densiteMobile": "20.4 / km²",
  "densiteFeuille": "20.4/km²",
  "saturation": "Saturé",
  "saturationNiveau": "Élevé",
  "score": "27 / 100",
  "scoreFeuille": "27/100",
  "scoreValeur": 27,
  "hab": "1 pour 194 hab.",
  "commune": "Commune : Courbevoie"
 },
 "ratio": {
  "valeur": "1 concurrent pour 194 hab.",
  "note": "Courbevoie : 82 902 habitants (population municipale INSEE, geo.api.gouv.fr) ÷ 427 établissements ouverts du secteur dans la commune (API Recherche d’entreprises). Calculé sur la commune entière, pas sur le rayon choisi."
 },
 "fermetures": {
  "nombre": "133",
  "phrase": "établissements du même secteur fermés depuis le 04/12/2023 (3 ans) à Courbevoie",
  "precision": "(cessation d’activité ou déménagement)",
  "items": [
   {
    "name": "SOCIETE NOUVELLE HIGH NOON QUALITY FOOD",
    "address": "17 - 19 17 RUE DES FAUVELLES 92400 COURBEVOIE",
    "ligne": "Fermé le 04/11/2026 · SIRET 48231222000031"
   },
   {
    "name": "SIMRIK",
    "address": "52 AVENUE MARCEAU 92400 COURBEVOIE",
    "ligne": "Fermé le 31/10/2026 · SIRET 94799584100014"
   },
   {
    "name": "MER SEA LA DEFENSE",
    "address": "86 ESPLANADE DU GENERAL DE GAULLE 92400 COURBEVOIE",
    "ligne": "Fermé le 28/10/2026 · SIRET 88080241800017"
   },
   {
    "name": "CLASICO ARGENTINO",
    "address": "66 RUE JP TIMBAUD 92400 COURBEVOIE",
    "ligne": "Fermé le 22/10/2026 · SIRET 53284019600143"
   },
   {
    "name": "COMPTOIRS GUSTAVE",
    "address": "66 RUE JEAN-PIERRE TIMBAUD 92400 COURBEVOIE",
    "ligne": "Fermé le 21/10/2026 · SIRET 10040783200029"
   },
   {
    "name": "B.E.C",
    "address": "77 AVENUE DE LA REPUBLIQUE 92400 COURBEVOIE",
    "ligne": "Fermé le 19/10/2026 · SIRET 81778621300014"
   }
  ],
  "voirTout": "Voir les 133 fermetures"
 },
 "seuils": "Seuils : 6 pts et plus = Élevé · 4 à 5 = Modéré · moins de 4 = Faible. Indicateur simple, à croiser avec une visite terrain (il ne mesure ni le chiffre d’affaires ni la qualité).",
 "places": [
  {
   "id": "44533010300034",
   "name": "CAFE SIRENE FRANCE (STARBUCKS COFFEE)",
   "siret": "44533010300034",
   "siren": "445330103",
   "category": "56.10C",
   "address": "5 A 7 5 PLACE DE LA DEFENSE 92400 COURBEVOIE",
   "lat": 48.891693461,
   "lng": 2.2411277166,
   "effectifLabel": "10–19 salariés",
   "distanceLabel": "3 m",
   "threat": "Élevé",
   "detail": {
    "total": 8,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "3 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2003 (23 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "80093874800053",
   "name": "KOEDO FRANCE",
   "siret": "80093874800053",
   "siren": "800938748",
   "category": "56.10A",
   "address": "77-86 TABLE SQUARE 77 PLACE DE LA DEFENSE 92400 COURBEVOIE",
   "lat": 48.891402509,
   "lng": 2.2415649826,
   "effectifLabel": "6–9 salariés",
   "distanceLabel": "46 m",
   "threat": "Élevé",
   "detail": {
    "total": 7,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "46 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+2 / 3",
      "libelle": "3 à 9 salariés",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2020 (6 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "83107102200030",
   "name": "PICTO LA DEFENSE",
   "siret": "83107102200030",
   "siren": "831071022",
   "category": "56.10C",
   "address": "STAT ESPLANA DEFENSE METRO LIGNE 1 VOIE DES BATISSEURS 92400 COURBEVOIE",
   "lat": 48.891162386,
   "lng": 2.2424030219,
   "effectifLabel": "3–5 salariés",
   "distanceLabel": "112 m",
   "threat": "Élevé",
   "detail": {
    "total": 7,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "112 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+2 / 3",
      "libelle": "3 à 9 salariés",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2018 (8 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "98049890100241",
   "name": "DOUGHNUTS MANUFACTURING & RETAIL",
   "siret": "98049890100241",
   "siren": "980498901",
   "category": "56.10C",
   "address": "WESTFIELD LES QUATRE TEMPS - 92092 PARIS LA DEFENSE 15 PARVIS DE LA DEFENSE 92800 PUTEAUX",
   "lat": 48.8906419178659,
   "lng": 2.2415470119169,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "120 m",
   "threat": "Modéré",
   "detail": {
    "total": 4,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "120 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+0 / 2",
      "libelle": "Créé en 2025 : récent (< 2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "84332242100051",
   "name": "BIG TOP",
   "siret": "84332242100051",
   "siren": "843322421",
   "category": "56.10C",
   "address": "CENTRE WESTFIELD LES QUATRE TEMPS 15 PARVIS DE LA DEFENSE 92800 PUTEAUX",
   "lat": 48.8906419178659,
   "lng": 2.2415470119169,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "120 m",
   "threat": "Modéré",
   "detail": {
    "total": 4,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "120 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+0 / 2",
      "libelle": "Créé en 2025 : récent (< 2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "90060908200053",
   "name": "NACHOS",
   "siret": "90060908200053",
   "siren": "900609082",
   "category": "56.10C",
   "address": "CENTRE COMMERCIAL WESTIFIELD 15 PLACE DE LA DEFENSE 92800 PUTEAUX",
   "lat": 48.8906398502349,
   "lng": 2.24154714432354,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "120 m",
   "threat": "Modéré",
   "detail": {
    "total": 4,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "120 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+0 / 2",
      "libelle": "Créé en 2025 : récent (< 2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "84286461301172",
   "name": "QUICK",
   "siret": "84286461301172",
   "siren": "842864613",
   "category": "56.10C",
   "address": "CENTRE CO. WESTFIELD LES QUATRE TEMPS 15 LE PARVIS 92800 PUTEAUX",
   "lat": 48.8905658118936,
   "lng": 2.23979910128977,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "155 m",
   "threat": "Modéré",
   "detail": {
    "total": 5,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "155 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2023 (3 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "75121879300063",
   "name": "YOGURT FACTORY",
   "siret": "75121879300063",
   "siren": "751218793",
   "category": "56.10C",
   "address": "CTRE CIAL DES 4 TEMPS TUNNEL NANTER 15 LE PARVIS 92800 PUTEAUX",
   "lat": 48.8905658118936,
   "lng": 2.23979910128977,
   "effectifLabel": "6–9 salariés",
   "distanceLabel": "155 m",
   "threat": "Élevé",
   "detail": {
    "total": 7,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "155 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+2 / 3",
      "libelle": "3 à 9 salariés",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2016 (10 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "81990278400100",
   "name": "BURGER KING",
   "siret": "81990278400100",
   "siren": "819902784",
   "category": "56.10C",
   "address": "15 LE PARVIS 92800 PUTEAUX",
   "lat": 48.8905658118936,
   "lng": 2.23979910128977,
   "effectifLabel": "100–199 salariés",
   "distanceLabel": "155 m",
   "threat": "Élevé",
   "detail": {
    "total": 8,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "155 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2016 (10 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "84336421700045",
   "name": "LA BRIGADE",
   "siret": "84336421700045",
   "siren": "843364217",
   "category": "56.10A",
   "address": "CTRE COM WESTFIELD LES 4 TEMPS 15 LE PARVIS 92800 PUTEAUX",
   "lat": 48.8905658118936,
   "lng": 2.23979910128977,
   "effectifLabel": "20–49 salariés",
   "distanceLabel": "155 m",
   "threat": "Élevé",
   "detail": {
    "total": 8,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "155 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2021 (5 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "90168729300026",
   "name": "DOPPIO MALTO",
   "siret": "90168729300026",
   "siren": "901687293",
   "category": "56.10A",
   "address": "15 LE PARVIS 92800 PUTEAUX",
   "lat": 48.8905658118936,
   "lng": 2.23979910128977,
   "effectifLabel": "20–49 salariés",
   "distanceLabel": "155 m",
   "threat": "Élevé",
   "detail": {
    "total": 7,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "155 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2022 (4 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "94924059200038",
   "name": "QUICK",
   "siret": "94924059200038",
   "siren": "949240592",
   "category": "56.10C",
   "address": "CC WESTFIELD LES QUATRE TEMPS 15 LE PARVIS 92800 PUTEAUX",
   "lat": 48.8905658118936,
   "lng": 2.23979910128977,
   "effectifLabel": "50–99 salariés",
   "distanceLabel": "155 m",
   "threat": "Élevé",
   "detail": {
    "total": 7,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "155 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2023 (3 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "80136322700092",
   "name": "BURGER KING",
   "siret": "80136322700092",
   "siren": "801363227",
   "category": "68.20B",
   "address": "15 PARVIS DE LA DEFENSE CENTRE CIAL LES 4 TEMPS 92800 PUTEAUX",
   "lat": 48.890486474,
   "lng": 2.2399239936,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "157 m",
   "threat": "Élevé",
   "detail": {
    "total": 6,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "157 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2015 (11 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "53470477000088",
   "name": "TERMINUS CHOCOLAS",
   "siret": "53470477000088",
   "siren": "534704770",
   "category": "56.10C",
   "address": "CENTRE COMMERCIAL STATION DEFENSE RER 92800 PUTEAUX",
   "lat": 48.8916819449424,
   "lng": 2.2388881424398,
   "effectifLabel": "20–49 salariés",
   "distanceLabel": "161 m",
   "threat": "Élevé",
   "detail": {
    "total": 8,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "161 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2016 (10 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "43343282000192",
   "name": "COJEAN",
   "siret": "43343282000192",
   "siren": "433432820",
   "category": "56.10C",
   "address": "- CNIT - 2 PLACE DE LA DEFENSE 92800 PUTEAUX",
   "lat": 48.8923411742762,
   "lng": 2.23896166844856,
   "effectifLabel": "10–19 salariés",
   "distanceLabel": "172 m",
   "threat": "Élevé",
   "detail": {
    "total": 8,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "172 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2009 (17 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "88179090100196",
   "name": "PRONOIA ILE DE FRANCE",
   "siret": "88179090100196",
   "siren": "881790901",
   "category": "56.10C",
   "address": "2 PLACE DE LA DEFENSE 92800 PUTEAUX",
   "lat": 48.8923411742762,
   "lng": 2.23896166844856,
   "effectifLabel": "50–99 salariés",
   "distanceLabel": "172 m",
   "threat": "Élevé",
   "detail": {
    "total": 7,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "172 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2024 (2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "37839003300157",
   "name": "LA CANTINE MONOP'DAILY",
   "siret": "37839003300157",
   "siren": "378390033",
   "category": "56.10C",
   "address": "2 PLACE DE LA DEFENSE 92800 PUTEAUX",
   "lat": 48.8923411742762,
   "lng": 2.23896166844856,
   "effectifLabel": "10–19 salariés",
   "distanceLabel": "172 m",
   "threat": "Élevé",
   "detail": {
    "total": 8,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "172 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2017 (9 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "98777941000024",
   "name": "HUBSY KITCHEN",
   "siret": "98777941000024",
   "siren": "987779410",
   "category": "56.10C",
   "address": "CNIT 2 PLACE DE LA DEFENSE 92800 PUTEAUX",
   "lat": 48.8923411742762,
   "lng": 2.23896166844856,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "172 m",
   "threat": "Modéré",
   "detail": {
    "total": 5,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "172 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2024 (2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "91451288400034",
   "name": "SARL MA PETITE BUTTE BOBIGNY",
   "siret": "91451288400034",
   "siren": "914512884",
   "category": "56.10A",
   "address": "2 PLACE DE LA DEFENSE 92800 PUTEAUX",
   "lat": 48.8923411742762,
   "lng": 2.23896166844856,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "172 m",
   "threat": "Modéré",
   "detail": {
    "total": 5,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "172 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2023 (3 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "84926105200310",
   "name": "LA FRAICHERIE",
   "siret": "84926105200310",
   "siren": "849261052",
   "category": "56.10C",
   "address": "CENTRE CCIAL AUCHAN LES 4 TEMPS LE PARVIS 92800 PUTEAUX",
   "lat": 48.8902458470016,
   "lng": 2.23968869975849,
   "effectifLabel": "3–5 salariés",
   "distanceLabel": "189 m",
   "threat": "Élevé",
   "detail": {
    "total": 7,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "189 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+2 / 3",
      "libelle": "3 à 9 salariés",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2020 (6 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "84082916200030",
   "name": "FOODERIA",
   "siret": "84082916200030",
   "siren": "840829162",
   "category": "56.10C",
   "address": "COEUR DEFFENSE II 90 AV DU GEN DE GAULLE 92400 COURBEVOIE",
   "lat": 48.891018039,
   "lng": 2.244181399,
   "effectifLabel": "3–5 salariés",
   "distanceLabel": "237 m",
   "threat": "Élevé",
   "detail": {
    "total": 6,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "237 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+2 / 3",
      "libelle": "3 à 9 salariés",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2023 (3 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "58215004101023",
   "name": "POMME DE PAIN LES TERRASSES",
   "siret": "58215004101023",
   "siren": "582150041",
   "category": "56.10C",
   "address": "PL DES TERRASSES CENTRE CIAL LES 4 TEMPS 92800 PUTEAUX",
   "lat": 48.8910949714436,
   "lng": 2.23794420878513,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "239 m",
   "threat": "Élevé",
   "detail": {
    "total": 6,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "239 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 1999 (27 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "52979577500020",
   "name": "WAFFLE FACTORY",
   "siret": "52979577500020",
   "siren": "529795775",
   "category": "56.10C",
   "address": "15 PARVIS DE LA DEFENSE CENTRE CIAL LES 4 TEMPS 92800 PUTEAUX",
   "lat": 48.8910949714436,
   "lng": 2.23794420878513,
   "effectifLabel": "10–19 salariés",
   "distanceLabel": "239 m",
   "threat": "Élevé",
   "detail": {
    "total": 8,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "239 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2011 (15 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "90773419800316",
   "name": "POPEYES FAMOUS LOUISIANA CHICKEN",
   "siret": "90773419800316",
   "siren": "907734198",
   "category": "56.10C",
   "address": "CENTRE COMMERCIAL LES 4 TEMPS-LOTS PB104B 15 PLACE DE LA DEFENSE 92800 PUTEAUX",
   "lat": 48.8913841429934,
   "lng": 2.23766720454458,
   "effectifLabel": "50–99 salariés",
   "distanceLabel": "252 m",
   "threat": "Élevé",
   "detail": {
    "total": 7,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "252 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2024 (2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "81517352100288",
   "name": "JOE & THE JUICE",
   "siret": "81517352100288",
   "siren": "815173521",
   "category": "56.10C",
   "address": "IMMEUBLE CŒUR DEFENSE 80 ESPLANADE DU GENERAL DE GAULLE 92400 COURBEVOIE",
   "lat": 48.8904626526976,
   "lng": 2.24410265301231,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "258 m",
   "threat": "Modéré",
   "detail": {
    "total": 4,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "258 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+0 / 2",
      "libelle": "Créé en 2026 : récent (< 2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "90164141500020",
   "name": "PONPON",
   "siret": "90164141500020",
   "siren": "901641415",
   "category": "56.10C",
   "address": "CNIT LA DEFENSE 2 PLACE CARPEAUX 92800 PUTEAUX",
   "lat": 48.893842848,
   "lng": 2.2396361714,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "263 m",
   "threat": "Modéré",
   "detail": {
    "total": 5,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "263 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2022 (4 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "83120004300626",
   "name": "AMREST OPCO - LA DEFENSE",
   "siret": "83120004300626",
   "siren": "831200043",
   "category": "56.10C",
   "address": "CENTRE CIAL LES 4 TEMPS 92800 PUTEAUX",
   "lat": 48.890645156,
   "lng": 2.2377373513,
   "effectifLabel": "50–99 salariés",
   "distanceLabel": "271 m",
   "threat": "Élevé",
   "detail": {
    "total": 8,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "271 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2018 (8 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "53321400300030",
   "name": "PRET A MANGER",
   "siret": "53321400300030",
   "siren": "533214003",
   "category": "56.10C",
   "address": "LOT 1008 CENTRE COMMERCIAL DES 4 TEMPS PLACE DU DOME 92800 PUTEAUX",
   "lat": 48.890645156,
   "lng": 2.2377373513,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "271 m",
   "threat": "Élevé",
   "detail": {
    "total": 6,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "271 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2011 (15 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "52495923600133",
   "name": "CONCESSIONS GARES FRANCE LA DEFENSE",
   "siret": "52495923600133",
   "siren": "524959236",
   "category": "56.10C",
   "address": "CENTRE COMMERCIAL STATION DEFENSE RER 92800 PUTEAUX",
   "lat": 48.894059812,
   "lng": 2.2398981506,
   "effectifLabel": "10–19 salariés",
   "distanceLabel": "279 m",
   "threat": "Élevé",
   "detail": {
    "total": 8,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "279 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2015 (11 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "80817975800046",
   "name": "COLUMBUS CAFE",
   "siret": "80817975800046",
   "siren": "808179758",
   "category": "56.10C",
   "address": "STATION DEFENSE RER 92800 PUTEAUX",
   "lat": 48.894059812,
   "lng": 2.2398981506,
   "effectifLabel": "10–19 salariés",
   "distanceLabel": "279 m",
   "threat": "Élevé",
   "detail": {
    "total": 8,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "279 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2015 (11 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "56210010700142",
   "name": "LAURA TODD",
   "siret": "56210010700142",
   "siren": "562100107",
   "category": "56.10C",
   "address": "2 LE PARVIS 92800 PUTEAUX",
   "lat": 48.89040898,
   "lng": 2.2377780416,
   "effectifLabel": "3–5 salariés",
   "distanceLabel": "280 m",
   "threat": "Élevé",
   "detail": {
    "total": 7,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "280 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+2 / 3",
      "libelle": "3 à 9 salariés",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2020 (6 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "44891503300089",
   "name": "JOUR",
   "siret": "44891503300089",
   "siren": "448915033",
   "category": "56.10C",
   "address": "2 PASSAGE DE L'ARCHE 92800 PUTEAUX",
   "lat": 48.893226524,
   "lng": 2.2379930712,
   "effectifLabel": "3–5 salariés",
   "distanceLabel": "285 m",
   "threat": "Élevé",
   "detail": {
    "total": 7,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "285 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+2 / 3",
      "libelle": "3 à 9 salariés",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2018 (8 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "50099419900023",
   "name": "MCDONALD'S",
   "siret": "50099419900023",
   "siren": "500994199",
   "category": "56.10C",
   "address": "CENTRE CIAL LES 4 TEMPS 92800 PUTEAUX",
   "lat": 48.891282488,
   "lng": 2.2371116938,
   "effectifLabel": "100–199 salariés",
   "distanceLabel": "294 m",
   "threat": "Élevé",
   "detail": {
    "total": 8,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "294 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2008 (18 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "52295644000435",
   "name": "MIDI ET DEMI",
   "siret": "52295644000435",
   "siren": "522956440",
   "category": "56.10C",
   "address": "DALKIA TOUR EUROPE CB 14 33 PLACE DES COROLLES 92400 COURBEVOIE",
   "lat": 48.8909988035293,
   "lng": 2.24569483358624,
   "effectifLabel": "6–9 salariés",
   "distanceLabel": "345 m",
   "threat": "Élevé",
   "detail": {
    "total": 6,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "345 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+2 / 3",
      "libelle": "3 à 9 salariés",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2024 (2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "90326726800022",
   "name": "PBF LABORATOIRE",
   "siret": "90326726800022",
   "siren": "903267268",
   "category": "56.10C",
   "address": "LA DEFENSE ARCHE SUD 66 JARDINS BOIELDIEU 92800 PUTEAUX",
   "lat": 48.888801969741,
   "lng": 2.23891111276699,
   "effectifLabel": "20–49 salariés",
   "distanceLabel": "357 m",
   "threat": "Élevé",
   "detail": {
    "total": 7,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "357 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2022 (4 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "81751824400105",
   "name": "FIVE GUYS",
   "siret": "81751824400105",
   "siren": "817518244",
   "category": "56.10C",
   "address": "SS ESCALIER KOWALSKI PARTI OUEST 38 LE PARVIS 92800 PUTEAUX",
   "lat": 48.891073043712,
   "lng": 2.23621052913288,
   "effectifLabel": "50–99 salariés",
   "distanceLabel": "363 m",
   "threat": "Élevé",
   "detail": {
    "total": 8,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "363 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2017 (9 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "35275120000762",
   "name": "MEDIANCE",
   "siret": "35275120000762",
   "siren": "352751200",
   "category": "56.10C",
   "address": "1 LE PARVIS 92800 PUTEAUX",
   "lat": 48.8925435866997,
   "lng": 2.23614653955703,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "374 m",
   "threat": "Modéré",
   "detail": {
    "total": 5,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "374 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2023 (3 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "79455134100066",
   "name": "AMUNDSEN FRANCE (LE COMPTOIR BELGE)",
   "siret": "79455134100066",
   "siren": "794551341",
   "category": "56.10C",
   "address": "GARE DE LA DEFENSE GRANDE ARCHE 92800 PUTEAUX",
   "lat": 48.892522073,
   "lng": 2.2358615295,
   "effectifLabel": "6–9 salariés",
   "distanceLabel": "394 m",
   "threat": "Élevé",
   "detail": {
    "total": 7,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "394 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+2 / 3",
      "libelle": "3 à 9 salariés",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2020 (6 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "83107011500025",
   "name": "OCTOPUS",
   "siret": "83107011500025",
   "siren": "831070115",
   "category": "56.10A",
   "address": "1 PLACE DE LA DEFENSE 92800 PUTEAUX",
   "lat": 48.892537187114,
   "lng": 2.23584828253699,
   "effectifLabel": "10–19 salariés",
   "distanceLabel": "395 m",
   "threat": "Élevé",
   "detail": {
    "total": 8,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+3 / 3",
      "libelle": "395 m : très proche (≤ 400 m)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2018 (8 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "81090367400028",
   "name": "MAISON PRADIER",
   "siret": "81090367400028",
   "siren": "810903674",
   "category": "56.10C",
   "address": "CENTRE CCIAL LES QUATRE TEMPS NIVEAU 1 LE PARVIS 92800 PUTEAUX",
   "lat": 48.8911190512563,
   "lng": 2.23558439136378,
   "effectifLabel": "6–9 salariés",
   "distanceLabel": "407 m",
   "threat": "Élevé",
   "detail": {
    "total": 6,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "407 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+2 / 3",
      "libelle": "3 à 9 salariés",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2015 (11 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "31197641900169",
   "name": "LA CROISSANTERIE",
   "siret": "31197641900169",
   "siren": "311976419",
   "category": "56.10C",
   "address": "CENTRE CIAL LES 4 TEMPS 92800 PUTEAUX",
   "lat": 48.891276021,
   "lng": 2.2353224085,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "424 m",
   "threat": "Faible",
   "detail": {
    "total": 3,
    "max": 8,
    "level": "Faible",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "424 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+0 / 2",
      "libelle": "Créé en 2025 : récent (< 2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "62203947701285",
   "name": "EUREST SPORTS & LOISIRS",
   "siret": "62203947701285",
   "siren": "622039477",
   "category": "56.10A",
   "address": "ESL TOUR EGEE- VOIE 5 A 19 15 AVENUE DE L'ARCHE 92400 COURBEVOIE",
   "lat": 48.895259981,
   "lng": 2.2383430355,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "446 m",
   "threat": "Modéré",
   "detail": {
    "total": 5,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "446 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2009 (17 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "34841550601311",
   "name": "SERVICES ET SANTE",
   "siret": "34841550601311",
   "siren": "348415506",
   "category": "56.10C",
   "address": "9-11 9 ALLEE DE L'ARCHE 92400 COURBEVOIE",
   "lat": 48.8951813287265,
   "lng": 2.23798157771034,
   "effectifLabel": "6–9 salariés",
   "distanceLabel": "451 m",
   "threat": "Élevé",
   "detail": {
    "total": 6,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "451 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+2 / 3",
      "libelle": "3 à 9 salariés",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2016 (10 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "30149962000096",
   "name": "GESTION DE SITE ET RESTAUR EN CONCESSION (GSR)",
   "siret": "30149962000096",
   "siren": "301499620",
   "category": "70.10Z",
   "address": "9-11 9 ALLEE DE L'ARCHE 92400 COURBEVOIE",
   "lat": 48.8951813287265,
   "lng": 2.23798157771034,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "451 m",
   "threat": "Modéré",
   "detail": {
    "total": 5,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "451 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2016 (10 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "79383543000042",
   "name": "RUBIS RESTAURATION ET SERVICES",
   "siret": "79383543000042",
   "siren": "793835430",
   "category": "70.10Z",
   "address": "TOUR LANDSCAPE 6 PLACE DES DEGRES 92800 PUTEAUX",
   "lat": 48.8902618238096,
   "lng": 2.23513668372783,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "463 m",
   "threat": "Modéré",
   "detail": {
    "total": 4,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "463 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2023 (3 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "80924588900336",
   "name": "FRICHTI KIOSQUE",
   "siret": "80924588900336",
   "siren": "809245889",
   "category": "56.10C",
   "address": "COLLINES SUD 41 PASSAGE DE L'ARCHE 92800 PUTEAUX",
   "lat": 48.8920528551025,
   "lng": 2.23464494979568,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "473 m",
   "threat": "Faible",
   "detail": {
    "total": 3,
    "max": 8,
    "level": "Faible",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "473 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+0 / 2",
      "libelle": "Créé en 2026 : récent (< 2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "52382845700045",
   "name": "COUTUME LA DEFENSE",
   "siret": "52382845700045",
   "siren": "523828457",
   "category": "56.10A",
   "address": "8 B ESPLANADE DU GENERAL DE GAULLE 92400 COURBEVOIE",
   "lat": 48.889005164,
   "lng": 2.2475826022,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "560 m",
   "threat": "Modéré",
   "detail": {
    "total": 4,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "560 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2022 (4 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "99293350700020",
   "name": "COTTI COFFEE",
   "siret": "99293350700020",
   "siren": "992933507",
   "category": "56.10C",
   "address": "5 ALLEE DE L'ARCHE 92400 COURBEVOIE",
   "lat": 48.8962227422043,
   "lng": 2.23740048501186,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "573 m",
   "threat": "Faible",
   "detail": {
    "total": 3,
    "max": 8,
    "level": "Faible",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "573 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+0 / 2",
      "libelle": "Créé en 2025 : récent (< 2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "79807023100062",
   "name": "HAVEAGOODAY",
   "siret": "79807023100062",
   "siren": "798070231",
   "category": "56.10C",
   "address": "110 ESPLANADE DU GENERAL DE GAULLE 92800 PUTEAUX",
   "lat": 48.888499014,
   "lng": 2.2478969035,
   "effectifLabel": "1–2 salariés",
   "distanceLabel": "610 m",
   "threat": "Modéré",
   "detail": {
    "total": 5,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "610 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "0 à 2 salariés",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2017 (9 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "54206524800826",
   "name": "MAGNUM ICC RETAIL OPERATIONS FRANCE SAS",
   "siret": "54206524800826",
   "siren": "542065248",
   "category": "56.10C",
   "address": "TOUR CB21 16 PLACE DE L'IRIS 92400 COURBEVOIE",
   "lat": 48.8890586600447,
   "lng": 2.24965834595507,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "691 m",
   "threat": "Faible",
   "detail": {
    "total": 3,
    "max": 8,
    "level": "Faible",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "691 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+0 / 2",
      "libelle": "Créé en 2026 : récent (< 2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "89498203200035",
   "name": "BINTJE! (B!)",
   "siret": "89498203200035",
   "siren": "894982032",
   "category": "56.10C",
   "address": "104 RUE ROQUE DE FILLOL 92800 PUTEAUX",
   "lat": 48.885472262,
   "lng": 2.2462897211,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "788 m",
   "threat": "Modéré",
   "detail": {
    "total": 5,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "788 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2021 (5 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "79914354000158",
   "name": "BAGEL CHEF",
   "siret": "79914354000158",
   "siren": "799143540",
   "category": "70.10Z",
   "address": "56 BOULEVARD DE LA MISSION MARCHAND 92400 COURBEVOIE",
   "lat": 48.8989741860699,
   "lng": 2.24044871380459,
   "effectifLabel": "10–19 salariés",
   "distanceLabel": "813 m",
   "threat": "Élevé",
   "detail": {
    "total": 6,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "813 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2022 (4 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "75190717100068",
   "name": "D. DH",
   "siret": "75190717100068",
   "siren": "751907171",
   "category": "70.10Z",
   "address": "25 RUE DE BEZONS 92400 COURBEVOIE",
   "lat": 48.8935285817562,
   "lng": 2.25185205555076,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "813 m",
   "threat": "Modéré",
   "detail": {
    "total": 5,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "813 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2020 (6 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "53284019600184",
   "name": "CLASICO ARGENTINO",
   "siret": "53284019600184",
   "siren": "532840196",
   "category": "56.10C",
   "address": "6 RUE BELLINI 92800 PUTEAUX",
   "lat": 48.8862306881045,
   "lng": 2.25044658653605,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "913 m",
   "threat": "Faible",
   "detail": {
    "total": 3,
    "max": 8,
    "level": "Faible",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "913 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+0 / 2",
      "libelle": "Créé en 2026 : récent (< 2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "92108052900032",
   "name": "NCI SGA MANAGEMENT",
   "siret": "92108052900032",
   "siren": "921080529",
   "category": "56.10A",
   "address": "6 RUE BELLINI 92800 PUTEAUX",
   "lat": 48.8862306881045,
   "lng": 2.25044658653605,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "913 m",
   "threat": "Modéré",
   "detail": {
    "total": 4,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "913 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2024 (2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "92159842100029",
   "name": "LA RECETTE FRANCE",
   "siret": "92159842100029",
   "siren": "921598421",
   "category": "56.10C",
   "address": "6 B RUE BELLINI 92800 PUTEAUX",
   "lat": 48.8862316753656,
   "lng": 2.25044626548734,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "913 m",
   "threat": "Modéré",
   "detail": {
    "total": 4,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "913 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2022 (4 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "99371244700032",
   "name": "SOMETS",
   "siret": "99371244700032",
   "siren": "993712447",
   "category": "56.10C",
   "address": "6 RUE BELLINI 92800 PUTEAUX",
   "lat": 48.8862306881045,
   "lng": 2.25044658653605,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "913 m",
   "threat": "Faible",
   "detail": {
    "total": 3,
    "max": 8,
    "level": "Faible",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "913 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+0 / 2",
      "libelle": "Créé en 2026 : récent (< 2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "84956325900035",
   "name": "MALAK AL TAWOUK",
   "siret": "84956325900035",
   "siren": "849563259",
   "category": "56.10C",
   "address": "6 RUE BELLINI 92800 PUTEAUX",
   "lat": 48.8862306881045,
   "lng": 2.25044658653605,
   "effectifLabel": "1–2 salariés",
   "distanceLabel": "913 m",
   "threat": "Modéré",
   "detail": {
    "total": 4,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "913 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "0 à 2 salariés",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2022 (4 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "82443101900044",
   "name": "BIOLUS",
   "siret": "82443101900044",
   "siren": "824431019",
   "category": "56.10C",
   "address": "6 RUE BELLINI 92800 PUTEAUX",
   "lat": 48.8862306881045,
   "lng": 2.25044658653605,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "913 m",
   "threat": "Modéré",
   "detail": {
    "total": 4,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "913 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2023 (3 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "85159507400036",
   "name": "DLK LA DEFENSE",
   "siret": "85159507400036",
   "siren": "851595074",
   "category": "56.10A",
   "address": "6 B RUE BELLINI 92800 PUTEAUX",
   "lat": 48.8862316753656,
   "lng": 2.25044626548734,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "913 m",
   "threat": "Modéré",
   "detail": {
    "total": 4,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "913 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2022 (4 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "98109646400020",
   "name": "BIG FORTY",
   "siret": "98109646400020",
   "siren": "981096464",
   "category": "56.10A",
   "address": "6 RUE BELLINI 92800 PUTEAUX",
   "lat": 48.8862306881045,
   "lng": 2.25044658653605,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "913 m",
   "threat": "Modéré",
   "detail": {
    "total": 4,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "913 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2024 (2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "97937695100021",
   "name": "ROLLSY",
   "siret": "97937695100021",
   "siren": "979376951",
   "category": "56.10C",
   "address": "6 RUE BELLINI 92800 PUTEAUX",
   "lat": 48.8862306881045,
   "lng": 2.25044658653605,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "913 m",
   "threat": "Modéré",
   "detail": {
    "total": 4,
    "max": 8,
    "level": "Modéré",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "913 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+1 / 2",
      "libelle": "Créé en 2023 (3 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "10040979600032",
   "name": "K2 KITCHEN",
   "siret": "10040979600032",
   "siren": "100409796",
   "category": "56.10C",
   "address": "6 RUE BELLINI 92800 PUTEAUX",
   "lat": 48.8862306881045,
   "lng": 2.25044658653605,
   "effectifLabel": "Non renseigné",
   "distanceLabel": "913 m",
   "threat": "Faible",
   "detail": {
    "total": 3,
    "max": 8,
    "level": "Faible",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "913 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+1 / 3",
      "libelle": "Effectif non renseigné",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+0 / 2",
      "libelle": "Créé en 2026 : récent (< 2 ans)",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  },
  {
   "id": "52207530800026",
   "name": "LA FAMILLE PUTEAUX",
   "siret": "52207530800026",
   "siren": "522075308",
   "category": "56.10C",
   "address": "66-68 QUAI DE DION BOUTON 92800 PUTEAUX",
   "lat": 48.886187629,
   "lng": 2.2505070396,
   "effectifLabel": "50–99 salariés",
   "distanceLabel": "920 m",
   "threat": "Élevé",
   "detail": {
    "total": 7,
    "max": 8,
    "level": "Élevé",
    "criteres": [
     {
      "titre": "Proximité",
      "points": "+2 / 3",
      "libelle": "920 m : proche (≤ 1 km)",
      "bareme": "Barème : ≤ 400 m : 3 pts · ≤ 1 km : 2 pts · au-delà ou inconnue : 1 pt"
     },
     {
      "titre": "Effectif salarié",
      "points": "+3 / 3",
      "libelle": "10 salariés ou plus",
      "bareme": "Barème : 10 salariés et + : 3 pts · 3 à 9 : 2 pts · 0 à 2 ou non renseigné : 1 pt"
     },
     {
      "titre": "Ancienneté",
      "points": "+2 / 2",
      "libelle": "Créé en 2010 (16 ans) : installé",
      "bareme": "Barème : 5 ans et + : 2 pts · 2 à 4 ans : 1 pt · moins de 2 ans ou inconnue : 0 pt"
     }
    ]
   }
  }
 ],
 "fiche": {
  "siren": "SIREN 445330103",
  "etat": "Établissement actif",
  "actif": true,
  "naf": "NAF 82.11Z",
  "nom": "STARBUCKS COFFEE",
  "raisonSociale": "CAFE SIRENE FRANCE",
  "labels": [
   "Alim’confiance"
  ],
  "grille": [
   [
    "SIRET Établissement",
    "44533010301073",
    true
   ],
   [
    "Catégorie INSEE",
    "ETI",
    true
   ],
   [
    "Date de création",
    "2022-11-07",
    true
   ],
   [
    "Effectif salarié",
    "100–199 salariés",
    false
   ],
   [
    "Réseau ouvert",
    "118 / 150 étab.",
    true
   ],
   [
    "Nature juridique",
    "5710",
    true
   ],
   [
    "N° TVA Intracommunautaire",
    "FR09445330103",
    true
   ]
  ],
  "adresse": "83-85 83 RUE SAINT-CHARLES 75015 PARIS",
  "siege": "83-85 83 RUE SAINT-CHARLES 75015 PARIS",
  "lat": 48.847111349,
  "lng": 2.2861523295,
  "gps": "GPS : 48.847111, 2.286152",
  "dirigeants": [
   {
    "nom": "BEAS",
    "qualite": "Commissaire aux comptes suppléant"
   },
   {
    "nom": "F 2A FOURCADE AUDIT ASSOCIES",
    "qualite": "Commissaire aux comptes titulaire"
   },
   {
    "nom": "CAFE SIRENA",
    "qualite": "Président de SAS"
   }
  ],
  "dirigeantsTitre": "Dirigeants (3)",
  "finance": {
   "caLabel": "Chiffre d'affaires (2025)",
   "ca": "160 123 164 €",
   "rnLabel": "Résultat net (2025)",
   "rn": "-21 948 513 €",
   "rnPositif": false
  },
  "creeLe": "2022-11-07"
 }
};
