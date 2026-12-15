import axios from 'axios';

// Instance préconfigurée pour l'API BODACC
const bodaccApi = axios.create({
    baseURL: 'https://bodacc-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/annonces-commerciales',
    headers: {
        'Accept': 'application/json',
    },
    timeout: 10000,
});

// Exemple 1 : Récupérer les annonces d'une entreprise via son numéro SIREN
async function getAnnoncesParSiren(siren) {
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
async function rechercherProceduresCollectives(departement, dateDebut) {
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

// Gestion des erreurs
function gererErreurBodacc(error) {
    if (error.response) {
        console.error(`Erreur API BODACC (${error.response.status}) :`, error.response.data);
    } else {
        console.error('Erreur réseau :', error.message);
    }
}

// Exécution
const annonces = await getAnnoncesParSiren('552032534');
console.log(annonces);