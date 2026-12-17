import dotenv from "dotenv";
dotenv.config({ path: new URL("../../.env", import.meta.url) });
import { searchBrave } from "./test_brave_api.js";
import {
    getAnnoncesParSiren,
    rechercherAnnoncesParNom,
} from "./test_bodacc_api.js";
import {
    getEtablissementParSiret,
    getEtablissementsParSiren,
    rechercherEntreprisesParNom,
} from "./test_insee_api2.js";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = "deepseek/deepseek-v4.1-flash-1017";

// 1. Définition des outils (JSON Schema standard OpenAI/OpenRouter)
const tools = [
    {
        type: "function",
        function: {
            name: "rechercher_entreprise_fr",
            description:
                "Recherche une entreprise française par nom, enseigne, ville, SIREN ou SIRET via l'API officielle de l'État (recherche-entreprises.api.gouv.fr). Retourne SIREN, SIRET du siège, adresse, code NAF, état administratif et dirigeants.",
            parameters: {
                type: "object",
                properties: {
                    query: {
                        type: "string",
                        description:
                            "Nom de l'entreprise (avec ville si utile), SIREN (9 chiffres) ou SIRET (14 chiffres).",
                    },
                    code_postal: {
                        type: "string",
                        description:
                            "Code postal sur 5 chiffres pour filtrer localement (optionnel).",
                    },
                },
                required: ["query"],
                additionalProperties: false,
            },
        },
    },
    {
        type: "function",
        function: {
            name: "rechercher_web_brave",
            description:
                "Effectue une recherche web via Brave Search. Utile pour trouver le site officiel, les réseaux sociaux (avec site:facebook.com, site:instagram.com, site:tiktok.com, site:x.com) ou le numéro SIREN sur societe.com / annuaire-entreprises.",
            parameters: {
                type: "object",
                properties: {
                    query: {
                        type: "string",
                        description:
                            "Requête Brave Search (ex: 'Brisquette Pastrami Boulogne site:instagram.com').",
                    },
                    count: {
                        type: "integer",
                        description: "Nombre de résultats souhaités (max 20, défaut 10).",
                    },
                },
                required: ["query"],
                additionalProperties: false,
            },
        },
    },
    {
        type: "function",
        function: {
            name: "rechercher_insee_sirene",
            description:
                "Interroge la base officielle INSEE Sirene V3.11 par SIREN (9 chiffres), SIRET (14 chiffres) ou nom d'entreprise. Retourne les établissements, SIRET, code NAF et état administratif (A = actif, F = fermé).",
            parameters: {
                type: "object",
                properties: {
                    query: {
                        type: "string",
                        description:
                            "Numéro SIREN (9 chiffres), SIRET (14 chiffres) ou dénomination exacte.",
                    },
                },
                required: ["query"],
                additionalProperties: false,
            },
        },
    },
    {
        type: "function",
        function: {
            name: "rechercher_bodacc",
            description:
                "Recherche les annonces officielles BODACC (immatriculations, dépôts des comptes, modifications, procédures collectives) par SIREN (9 chiffres) ou nom de commerçant.",
            parameters: {
                type: "object",
                properties: {
                    query: {
                        type: "string",
                        description: "Numéro SIREN (9 chiffres) ou nom de l'entreprise.",
                    },
                },
                required: ["query"],
                additionalProperties: false,
            },
        },
    },
];

// 2. Implémentation réelle des outils
async function rechercherEntrepriseFr({ query, code_postal }) {
    const url = new URL("https://recherche-entreprises.api.gouv.fr/search");
    url.searchParams.set("q", query);
    url.searchParams.set("per_page", "3");
    if (code_postal) {
        url.searchParams.set("code_postal", code_postal);
    }

    const res = await fetch(url, {
        headers: { Accept: "application/json" },
    });

    if (!res.ok) {
        return { erreur: `Erreur API Entreprise (${res.status})` };
    }

    const data = await res.json();

    return (data.results ?? []).map((ent) => ({
        nom_complet: ent.nom_complet,
        siren: ent.siren,
        siret_siege: ent.siege?.siret,
        adresse: ent.siege?.adresse,
        activite_principale: ent.activite_principale,
        etat_administratif: ent.etat_administratif === "A" ? "Active" : "Cessée",
        date_creation: ent.date_creation,
        dirigeants: ent.dirigeants?.slice(0, 3).map((d) => ({
            nom: `${d.prenoms ?? ""} ${d.nom ?? d.denomination ?? ""}`.trim(),
            qualite: d.qualite,
        })),
    }));
}

async function rechercherWebBrave({ query, count = 10 }) {
    const data = await searchBrave(query, count);
    return data?.sources ?? [];
}

async function rechercherInseeSirene({ query }) {
    const compact = String(query || "").replace(/\s+/g, "");

    let etablissements = [];
    if (/^\d{14}$/.test(compact)) {
        const etab = await getEtablissementParSiret(compact);
        etablissements = etab ? [etab] : [];
    } else if (/^\d{9}$/.test(compact)) {
        etablissements = await getEtablissementsParSiren(compact);
    } else {
        etablissements = await rechercherEntreprisesParNom(query, 10);
    }

    return etablissements.map((e) => {
        const ul = e.uniteLegale || {};
        const adr = e.adresseEtablissement || {};
        const per = e.periodesEtablissement?.[0] || {};
        return {
            siren: e.siren,
            siret: e.siret,
            denomination: ul.denominationUniteLegale,
            enseigne: per.enseigne1Etablissement,
            activitePrincipale:
                per.activitePrincipaleEtablissement ||
                ul.activitePrincipaleUniteLegale,
            etatAdministratif: per.etatAdministratifEtablissement,
            codePostal: adr.codePostalEtablissement,
            commune: adr.libelleCommuneEtablissement,
        };
    });
}

async function rechercherBodacc({ query }) {
    const compact = String(query || "").replace(/\s+/g, "");
    const annonces = /^\d{9}$/.test(compact)
        ? await getAnnoncesParSiren(compact)
        : await rechercherAnnoncesParNom(query, 10);

    return (annonces || []).map((a) => ({
        dateparution: a.dateparution,
        familleavis_lib: a.familleavis_lib,
        typeavis_lib: a.typeavis_lib,
        commercant: a.commercant,
        registre: a.registre,
        ville: a.ville,
        cp: a.cp,
    }));
}

// Registre de dispatch des fonctions locales
const toolHandlers = {
    rechercher_entreprise_fr: rechercherEntrepriseFr,
    rechercher_web_brave: rechercherWebBrave,
    rechercher_insee_sirene: rechercherInseeSirene,
    rechercher_bodacc: rechercherBodacc,
};

// 3. Helper d'appel OpenRouter
async function callOpenRouter(messages, toolChoice = "auto") {
    const body = {
        model: MODEL,
        messages,
        tools,
        tool_choice: toolChoice,
        temperature: 0.1,
    };
    if (toolChoice === "none") {
        body.response_format = { type: "json_object" };
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "Assistant Entreprises FR",
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`OpenRouter HTTP ${response.status}: ${errText}`);
    }

    return response.json();
}

function parseJsonResponse(content) {
    const raw = (content || "")
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
    try {
        return JSON.parse(raw);
    } catch {
        return raw;
    }
}

// 4. Boucle agentique (gère les appels multiples et en parallèle)
export async function runAgent(userPrompt, maxTurns = 8) {
    const messages = [
        {
            role: "system",
            content: `Tu es un assistant d'analyse de concurrence et de vérification d'entreprises françaises.
Pour chaque entreprise demandée :
1. Utilise les outils pour rechercher son identité légale (SIREN/SIRET via rechercher_entreprise_fr ou rechercher_web_brave sur societe.com/annuaire-entreprises), puis interroge rechercher_insee_sirene et rechercher_bodacc avec ce SIREN.
2. Utilise rechercher_web_brave (requête générale + requêtes ciblées site:facebook.com, site:instagram.com, site:tiktok.com, site:x.com) pour trouver son site officiel et ses réseaux sociaux exacts.
3. N'invente jamais d'URL, de SIREN ou de SIRET : laisse "" si introuvable dans les outils.

Réponds uniquement en JSON valide avec exactement ces champs :
{
  "nom_entreprise": "",
  "siret": "",
  "siren": "",
  "code_naf": "",
  "adresse": "",
  "description": "",
  "site_entreprise": "",
  "facebook": "",
  "instagram": "",
  "x": "",
  "tiktok": ""
}`,
        },
        { role: "user", content: userPrompt },
    ];

    for (let turn = 0; turn < maxTurns; turn++) {
        const data = await callOpenRouter(messages);
        const assistantMessage = data.choices[0].message;

        messages.push(assistantMessage);

        if (!assistantMessage.tool_calls || assistantMessage.tool_calls.length === 0) {
            return parseJsonResponse(assistantMessage.content);
        }

        const toolResults = await Promise.all(
            assistantMessage.tool_calls.map(async (toolCall) => {
                const fnName = toolCall.function.name;
                const handler = toolHandlers[fnName];

                let resultPayload;
                try {
                    const args = JSON.parse(toolCall.function.arguments || "{}");
                    console.log(`[Tool Call] ${fnName}`, args);
                    resultPayload = handler
                        ? await handler(args)
                        : { erreur: `Outil inconnu : ${fnName}` };
                } catch (err) {
                    resultPayload = { erreur: err.message };
                }

                return {
                    role: "tool",
                    tool_call_id: toolCall.id,
                    name: fnName,
                    content: JSON.stringify(resultPayload),
                };
            }),
        );

        messages.push(...toolResults);
    }

    // Si la limite est atteinte, on force la synthèse finale sans nouvel appel d'outil
    messages.push({
        role: "user",
        content:
            "Arrête les recherches d'outils et réponds maintenant uniquement avec le JSON final basé sur toutes les informations déjà collectées.",
    });
    const finalData = await callOpenRouter(messages, "none");
    return parseJsonResponse(finalData.choices[0].message.content);
}

const EXPECTED_FIELDS = [
    "nom_entreprise",
    "siret",
    "siren",
    "code_naf",
    "adresse",
    "description",
    "site_entreprise",
    "facebook",
    "instagram",
    "x",
    "tiktok",
];

/**
 * Point d'entrée principal pour /api/brand-lookup (recherche complète ou relance ciblée).
 */
export async function lookupBrandAgent({
    query,
    locationLabel = "",
    sectorName = "",
    sectorNaf = "",
    onlyFields = [],
    existingData = {},
    excludedValues = {},
}) {
    const isPartial = Array.isArray(onlyFields) && onlyFields.length > 0;
    const contextParts = [
        `Entreprise recherchée : "${query}"`,
        locationLabel ? `Zone / Ville ciblée : "${locationLabel}"` : "", // pourrait prendre longitude, latitude pour melodi
        sectorName || sectorNaf
            ? `Secteur d'activité ciblé : "${sectorName}" (NAF : "${sectorNaf}")`
            : "",
    ].filter(Boolean);

    if (isPartial) {
        contextParts.push(
            `MODE RELANCE CIBLÉE : l'utilisateur a rejeté certains champs et souhaite uniquement corriger les champs suivants : ${onlyFields.join(", ")}.`,
            `Données déjà validées à conserver : ${JSON.stringify(existingData || {})}`,
            `Valeurs REJETÉES à exclure absolument (ne jamais les proposer à nouveau) : ${JSON.stringify(excludedValues || {})}`,
            `Effectue de nouvelles recherches ciblées pour ces champs uniquement, puis renvoie le JSON complet.`
        );
    } else {
        contextParts.push(
            `Recherche toutes les informations légales (nom_entreprise, siret, siren, code_naf, adresse, description courte) ainsi que site_entreprise, facebook, instagram, x et tiktok.`
        );
    }

    const rawResult = await runAgent(contextParts.join("\n"));
    const parsed = typeof rawResult === "object" && rawResult !== null ? rawResult : {};

    const normalized = {};
    for (const key of EXPECTED_FIELDS) {
        const val = parsed[key];
        normalized[key] = typeof val === "string" ? val.trim() : val ? String(val).trim() : "";
    }
    return normalized;
}

// Exemple d'exécution directe via CLI uniquement
if (process.argv[1]?.endsWith("test_deepseek.js")) {
    const reponse = await runAgent(
        "Donne-moi toutes les informations (site web, réseaux sociaux, INSEE Sirene et BODACC) pour Foujita à Paris 1er."
    );
    console.log("\nRéponse finale :\n", JSON.stringify(reponse, null, 2));
}
