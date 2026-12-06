import axios from 'axios';

/**
 * Recherche d'adresses via l'API publique IGN / Géoplateforme (sans clé).
 * @param {string} query - Adresse, commune ou code postal saisi par l'utilisateur.
 * @returns {Promise<Array>} Liste de suggestions géolocalisées.
 */
export async function searchAddresses(query) {
  const res = await axios.get('https://data.geopf.fr/geocodage/search', {
    params: {
      q: query,
      limit: 5,
    },
  });

  const features = Array.isArray(res.data?.features) ? res.data.features : [];
  return features.map((f) => ({
    label: f.properties?.label ?? '',
    context: f.properties?.context ?? '',
    postcode: f.properties?.postcode ?? '',
    lng: f.geometry?.coordinates?.[0],
    lat: f.geometry?.coordinates?.[1],
  }));
}

/**
 * Recherche d'entreprises actives via l'API publique DINUM / INSEE (sans clé).
 * @param {object} options
 * @param {string} options.query - Secteur ou nom d'entreprise.
 * @param {string} [options.codePostal] - Code postal de filtrage optionnel.
 * @returns {Promise<Array>} Liste normalisée d'établissements pour la carte et les cartes UI.
 */
export async function searchCompanies({ query, codePostal = '' }) {
  const params = {
    q: query,
    per_page: 12,
  };
  if (codePostal) {
    params.code_postal = codePostal;
  }

  const res = await axios.get('https://recherche-entreprises.api.gouv.fr/search', {
    params,
  });

  const results = Array.isArray(res.data?.results) ? res.data.results : [];
  return results.map((item) => ({
    id: item.siren,
    name: item.nom_complet || 'Établissement sans nom',
    siren: item.siren || '—',
    category: item.activite_principale || 'NAF N/A',
    address: item.siege?.adresse || 'Adresse non renseignée',
    lat: item.siege?.latitude ? Number(item.siege.latitude) : null,
    lng: item.siege?.longitude ? Number(item.siege.longitude) : null,
    rating: null,
    reviews: 0,
  }));
}
