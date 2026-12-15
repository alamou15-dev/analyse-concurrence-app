import 'dotenv/config';
import axios from 'axios';

// Créez une instance préconfigurée pour l'API Sirene
const inseeApi = axios.create({
    baseURL: 'https://api.insee.fr/api-sirene/3.11',
    headers: {
        'X-INSEE-Api-Key-Integration': process.env.INSEE_API_KEY, // Votre clé API
        'Accept': 'application/json',
    },
    timeout: 10000,
});

// Exemple 1 : Consulter une entreprise par son numéro SIREN (9 chiffres)
async function getEntrepriseParSiren(siren) {
    try {
        const response = await inseeApi.get(`/siren/${siren}`);
        const uniteLegale = response.data.uniteLegale;

        console.log('Dénomination :', uniteLegale.periodesUniteLegale[0].denominationUniteLegale);
        console.log('Catégorie :', uniteLegale.categorieEntreprise);
        return uniteLegale;
    } catch (error) {
        gererErreurInsee(error);
    }
}

// Exemple 2 : Recherche multicritère sur les établissements (SIRET)
async function rechercherEtablissements(codePostal, codeApe) {
    try {
        const response = await inseeApi.get('/siret', {
            params: {
                q: `codePostalEtablissement:${codePostal} AND activitePrincipaleEtablissement:${codeApe}`,
                nombre: 10, // Nombre de résultats souhaités
            },
        });
        return response.data.etablissements;
    } catch (error) {
        gererErreurInsee(error);
    }
}

// Gestion des erreurs courantes de l'API Sirene
function gererErreurInsee(error) {
    if (error.response) {
        const { status, data } = error.response;
        if (status === 401 || status === 403) {
            console.error('Clé API invalide ou souscription manquante.');
        } else if (status === 404) {
            console.error('Aucun résultat trouvé pour ce SIREN/SIRET.');
        } else if (status === 429) {
            console.error('Quota dépassé (limite : 30 requêtes/minute).');
        } else {
            console.error(`Erreur API INSEE (${status}) :`, data);
        }
    } else {
        console.error('Erreur réseau :', error.message);
    }
}

// Exécution
await getEntrepriseParSiren('552032534');