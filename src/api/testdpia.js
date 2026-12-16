import dotenv from "dotenv";
dotenv.config({ path: new URL("../../.env", import.meta.url) });
import axios from "axios";
import { searchBrave } from "./test_brave_api.js";
import {
    getAnnoncesParSiren,
    rechercherAnnoncesParNom,
} from "./test_bodacc_api.js";
import {
    getEntrepriseParSiren,
    rechercherEntreprisesParNom,
} from "./test_insee_api2.js";

export async function getEntrepriseInfos(nomEntreprise, siren = null, ville = null) {
    const localisation = ville ? ` ${ville}` : "";

    // Promise.allSettled évite qu'une API en panne ne fasse planter tout le pipeline
    const [resWeb, resSocial, resBodacc, resInsee] = await Promise.allSettled([
        searchBrave(`${nomEntreprise}${localisation}`, 10),
        searchBrave(
            `"${nomEntreprise}"${localisation} (site:x.com OR site:instagram.com OR site:tiktok.com OR site:facebook.com)`,
            20 // Plafond standard Brave Search API
        ),
        siren
            ? getAnnoncesParSiren(siren)
            : rechercherAnnoncesParNom(nomEntreprise, 10),
        siren
            ? getEntrepriseParSiren(siren)
            : rechercherEntreprisesParNom(nomEntreprise, 10),
    ]);

    const entreprise_recherche = resWeb.status === "fulfilled" ? resWeb.value : { sources: [] };
    const entreprise_reseaux = resSocial.status === "fulfilled" ? resSocial.value : { sources: [] };
    const annonces_bodacc = resBodacc.status === "fulfilled" ? resBodacc.value : [];
    const donnees_insee = resInsee.status === "fulfilled" ? resInsee.value : null;

    const bodaccCondense = (annonces_bodacc || []).map((a) => ({
        dateparution: a.dateparution,
        familleavis_lib: a.familleavis_lib,
        typeavis_lib: a.typeavis_lib,
        commercant: a.commercant,
        registre: a.registre,
        ville: a.ville,
        cp: a.cp,
    }));

    const inseeCondense = Array.isArray(donnees_insee)
        ? donnees_insee.map((e) => {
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
        })
        : donnees_insee
            ? {
                siren: donnees_insee.siren,
                denomination:
                    donnees_insee.periodesUniteLegale?.[0]?.denominationUniteLegale,
                categorieEntreprise: donnees_insee.categorieEntreprise,
                trancheEffectifs: donnees_insee.trancheEffectifsUniteLegale,
                activitePrincipale:
                    donnees_insee.periodesUniteLegale?.[0]?.activitePrincipaleUniteLegale,
                etatAdministratif:
                    donnees_insee.periodesUniteLegale?.[0]?.etatAdministratifUniteLegale,
                dateCreation: donnees_insee.dateCreationUniteLegale,
            }
            : null;

    const prompt = `Tu es un analyste de données d'entreprises françaises.
Analyse les données suivantes pour l'entreprise : "${nomEntreprise}"${siren ? ` (SIREN : ${siren})` : ""}${ville ? ` située à ${ville}` : ""}.

Croise les sources Brave, BODACC et INSEE Sirene pour identifier la bonne entité, filtrer les homonymes non pertinents et extraire les liens officiels. Si une information est introuvable ou incertaine, laisse une chaîne vide "" ou un tableau vide [].

Réponds UNIQUEMENT en JSON valide respectant strictement ce schéma :
{
  "nom_entreprise": "",
  "siren": "",
  "site_entreprise": "",
  "facebook": "",
  "x": "",
  "instagram": "",
  "tiktok": "",
  "infos_bodacc_pertinentes": [],
  "infos_insee_pertinentes": []
}

==========================
Contexte :
Résultats web Brave : ${JSON.stringify(entreprise_recherche?.sources ?? [])}
Résultats réseaux sociaux Brave : ${JSON.stringify(entreprise_reseaux?.sources ?? [])}
Résultats BODACC : ${JSON.stringify(bodaccCondense)}
Résultats INSEE Sirene : ${JSON.stringify(inseeCondense)}
`;

    try {
        const response = await axios.post(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                model: "deepseek/deepseek-v4.1-flash-1017",
                messages: [{ role: "user", content: prompt }],
                response_format: { type: "json_object" },
                temperature: 0.1, // Limite l'inventivité pour de l'extraction factuelle
                reasoning: { effort: "medium" },
            },
            {
                timeout: 30000,
                headers: {
                    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": "http://localhost:4321",
                    "X-Title": "GeoConcurrence Pro",
                },
            }
        );

        const rawContent = response.data.choices[0].message.content || "{}";
        // Nettoyage préventif au cas où le modèle ajoute des balises markdown ```json
        const cleanJson = rawContent.replace(/^```json\s*|\s*```$/g, "").trim();
        return JSON.parse(cleanJson);
    } catch (error) {
        console.error(
            "Erreur OpenRouter :",
            error.response ? error.response.data : error.message
        );
        throw error;
    }
}

// Exécution CLI uniquement si le fichier est lancé directement (node test_deepseek.js)
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("test_deepseek.js")) {
    const nomEntreprise = process.argv[2] || "dameyo";
    const siren = process.argv[3] || null;
    const ville = process.argv[4] || null;

    getEntrepriseInfos(nomEntreprise, siren, ville).then((data) => {
        console.log(JSON.stringify(data, null, 2));
    });
}
