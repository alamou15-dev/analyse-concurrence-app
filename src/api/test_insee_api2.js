import dotenv from 'dotenv';
dotenv.config({ path: new URL('../../.env', import.meta.url) });
import axios from 'axios';
import { pathToFileURL } from 'url';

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
export async function getEntrepriseParSiren(siren) {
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

// Exemple 1 bis : Consulter un établissement par son numéro SIRET (14 chiffres)
export async function getEtablissementParSiret(siret) {
    try {
        const response = await inseeApi.get(`/siret/${siret}`);
        return response.data.etablissement;
    } catch (error) {
        gererErreurInsee(error);
        return null;
    }
}

// Exemple 1 ter : Lister les établissements d'une entreprise par son SIREN
export async function getEtablissementsParSiren(siren, nombre = 10) {
    try {
        const response = await inseeApi.get('/siret', {
            params: {
                q: `siren:${siren}`,
                nombre,
            },
        });
        return response.data.etablissements || [];
    } catch (error) {
        gererErreurInsee(error);
        return [];
    }
}

// Exemple 2 : Recherche multicritère sur les établissements (SIRET)
export async function rechercherEtablissements(codePostal, codeApe) {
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

// Exemple 3 : Rechercher des établissements par nom d'entreprise ou enseigne
export async function rechercherEntreprisesParNom(nomEntreprise, nombre = 10) {
    const cleanName = nomEntreprise.replace(/"/g, '\\"');
    try {
        const response = await inseeApi.get('/siret', {
            params: {
                q: `denominationUniteLegale:"${cleanName}" OR periode(enseigne1Etablissement:"${cleanName}")`,
                nombre,
            },
        });
        return response.data.etablissements || [];
    } catch (error) {
        gererErreurInsee(error);
        return [];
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

// Exécution directe uniquement via le terminal
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    await getEntrepriseParSiren('552032534');
}