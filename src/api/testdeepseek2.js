import 'dotenv/config';
import axios from "axios";
import { searchBrave } from "./test_brave_api.js";
import { getAnnoncesParSiren } from "./test_bodacc_api.js"

// console.dir(await searchBrave("dameyo"));
// const search = await searchBrave("résaux sociaux " + "dameyo");
// const search_entreprise = await searchBrave("dameyo");
// console.dir(typeof JSON.stringify(search.sources));
// console.dir(typeof JSON.stringify(search_entreprise.sources));




async function getEntrepriseInfos(nomEntreprise) {
    const entreprise_recherche = await searchBrave(nomEntreprise, 10);
    const entreprise_resaux_recherche = await searchBrave(
        "résaux sociaux " +
        nomEntreprise +
        "(site:x.com OR site:instagram.com OR site:tiktok.com OR site:facebook.com)",
        50,
    );



    const prompt = `j'ai besoin d'en savoir plus sur une entreprise voilà son nom : ${nomEntreprise}

investigue les potentiels liens candidats 

Répond moi en json avec le format suivant :
{
"nom_entreprise" : "",
"site_entreprise" : "",
"facebook" : "",
"x" : "",
"instagram" : "",
"tiktok" : ""
}

==========================

Contexte :

résultat de la recherche brave : ${JSON.stringify(entreprise_recherche.sources)}

résultat de la recherche brave pour les résaux sociaux : ${JSON.stringify(entreprise_resaux_recherche.sources)}
`;

    // console.dir(prompt);

    try {
        const response = await axios.post(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                model: "deepseek/deepseek-v4.1-flash-1017",
                messages: [
                    {
                        role: "user",
                        content: prompt,
                    },
                ],
                response_format: { type: "json_object" },
                reasoning: { effort: "medium" },
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json",
                    // En-têtes optionnels recommandés par OpenRouter :
                    //   'HTTP-Referer': 'http://localhost:3000',
                    //   'X-Title': 'Analyse Entreprise App',
                },
            },
        );

        const rawContent = response.data.choices[0].message.content;
        return JSON.parse(rawContent);
    } catch (error) {
        console.error(
            "Erreur OpenRouter :",
            error.response ? error.response.data : error.message,
        );
        throw error;
    }
}

// Exemple d'utilisation
getEntrepriseInfos("dameyo").then((data) => {
    console.log(data);
});
