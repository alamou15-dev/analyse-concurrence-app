import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowDown,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Euro,
  Globe,
  Loader2,
  MapPin,
  RefreshCw,
  Share2,
  Users,
} from 'lucide-react';
import { fetchCompanyDetails, getNafLabel } from '../services/entreprisesApi.js';
import apifyWebsites from '../data/apify-websites.json';
import {
  FacebookPostCard,
  InstagramPostCard,
  TikTokPostCard,
  XPostCard,
} from './SocialPostCards.jsx';

function formatCurrency(val) {
  if (typeof val !== 'number' || Number.isNaN(val)) return '—';
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(val);
}

/**
 * Page annexe affichant l'ensemble des informations légales, géographiques,
 * financières et d'offre web (Apify) d'un concurrent sélectionné.
 */
export default function ConcurrentDetail() {
  const [company, setCompany] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [socialData, setSocialData] = useState(null);
  const [validatedBrand, setValidatedBrand] = useState(null);
  const [isSocialLoading, setIsSocialLoading] = useState(false);
  const [socialError, setSocialError] = useState('');
  const [activeNetwork, setActiveNetwork] = useState('all');

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const socialSectionRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const siren = params.get('siren') || '';
    const siret = params.get('siret') || '';

    const controller = new AbortController();

    async function load() {
      setIsLoading(true);
      setErrorMsg('');
      try {
        const data = await fetchCompanyDetails({ siren, siret, signal: controller.signal });
        setCompany(data);
      } catch (err) {
        if (err?.name !== 'CanceledError' && err?.name !== 'AbortError') {
          setErrorMsg(err?.message || "Impossible de charger la fiche de l'établissement.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, []);

  // Jointure avec les données Apify pré-collectées (par SIREN ou nom d'enseigne)
  const webEnrichment = useMemo(() => {
    if (!company) return null;
    if (apifyWebsites[company.siren]) return apifyWebsites[company.siren];
    const upperName = company.nomComplet.toUpperCase();
    return Object.values(apifyWebsites).find((item) =>
      upperName.includes(item.enseigne.toUpperCase())
    ) || null;
  }, [company]);

  const fetchRealtimeSocials = async (targetCompany, { forceRefresh = false, signal } = {}) => {
    if (!targetCompany?.nomComplet) return;
    setIsSocialLoading(true);
    setSocialError('');

    try {
      const params = new URLSearchParams({
        nom: targetCompany.nomComplet,
        siren: targetCompany.siren || '',
      });
      if (officialSiteUrl) params.set('siteWeb', officialSiteUrl);
      if (facebookUrl) params.set('urlFacebook', facebookUrl);
      if (instagramUrl) params.set('urlInstagram', instagramUrl);
      if (tiktokUrl) params.set('urlTiktok', tiktokUrl);
      if (xUrl) params.set('urlX', xUrl);
      if (forceRefresh) params.set('refresh', '1');

      const res = await fetch(`/api/scrape-social?${params.toString()}`, { signal });
      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        throw new Error(errPayload.error || `Erreur HTTP ${res.status}`);
      }
      const data = await res.json();
      if (!signal?.aborted) {
        setSocialData(data);
      }
    } catch (err) {
      if (err?.name !== 'AbortError' && !signal?.aborted) {
        setSocialError(err?.message || 'Impossible de récupérer les posts en temps réel.');
      }
    } finally {
      if (!signal?.aborted) {
        setIsSocialLoading(false);
      }
    }
  };

  // Lecture prioritaire des données validées dans BrandValidationModal (sessionStorage) puis cache local
  useEffect(() => {
    if (!company) return;
    const controller = new AbortController();

    try {
      const raw = sessionStorage.getItem(`validatedBrand:${company.siren}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          setValidatedBrand(parsed);
          const d = parsed.data || {};
          setSocialData((prev) => ({
            ...prev,
            siteWeb: d.site_entreprise || prev?.siteWeb || null,
            urlInstagram: d.instagram || prev?.urlInstagram || null,
            urlFacebook: d.facebook || prev?.urlFacebook || null,
            urlX: d.x || prev?.urlX || null,
            urlTiktok: d.tiktok || prev?.urlTiktok || null,
          }));
        }
      }
    } catch {
      // sessionStorage indisponible ou JSON invalide
    }

    async function loadCachedSocials() {
      try {
        const cacheRes = await fetch('/data/resultats-entreprises.json', { signal: controller.signal });
        if (cacheRes.ok) {
          const allCached = await cacheRes.json();
          const upperName = company.nomComplet.toUpperCase();
          const matched =
            allCached[company.siren] ||
            Object.values(allCached).find(
              (item) => item?.enseigne && upperName.includes(item.enseigne.toUpperCase())
            );
          if (matched && !controller.signal.aborted) {
            setSocialData((prev) => ({
              ...matched,
              siteWeb: prev?.siteWeb || matched.siteWeb || null,
              urlInstagram: prev?.urlInstagram || matched.urlInstagram || null,
              urlFacebook: prev?.urlFacebook || matched.urlFacebook || null,
              urlX: prev?.urlX || matched.urlX || null,
              urlTiktok: prev?.urlTiktok || matched.urlTiktok || null,
            }));
          }
        }
      } catch {
        // Pas de cache local disponible
      }
    }

    loadCachedSocials();
    return () => controller.abort();
  }, [company]);

  const scrollToPosts = () => {
    socialSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const latestFacebookPost = socialData?.latestFacebookPost || socialData?.facebookPosts?.[0] || null;
  const latestInstagramPost = socialData?.latestInstagramPost || null;
  const latestTiktokPost = socialData?.latestTiktokPost || socialData?.tiktokPosts?.[0] || null;
  const latestXPost = socialData?.latestXPost || socialData?.xPosts?.[0] || null;
  const validatedData = validatedBrand?.data || {};
  const officialSiteUrl =
    validatedData.site_entreprise || webEnrichment?.siteWeb || socialData?.siteWeb || null;
  const validatedLogoUrl = validatedBrand?.logoUrl || '';
  const instagramUrl = validatedData.instagram || socialData?.urlInstagram || null;
  const facebookUrl = validatedData.facebook || socialData?.urlFacebook || null;
  const tiktokUrl = validatedData.tiktok || socialData?.urlTiktok || null;
  const xUrl = validatedData.x || socialData?.urlX || null;

  // Mini-carte Leaflet pour localiser l'établissement
  useEffect(() => {
    if (!company || typeof company.lat !== 'number' || typeof company.lng !== 'number') return;
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [company.lat, company.lng],
      zoom: 16,
      zoomControl: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);
    // Même fond « Sombre » que la carte principale (filtre --map-filter-dark)
    map.getPane('tilePane')?.classList.add('is-sombre');

    L.marker([company.lat, company.lng], {
      icon: L.divIcon({
        className: 'mq-wrap',
        html: '<span class="mq mq--fiche"></span>',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        popupAnchor: [0, -12],
      }),
    })
      .bindPopup(`<strong>${company.nomComplet}</strong><br/>${company.adresse}`)
      .addTo(map)
      .openPopup();

    mapRef.current = map;
    const t = setTimeout(() => map.invalidateSize(), 120);

    return () => {
      clearTimeout(t);
      map.remove();
      mapRef.current = null;
    };
  }, [company]);

  return (
    <div className="h-full flex flex-col overflow-y-auto" style={{ backgroundColor: 'var(--bg)' }}>
      {/* En-tête de navigation */}
      <header className="fiche-entete sticky top-0 z-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a href="/" className="btn">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Retour à la carte</span>
          </a>

          <div className="fiche-ref">
            {company && (
              <button
                type="button"
                onClick={scrollToPosts}
                className="btn btn--secondaire"
                title="Faire défiler jusqu'aux derniers posts des réseaux sociaux"
              >
                <ArrowDown size={14} aria-hidden="true" />
                <span>Derniers posts</span>
              </button>
            )}
            <span>Fiche Concurrent</span>
            {company && (
              <span className="pastille">
                SIREN {company.siren}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-3 pt-3 lg:px-[14px] lg:pt-4 flex flex-col gap-2.5 lg:gap-3">
        {isLoading && (
          <div className="etat-chargement">
            <Loader2 size={18} className="animate-spin" />
            <span>Chargement des données officielles...</span>
          </div>
        )}

        {errorMsg && !isLoading && (
          <div role="alert" className="alerte">
            {errorMsg}
          </div>
        )}

        {company && !isLoading && (
          <>
            {company.etablissementIntrouvable && (
              <div role="status" className="alerte alerte--info">
                Établissement {company.siretDemande} introuvable dans le répertoire : informations du siège affichées.
              </div>
            )}

            {/* 1. Identité & Données Légales */}
            <section className="bloc bloc--identite">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex items-start gap-3">
                  {validatedLogoUrl && (
                    <img
                      src={validatedLogoUrl}
                      alt={`Logo ${company.nomComplet}`}
                      className="w-12 h-12 object-contain shrink-0 border"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--border)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    />
                  )}
                  <div className="min-w-0">
                    <div className="identite__badges">
                      <span className={`badge ${company.etatAdministratif === 'A' ? 'badge--faible' : 'badge--eleve'}`}>
                        {company.etatAdministratif === 'A' ? 'Établissement actif' : 'Fermé'}
                      </span>
                      <span className="pastille" title={company.activitePrincipale}>
                        {getNafLabel(company.activitePrincipale)}
                      </span>
                    </div>

                    <h1 className="identite__nom">
                      {company.nomComplet}
                    </h1>
                    <p className="identite__raison">
                      Raison sociale : <strong>{company.raisonSociale}</strong>
                      {company.sigle ? ` (${company.sigle})` : ''}
                    </p>
                  </div>
                </div>

                {officialSiteUrl ? (
                  <a
                    href={officialSiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--site"
                  >
                    <Globe size={16} aria-hidden="true" />
                    <span>Site officiel</span>
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                ) : isSocialLoading ? (
                  <button
                    type="button"
                    disabled
                    className="btn btn--site"
                    style={{ opacity: 0.75 }}
                  >
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                    <span>Recherche du site...</span>
                  </button>
                ) : (
                  <a
                    href={`https://www.google.com/search?q=${encodeURIComponent(company.nomComplet)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--site"
                  >
                    <Globe size={16} aria-hidden="true" />
                    <span>Rechercher le site</span>
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                )}
              </div>

              {company.labels.length > 0 && (
                <div className="identite__labels">
                  {company.labels.map((lbl) => (
                    <span key={lbl} className="label-officiel">
                      <CheckCircle2 size={13} aria-hidden="true" />
                      {lbl}
                    </span>
                  ))}
                </div>
              )}

              <div className="grille">
                <div className="grille__cell">
                  <span className="grille__label">SIRET Établissement</span>
                  <strong className="grille__valeur num">{company.siret}</strong>
                </div>
                <div className="grille__cell">
                  <span className="grille__label">Catégorie INSEE</span>
                  <strong className="grille__valeur num">{company.categorieEntreprise}</strong>
                </div>
                <div className="grille__cell">
                  <span className="grille__label">Date de création</span>
                  <strong className="grille__valeur num">{company.dateCreation}</strong>
                </div>
                <div className="grille__cell">
                  <span className="grille__label">Effectif salarié</span>
                  <strong className="grille__valeur num">{company.effectifLabel}</strong>
                </div>
                <div className="grille__cell">
                  <span className="grille__label">Réseau ouvert</span>
                  <strong className="grille__valeur num">
                    {company.nbEtablissementsOuverts} / {company.nbEtablissements} étab.
                  </strong>
                </div>
                <div className="grille__cell">
                  <span className="grille__label">Nature juridique</span>
                  <strong className="grille__valeur num">{company.natureJuridique}</strong>
                </div>
                <div className="grille__cell grille__cell--large">
                  <span className="grille__label">N° TVA Intracommunautaire</span>
                  <strong className="grille__valeur num">{company.tva || 'Non renseigné'}</strong>
                </div>
              </div>
            </section>

            {/* 2. Offre & Présence Web (Apify) */}
            {webEnrichment && (
              <section className="bloc bloc--ratio gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="bloc__titre" style={{ fontSize: '15px', color: 'var(--text-primary)' }}>
                    <Globe size={16} style={{ color: 'var(--primary)' }} aria-hidden="true" />
                    <span>Offre &amp; Présence Web (Apify)</span>
                  </h2>
                  <span className="num" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {webEnrichment.pagesAnalysees} pages analysées
                  </span>
                </div>

                <div>
                  <p className="web__titre">
                    {webEnrichment.titre}
                  </p>
                  {webEnrichment.description && (
                    <p className="web__description">
                      {webEnrichment.description}
                    </p>
                  )}
                </div>

                {webEnrichment.servicesDetectes?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {webEnrichment.servicesDetectes.map((srv) => (
                      <span key={srv} className="badge badge--faible">
                        {srv}
                      </span>
                    ))}
                  </div>
                )}

                {webEnrichment.extraitOffre && (
                  <blockquote className="web__extrait">
                    « {webEnrichment.extraitOffre} »
                  </blockquote>
                )}
              </section>
            )}

            {/* 3. Localisation & Mini-carte */}
            <section className="duo">
              <article className="bloc">
                <div className="flex flex-col">
                  <h2 className="bloc__titre">
                    <MapPin size={16} aria-hidden="true" />
                    <span>Adresse &amp; Implantation</span>
                  </h2>
                  <div className="adresse-bloc">
                    <span className="adresse-bloc__label">
                      Établissement local
                    </span>
                    <span className="adresse-bloc__valeur">{company.adresse}</span>
                  </div>
                  <div className="adresse-bloc adresse-bloc--siege">
                    <span className="adresse-bloc__label">
                      Siège social
                    </span>
                    <span className="adresse-bloc__valeur">{company.siegeAdresse}</span>
                  </div>
                </div>

                {typeof company.lat === 'number' && typeof company.lng === 'number' && (
                  <p className="gps">
                    GPS : {company.lat.toFixed(6)}, {company.lng.toFixed(6)}
                  </p>
                )}
              </article>

              <article className="bloc bloc--minicarte">
                {typeof company.lat === 'number' && typeof company.lng === 'number' ? (
                  <div ref={mapContainerRef} className="w-full h-full min-h-[280px]" />
                ) : (
                  <div className="p-6 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Coordonnées GPS non disponibles pour cet établissement.
                  </div>
                )}
              </article>
            </section>

            {/* 4. Dirigeants & Données Financières */}
            <section className="duo">
              <article className="bloc">
                <h2 className="bloc__titre">
                  <Users size={16} aria-hidden="true" />
                  <span>Dirigeants ({company.dirigeants.length})</span>
                </h2>
                {company.dirigeants.length === 0 ? (
                  <p className="bloc__note" style={{ fontSize: '14px' }}>
                    Aucun dirigeant renseigné publiquement.
                  </p>
                ) : (
                  <ul className="dirigeants">
                    {company.dirigeants.slice(0, 6).map((d, idx) => (
                      <li key={idx} className="dirigeant">
                        <div>
                          <strong>
                            {d.denomination || `${d.prenoms || ''} ${d.nom || ''}`.trim()}
                          </strong>
                          {d.qualite && (
                            <span className="dirigeant__qualite">
                              {d.qualite}
                            </span>
                          )}
                        </div>
                        <Building2 size={15} aria-hidden="true" />
                      </li>
                    ))}
                  </ul>
                )}
              </article>

              <article className="bloc gap-2.5">
                <div className="flex flex-col">
                  <h2 className="bloc__titre">
                    <Euro size={16} aria-hidden="true" />
                    <span>Données Financières</span>
                  </h2>
                  {company.latestFinance ? (
                    <div className="finances">
                      <div className="finance">
                        <span className="finance__label">
                          Chiffre d'affaires ({company.latestFinance.year})
                        </span>
                        <strong className="finance__valeur">
                          {formatCurrency(company.latestFinance.ca)}
                        </strong>
                      </div>
                      <div className={`finance ${company.latestFinance.resultat_net >= 0 ? 'finance--positif' : 'finance--negatif'}`}>
                        <span className="finance__label">
                          Résultat net ({company.latestFinance.year})
                        </span>
                        <strong className="finance__valeur">
                          {formatCurrency(company.latestFinance.resultat_net)}
                        </strong>
                      </div>
                    </div>
                  ) : (
                    <p className="bloc__note" style={{ fontSize: '14px' }}>
                      Comptes annuels non publiés ou confidentiels.
                    </p>
                  )}
                </div>

                <div className="finance__pied">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar size={14} aria-hidden="true" /> Créé le <strong>{company.dateCreation}</strong>
                  </span>
                </div>
              </article>
            </section>

            {/* 5. Derniers posts des réseaux sociaux (temps réel via scrapper2.js) */}
            <section
              id="reseaux-sociaux"
              ref={socialSectionRef}
              className="bloc gap-3 mb-6 scroll-mt-16"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="bloc__titre" style={{ fontSize: '15px', color: 'var(--text-primary)' }}>
                    <Share2 size={16} style={{ color: 'var(--primary)' }} aria-hidden="true" />
                    <span>Derniers posts — Réseaux Sociaux (Temps réel)</span>
                  </h2>
                  {isSocialLoading && (
                    <span className="chargement">
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                      <span>Scraping en direct...</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {socialData?.updatedAt && !isSocialLoading && (
                    <span className="num" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      Mis à jour à {new Date(socialData.updatedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={isSocialLoading}
                    onClick={() => fetchRealtimeSocials(company, { forceRefresh: true })}
                    className="btn"
                  >
                    <RefreshCw size={14} className={isSocialLoading ? 'animate-spin' : ''} aria-hidden="true" />
                    <span>Actualiser</span>
                  </button>
                </div>
              </div>

              {/* Sélecteur de réseau social */}
              <div className="onglets" role="tablist" aria-label="Filtrer par réseau social">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeNetwork === 'all'}
                  onClick={() => setActiveNetwork('all')}
                  className={`onglet ${activeNetwork === 'all' ? 'is-actif' : ''}`}
                >
                  Tous les réseaux
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeNetwork === 'instagram'}
                  onClick={() => setActiveNetwork('instagram')}
                  className={`onglet ${activeNetwork === 'instagram' ? 'is-actif' : ''}`}
                >
                  Instagram
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeNetwork === 'facebook'}
                  onClick={() => setActiveNetwork('facebook')}
                  className={`onglet ${activeNetwork === 'facebook' ? 'is-actif' : ''}`}
                >
                  Facebook
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeNetwork === 'tiktok'}
                  onClick={() => setActiveNetwork('tiktok')}
                  className={`onglet ${activeNetwork === 'tiktok' ? 'is-actif' : ''}`}
                >
                  TikTok
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeNetwork === 'x'}
                  onClick={() => setActiveNetwork('x')}
                  className={`onglet ${activeNetwork === 'x' ? 'is-actif' : ''}`}
                >
                  X (Twitter)
                </button>
              </div>

              {socialError && (
                <div role="alert" className="alerte">
                  {socialError}
                </div>
              )}

              <div
                className={`grid gap-4 items-start ${activeNetwork === 'all' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
                  }`}
              >
                {(activeNetwork === 'all' || activeNetwork === 'instagram') && (
                  <div className="flex flex-col gap-2 min-w-0">
                    <div className="flex items-center justify-between gap-2 px-1">
                      <span className="pastille">Instagram</span>
                      {instagramUrl && (
                        <a
                          href={instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="lien-fiche inline-flex items-center gap-1"
                        >
                          <span>Profil</span>
                          <ExternalLink size={12} aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    {latestInstagramPost ? (
                      <InstagramPostCard
                        post={latestInstagramPost}
                        profileUrl={instagramUrl}
                      />
                    ) : isSocialLoading ? (
                      <div className="etat-chargement">
                        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                        <span>Récupération du dernier post Instagram...</span>
                      </div>
                    ) : (
                      <p className="vide">
                        Aucun post Instagram trouvé pour cette enseigne.
                      </p>
                    )}
                  </div>
                )}

                {(activeNetwork === 'all' || activeNetwork === 'facebook') && (
                  <div className="flex flex-col gap-2 min-w-0">
                    <div className="flex items-center justify-between gap-2 px-1">
                      <span className="pastille">Facebook</span>
                      {facebookUrl && (
                        <a
                          href={facebookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="lien-fiche inline-flex items-center gap-1"
                        >
                          <span>Page</span>
                          <ExternalLink size={12} aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    {latestFacebookPost ? (
                      <FacebookPostCard
                        post={latestFacebookPost}
                        profileUrl={facebookUrl}
                      />
                    ) : isSocialLoading ? (
                      <div className="etat-chargement">
                        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                        <span>Récupération du dernier post Facebook...</span>
                      </div>
                    ) : (
                      <p className="vide">
                        Aucun post Facebook trouvé pour cette enseigne.
                      </p>
                    )}
                  </div>
                )}

                {(activeNetwork === 'all' || activeNetwork === 'tiktok') && (
                  <div className="flex flex-col gap-2 min-w-0">
                    <div className="flex items-center justify-between gap-2 px-1">
                      <span className="pastille">TikTok</span>
                      {tiktokUrl && (
                        <a
                          href={tiktokUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="lien-fiche inline-flex items-center gap-1"
                        >
                          <span>Profil</span>
                          <ExternalLink size={12} aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    {latestTiktokPost ? (
                      <TikTokPostCard
                        post={latestTiktokPost}
                        profileUrl={tiktokUrl}
                      />
                    ) : isSocialLoading ? (
                      <div className="etat-chargement">
                        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                        <span>Récupération du dernier post TikTok...</span>
                      </div>
                    ) : (
                      <p className="vide">
                        Aucun post TikTok trouvé pour cette enseigne.
                      </p>
                    )}
                  </div>
                )}

                {(activeNetwork === 'all' || activeNetwork === 'x') && (
                  <div className="flex flex-col gap-2 min-w-0">
                    <div className="flex items-center justify-between gap-2 px-1">
                      <span className="pastille">X (Twitter)</span>
                      {xUrl && (
                        <a
                          href={xUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="lien-fiche inline-flex items-center gap-1"
                        >
                          <span>Profil</span>
                          <ExternalLink size={12} aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    {latestXPost ? (
                      <XPostCard
                        post={latestXPost}
                        profileUrl={xUrl}
                      />
                    ) : isSocialLoading ? (
                      <div className="etat-chargement">
                        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                        <span>Récupération du dernier post X...</span>
                      </div>
                    ) : (
                      <p className="vide">
                        Aucun post X trouvé pour cette enseigne.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
