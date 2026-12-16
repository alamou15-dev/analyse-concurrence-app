import axios from 'axios';
import { pathToFileURL } from 'url';

// Instance préconfigurée pour l'API BODACC
const bodaccApi = axios.create({
    baseURL: 'https://bodacc-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/annonces-commerciales',
    headers: {
        'Accept': 'application/json',
    },
    timeout: 10000,
});

// Exemple 1 : Récupérer les annonces d'une entreprise via son numéro SIREN
export async function getAnnoncesParSiren(siren) {
    try {
        const response = await bodaccApi.get('/records', {
            params: {
                // Syntaxe ODSQL : le champ "registre" contient le SIREN (ou RCS)
                where: `search(registre, "${siren}")`,
                order_by: 'dateparution DESC',
                limit: 20,
            },
        });

        console.log(`Total d'annonces trouvées : ${response.data.total_count}`);
        return response.data.results;
    } catch (error) {
        gererErreurBodacc(error);
    }
}

// Exemple 2 : Filtrer par type d'avis, département et date
export async function rechercherProceduresCollectives(departement, dateDebut) {
    try {
        const response = await bodaccApi.get('/records', {
            params: {
                where: `numerodepartement = "${departement}" AND familleavis_lib = "Procédures collectives" AND dateparution >= "${dateDebut}"`,
                order_by: 'dateparution DESC',
                limit: 50,
            },
        });

        return response.data.results;
    } catch (error) {
        gererErreurBodacc(error);
    }
}

// Exemple 3 : Rechercher des annonces par nom d'entreprise
export async function rechercherAnnoncesParNom(nomEntreprise, limit = 10) {
    try {
        const response = await bodaccApi.get('/records', {
            params: {
                where: `search("${nomEntreprise.replace(/"/g, '\\"')}")`,
                order_by: 'dateparution DESC',
                limit,
            },
        });

        return response.data.results;
    } catch (error) {
        gererErreurBodacc(error);
        return [];
    }
}

// Gestion des erreurs
function gererErreurBodacc(error) {
    if (error.response) {
        console.error(`Erreur API BODACC (${error.response.status}) :`, error.response.data);
    } else {
        console.error('Erreur réseau :', error.message);
    }
}

// Exécution directe uniquement via le terminal
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const annonces = await getAnnoncesParSiren('552032534');
    console.log(annonces);
}