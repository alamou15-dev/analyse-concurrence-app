import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, LocateFixed, Map as MapIcon, BarChart3, Users, Loader2, RotateCcw, Search, ShieldCheck, TriangleAlert, X } from 'lucide-react';
import { searchAddresses } from '../services/apiClient.js';
import { fetchNearbyCompetitors, findSectorById, getNafLabel } from '../services/entreprisesApi.js';
import SectorAutocomplete from './SectorAutocomplete.jsx';
import { formatDistance, formatDensity } from '../utils/geo.js';
import CarteConcurrence from './CarteConcurrence.jsx';
import ThreatInfo from './ThreatInfo.jsx';
import { RatioCard, ClosuresCard } from './ZoneInsights.jsx';
import useZoneInsights from './useZoneInsights.js';
import BrandValidationModal from './BrandValidationModal.jsx';

const DEFAULT_COORDS = [48.8847, 2.2385]; // Paris — La Défense / Puteaux
const RADII = [
  { value: 500, label: '500m' },
  { value: 1000, label: '1km' },
  { value: 2000, label: '2km' },
  { value: 5000, label: '5km' },
];

// Niveau (menace ou saturation) -> suffixe de classe : badge--eleve, concurrent--modere, niveau--faible…
const THREAT_CLASS = {
  Élevé: 'eleve',
  Modéré: 'modere',
  Faible: 'faible',
};

/**
 * Île React principale : connecte l'API Recherche d'Entreprises (/near_point)
 * avec debounce 300ms + AbortController, synchronisation carte/liste et responsive Bureau/Mobile.
 */
export default function ExplorerApp() {
  const [sectorId, setSectorId] = useState('restauration');
  const [targetCoords, setTargetCoords] = useState(DEFAULT_COORDS);
  const [radius, setRadius] = useState(1000);
  const [places, setPlaces] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  // Erreur API réelle (réseau / 429) : on n'affiche AUCUNE donnée de remplacement.
  const [apiError, setApiError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [asideTab, setAsideTab] = useState('list'); // bureau : 'list' | 'zone'
  const [filterText, setFilterText] = useState('');
  const [validationModalOpen, setValidationModalOpen] = useState(false);
  const [validationQuery, setValidationQuery] = useState('');
  const [validatedBrand, setValidatedBrand] = useState(null);
  const [totalResults, setTotalResults] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Adresse autocomplete + GPS
  const [addressQuery, setAddressQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLocating, setIsLocating] = useState(false);

  // Détection bureau / mobile pour n'avoir qu'une seule instance Leaflet montée
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  // Navigation mobile (100dvh) + Bottom Sheet
  const [mobileTab, setMobileTab] = useState('map'); // 'map' | 'list' | 'kpis'
  const [sheetExpanded, setSheetExpanded] = useState(false);

  const cardRefs = useRef({});
  // Après le choix d'une suggestion, on remplit le champ avec son libellé :
  // ce changement ne doit pas relancer l'autocomplétion (sinon la liste se rouvre).
  const skipNextSuggestRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Appel API /near_point avec debounce 300ms + AbortController.
  // La recherche d'enseigne passe désormais par la modale de validation (Brave + Selenium + Hunter Logo).
  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        // Charger les 5 premières pages (jusqu'à 100 établissements) en parallèle
        const first = await fetchNearbyCompetitors({
          lat: targetCoords[0],
          lng: targetCoords[1],
          radiusMeters: radius,
          sectorId,
          page: 1,
          signal: controller.signal,
        });

        let allPlaces = [...first.places];
        let loadedPage = 1;
        const maxInitialPages = Math.min(5, first.totalPages || 1);

        if (maxInitialPages > 1) {
          const extraPromises = [];
          for (let p = 2; p <= maxInitialPages; p += 1) {
            extraPromises.push(
              fetchNearbyCompetitors({
                lat: targetCoords[0],
                lng: targetCoords[1],
                radiusMeters: radius,
                sectorId,
                page: p,
                signal: controller.signal,
              })
            );
          }
          const extras = await Promise.all(extraPromises);
          const seen = new Set(allPlaces.map((item) => item.id));
          extras.forEach((extra) => {
            extra.places.forEach((item) => {
              if (!seen.has(item.id)) {
                seen.add(item.id);
                allPlaces.push(item);
              }
            });
          });
          allPlaces.sort((a, b) => (a.distance ?? 999999) - (b.distance ?? 999999));
          loadedPage = maxInitialPages;
        }

        setPlaces(allPlaces);
        setTotalResults(first.totalResults);
        setPage(loadedPage);
        setTotalPages(first.totalPages);
        setApiError(null);
        setSelectedId(null);
      } catch (err) {
        if (err?.name !== 'CanceledError' && err?.name !== 'AbortError') {
          // On vide la liste : mieux vaut aucun résultat qu'un résultat inventé ou périmé.
          setPlaces([]);
          setTotalResults(0);
          setPage(1);
          setTotalPages(1);
          setSelectedId(null);
          setApiError({
            message: err?.message || 'Service indisponible.',
            isRateLimit: Boolean(err?.isRateLimit),
            retryAfterSeconds: err?.retryAfterSeconds ?? null,
          });
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [targetCoords, radius, sectorId, reloadKey]);

  async function handleLoadMore() {
    if (isLoadingMore || page >= totalPages) return;
    const nextPage = page + 1;
    setIsLoadingMore(true);
    try {
      const res = await fetchNearbyCompetitors({
        lat: targetCoords[0],
        lng: targetCoords[1],
        radiusMeters: radius,
        sectorId,
        page: nextPage,
      });
      setPlaces((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        const merged = [...prev, ...res.places.filter((p) => !seen.has(p.id))];
        return merged.sort((a, b) => (a.distance ?? 999999) - (b.distance ?? 999999));
      });
      setPage(nextPage);
    } catch (err) {
      setApiError({
        message: err?.message || 'Service indisponible.',
        isRateLimit: Boolean(err?.isRateLimit),
        retryAfterSeconds: err?.retryAfterSeconds ?? null,
        partial: true,
      });
    } finally {
      setIsLoadingMore(false);
    }
  }

  // Autocomplétion d'adresse via API BAN / IGN
  useEffect(() => {
    if (skipNextSuggestRef.current) {
      skipNextSuggestRef.current = false;
      return undefined;
    }
    if (addressQuery.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await searchAddresses(addressQuery.trim());
        setSuggestions(res);
      } catch {
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [addressQuery]);

  const filteredPlaces = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return places;
    return places.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.siret.includes(q)
    );
  }, [places, filterText]);

  // KPIs calculés en temps réel à partir du total API (totalResults)
  const kpis = useMemo(() => {
    const count = totalResults || places.length;
    const areaKm2 = Math.PI * Math.pow(radius / 1000, 2);
    const density = count / areaKm2;
    let saturation = 'Faible';
    let saturationKey = 'Faible';
    if (density >= 8) {
      saturation = 'Saturé';
      saturationKey = 'Élevé';
    } else if (density >= 3) {
      saturation = 'Modéré';
      saturationKey = 'Modéré';
    }
    const opportunity = Math.max(15, Math.min(95, 88 - Math.round(density * 3)));
    return { count, density, saturation, saturationKey, opportunity };
  }, [totalResults, places.length, radius]);

  const sectorNaf = findSectorById(sectorId).naf;
  const zone = useZoneInsights({ lat: targetCoords[0], lng: targetCoords[1], naf: sectorNaf });
  // Pendant une panne, les indicateurs calculés sur 0 résultat seraient trompeurs.
  const showKpis = !apiError || apiError.partial;
  const kpiValue = (v) => (showKpis ? v : '—');

  const selectedPlace = useMemo(
    () => places.find((p) => p.id === selectedId) || null,
    [places, selectedId]
  );

  function openValidationForQuery(rawQuery) {
    const q = String(rawQuery || '').trim();
    if (q.length < 2) return;
    setValidationQuery(q);
    setValidationModalOpen(true);
  }

  function openValidationForPlace(place) {
    if (!place) return;
    const q = place.siret
      ? `${place.name} ${place.siret}`
      : `${place.name} ${place.address || ''}`.trim();
    openValidationForQuery(q);
  }

  function handleSelectFromMap(id) {
    setSelectedId(id);
    setSheetExpanded(true);
    const el = cardRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function handleSelectFromList(id) {
    setSelectedId(id);
    if (window.innerWidth < 1024) {
      setMobileTab('map');
      setSheetExpanded(true);
    }
  }

  function handleGeolocate() {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        setTargetCoords([
          Number(pos.coords.latitude.toFixed(6)),
          Number(pos.coords.longitude.toFixed(6)),
        ]);
      },
      () => setIsLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  function renderCompetitorCards() {
    if (!isLoading && apiError && !apiError.partial) {
      return (
        <p className="vide">
          Aucune donnée affichée tant que le service ne répond pas.
        </p>
      );
    }
    if (!isLoading && filteredPlaces.length === 0) {
      return (
        <p className="vide">
          Aucun établissement actif trouvé dans le rayon de {formatDistance(radius)}.
        </p>
      );
    }

    return filteredPlaces.map((place) => {
      const isSelected = place.id === selectedId;
      const level = THREAT_CLASS[place.threat] || THREAT_CLASS.Modéré;
      return (
        <article
          key={place.id}
          ref={(el) => {
            if (el) cardRefs.current[place.id] = el;
          }}
          onClick={() => handleSelectFromList(place.id)}
          className={`concurrent concurrent--${level}${isSelected ? ' is-selection' : ''}`}
        >
          <div className="concurrent__tete">
            <h3 className="concurrent__nom">
              {place.name}
            </h3>
            <span className={`badge badge--${level}`}>
              Menace {place.threat}
            </span>
            <ThreatInfo place={place} />
          </div>

          <p className="concurrent__adresse">
            {place.address}
          </p>

          <div className="concurrent__donnees">
            <div>
              <span className="donnee__label">SIRET</span>
              <span className="donnee__valeur">{place.siret}</span>
            </div>
            <div>
              <span className="donnee__label">Activité</span>
              <span className="donnee__valeur" title={place.category}>
                {getNafLabel(place.category)}
              </span>
            </div>
            <div>
              <span className="donnee__label">Effectif</span>
              <span className="donnee__valeur">{place.effectifLabel}</span>
            </div>
            <div className="donnee--distance">
              <span className="donnee__label">Distance</span>
              <span className="donnee__valeur">
                {formatDistance(place.distance)}
              </span>
            </div>
          </div>

          <div className="concurrent__pied">
            <a
              href={`/concurrent?siren=${encodeURIComponent(place.siren)}&siret=${encodeURIComponent(place.siret || '')}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openValidationForPlace(place);
              }}
              className="lien-fiche"
            >
              Voir la fiche complète →
            </a>
          </div>
        </article>
      );
    });
  }

  const saturationLevel = THREAT_CLASS[kpis.saturationKey] || THREAT_CLASS.Modéré;

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden">
      {/* ==================== EN-TÊTE : SECTEUR, RAYON, ADRESSE & GPS ==================== */}
      <header className="entete shrink-0 z-30">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-2 lg:gap-4">
          <div className="min-w-0">
            <h1 className="marque__titre">
              GéoConcurrence Pro
            </h1>
            <p className="marque__source hidden sm:block">
              API Recherche d’Entreprises (data.gouv.fr) • Paris — La Défense / Puteaux
            </p>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center gap-2 min-w-0">
            <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 min-w-0">
              <SectorAutocomplete
                sectorId={sectorId}
                onChange={setSectorId}
              />

              <div
                className="rayons basis-full lg:basis-auto"
                role="group"
                aria-label="Rayon de chalandise"
              >
                {RADII.map((r) => {
                  const active = radius === r.value;
                  return (
                    <button
                      key={r.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setRadius(r.value)}
                      className={`rayon flex-1 lg:flex-none${active ? ' is-actif' : ''}`}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Barre adresse & GPS */}
            <div className="flex items-center gap-2 relative lg:w-[268px]">
              <div className="adresse">
                <Search size={14} className="adresse__ico" aria-hidden="true" />
                <input
                  type="text"
                  value={addressQuery}
                  onChange={(e) => setAddressQuery(e.target.value)}
                  placeholder="Rechercher une adresse, ville ou code postal..."
                  className="champ champ--adresse"
                />
                {suggestions.length > 0 && (
                  <ul className="suggestions">
                    {suggestions.map((s, idx) => (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => {
                            if (typeof s.lat === 'number' && typeof s.lng === 'number') {
                              setTargetCoords([s.lat, s.lng]);
                            }
                            skipNextSuggestRef.current = true;
                            setAddressQuery(s.label);
                            setSuggestions([]);
                          }}
                          className="suggestion"
                        >
                          {s.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <button
                type="button"
                onClick={handleGeolocate}
                disabled={isLocating}
                aria-label={isLocating ? 'GPS...' : 'GPS'}
                className="btn w-8 px-0 sm:w-auto sm:px-[11px]"
              >
                <LocateFixed size={15} aria-hidden="true" />
                <span className="hidden sm:inline">{isLocating ? 'GPS...' : 'GPS'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ==================== BANDEAU KPIs BUREAU ==================== */}
      <section aria-label="Indicateurs clés" className="hidden lg:block shrink-0">
        <div className="kpis">
          <div className="kpi">
            <span className="kpi__label">Acteurs ({formatDistance(radius)})</span>
            <p className="kpi__valeur">{kpiValue(kpis.count)}</p>
          </div>
          <div className="kpi">
            <span className="kpi__label">Densité</span>
            <p className="kpi__valeur">{kpiValue(`${formatDensity(kpis.density)} / km²`)}</p>
          </div>
          <div className="kpi">
            <span className="kpi__label">Saturation</span>
            {showKpis ? (
              <div>
                <span className="kpi__badge">
                  <span className={`badge badge--${saturationLevel}`}>
                    {kpis.saturation}
                  </span>
                </span>
                <span className={`niveau niveau--${saturationLevel}`} aria-hidden="true"><i /><i /><i /></span>
              </div>
            ) : (
              <p className="kpi__valeur">—</p>
            )}
          </div>
          <div className="kpi">
            <span className="kpi__label">Score Opportunité</span>
            <p className="kpi__valeur kpi__valeur--accent">{kpiValue(`${kpis.opportunity} / 100`)}</p>
            {showKpis && (
              <div className="jauge" style={{ '--v': kpis.opportunity }} aria-hidden="true"><i /></div>
            )}
          </div>
          <div className="kpi kpi--hab">
            <span className="kpi__label">Habitants / concurrent</span>
            <p className="kpi__valeur">
              {zone.ratioStatus === 'ready' && zone.ratio?.inhabitantsPerCompetitor
                ? `1 pour ${zone.ratio.complete ? '' : '≤ '}${zone.ratio.inhabitantsPerCompetitor.toLocaleString('fr-FR')} hab.`
                : zone.ratioStatus === 'loading' ? '…' : '—'}
            </p>
            <span className="kpi__note">
              {zone.commune ? `Commune : ${zone.commune.nom}` : 'Commune du point'}
            </span>
          </div>
        </div>
      </section>

      {/* ==================== ZONE PRINCIPALE (BUREAU 100vh / MOBILE 100dvh) ==================== */}
      <main className="flex-1 min-h-0 flex flex-col overflow-hidden relative">
        {apiError && (
          <div role="alert" className="panne">
            <span className="panne__ico">
              <TriangleAlert size={22} aria-hidden="true" />
            </span>
            <div className="panne__texte">
              <p className="panne__titre">Service indisponible : aucune donnée affichée</p>
              <p className="panne__detail">
                {apiError.message}{' '}
                {apiError.partial
                  ? 'Les résultats déjà affichés sont réels mais incomplets.'
                  : 'L’application n’affiche jamais de concurrents inventés : ne prenez pas de décision tant que les données ne sont pas chargées.'}
                {apiError.isRateLimit && apiError.retryAfterSeconds
                  ? ` Réessayez dans ${apiError.retryAfterSeconds} s.`
                  : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setApiError(null);
                setReloadKey((k) => k + 1);
              }}
              className="btn btn--reessayer"
            >
              <RotateCcw size={14} aria-hidden="true" /> Réessayer
            </button>
          </div>
        )}

        {/* LAYOUT BUREAU (>= 1024px) */}
        {isDesktop ? (
          <div className="grid grid-cols-12 gap-3 px-[14px] pt-3 pb-[14px] flex-1 min-h-0 w-full max-w-[1440px] mx-auto">
            <aside className="col-span-5 flex flex-col gap-2.5 min-h-0 h-full overflow-hidden">
              <div
                role="tablist"
                aria-label="Contenu de la colonne"
                className="onglets"
              >
                {[
                  { id: 'list', label: `Concurrents (${kpiValue(kpis.count)})` },
                  { id: 'zone', label: 'Analyse de la zone' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={asideTab === t.id}
                    onClick={() => setAsideTab(t.id)}
                    className={`onglet${asideTab === t.id ? ' is-actif' : ''}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {asideTab === 'zone' ? (
                <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
                  <RatioCard zone={zone} onRetry={zone.retry} />
                  <ClosuresCard zone={zone} onRetry={zone.retry} initialVisible={6} />
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={filterText}
                      onChange={(e) => setFilterText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && filterText.trim().length >= 2) {
                          e.preventDefault();
                          openValidationForQuery(filterText);
                        }
                      }}
                      placeholder="Rechercher une enseigne (ex: Bioburger) ou SIRET..."
                      className="champ flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => openValidationForQuery(filterText)}
                      disabled={filterText.trim().length < 2}
                      className="btn brand-modal__submit"
                      style={{ height: 32 }}
                      title="Ouvrir la modale de validation (Brave + Hunter Logo + Selenium)"
                    >
                      <ShieldCheck size={14} />
                      Vérifier
                    </button>
                    {isLoading && (
                      <span className="chargement">
                        <Loader2 size={14} className="animate-spin" />
                        Chargement...
                      </span>
                    )}
                  </div>

                  {validatedBrand && (
                    <div className="validated-brand" role="status">
                      {validatedBrand.logoUrl && (
                        <img
                          src={validatedBrand.logoUrl}
                          alt=""
                          className="validated-brand__logo"
                        />
                      )}
                      <span className="validated-brand__info">
                        <strong>Validée :</strong>{' '}
                        {validatedBrand.data?.nom_entreprise || validatedBrand.query}
                        {validatedBrand.data?.siret ? ` • SIRET ${validatedBrand.data.siret}` : ''}
                      </span>
                      {(validatedBrand.data?.siren || validatedBrand.data?.siret) && (
                        <a
                          href={`/concurrent?siren=${encodeURIComponent(
                            validatedBrand.data.siren || validatedBrand.data.siret.slice(0, 9)
                          )}&siret=${encodeURIComponent(validatedBrand.data.siret || '')}`}
                          className="lien-fiche"
                          style={{ flex: 'none' }}
                        >
                          Fiche →
                        </a>
                      )}
                      <button
                        type="button"
                        className="btn btn--icone"
                        style={{ width: 24, height: 24 }}
                        onClick={() => setValidatedBrand(null)}
                        aria-label="Masquer la confirmation"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  )}

                  <div className="compteur">
                    <span>
                      <strong>
                        {filteredPlaces.length}
                      </strong>{' '}
                      affiché(s) sur{' '}
                      <strong>
                        {totalResults}
                      </strong>{' '}
                      dans l'API
                    </span>
                    {page < totalPages && (
                      <button
                        type="button"
                        onClick={handleLoadMore}
                        disabled={isLoadingMore}
                        className="btn btn--secondaire"
                      >
                        {isLoadingMore ? 'Chargement...' : 'Charger +25'}
                      </button>
                    )}
                  </div>

                  <div className="flex-1 overflow-y-auto flex flex-col gap-1.5 pr-1">
                    {renderCompetitorCards()}
                  </div>
                </>
              )}
            </aside>

            <section className="col-span-7 min-h-0 h-full flex flex-col overflow-hidden">
              <CarteConcurrence
                places={places}
                targetCoords={targetCoords}
                radius={radius}
                selectedId={selectedId}
                onTargetMove={setTargetCoords}
                onSelectPlace={handleSelectFromMap}
                onOpenValidation={openValidationForPlace}
                isVisible={true}
              />
            </section>
          </div>
        ) : (
          /* LAYOUT MOBILE (< 1024px) */
          <div className="flex-1 min-h-0 flex flex-col relative overflow-hidden">
            {mobileTab === 'map' && (
              <div className="flex-1 min-h-0 flex flex-col relative overflow-hidden">
                <CarteConcurrence
                  places={places}
                  targetCoords={targetCoords}
                  radius={radius}
                  selectedId={selectedId}
                  onTargetMove={setTargetCoords}
                  onSelectPlace={handleSelectFromMap}
                  onOpenValidation={openValidationForPlace}
                  isVisible={mobileTab === 'map'}
                />

                {/* Bottom Sheet coulissant */}
                <div
                  className="feuille absolute bottom-0 left-0 right-0 z-30 transition-all"
                  style={{
                    maxHeight: sheetExpanded ? '65%' : '116px',
                    overflowY: sheetExpanded ? 'auto' : 'hidden',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setSheetExpanded(!sheetExpanded)}
                    aria-expanded={sheetExpanded}
                    className="feuille__tete"
                  >
                    <span>
                      Synthèse Zone ({kpiValue(kpis.count)} acteurs){isLoading ? ' • Mise à jour...' : ''}
                    </span>
                    {sheetExpanded ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                  </button>

                  <div className="feuille__kpis">
                    <div className="mini">
                      <span className="mini__label">Densité</span>
                      <strong className="mini__valeur">{kpiValue(`${formatDensity(kpis.density)}/km²`)}</strong>
                    </div>
                    <div className="mini">
                      <span className="mini__label">Saturation</span>
                      <strong className="mini__valeur">{kpiValue(kpis.saturation)}</strong>
                    </div>
                    <div className="mini mini--accent">
                      <span className="mini__label">Opportunité</span>
                      <strong className="mini__valeur">{kpiValue(`${kpis.opportunity}/100`)}</strong>
                    </div>
                  </div>

                  {sheetExpanded && selectedPlace && (
                    <div className="feuille__selection">
                      <p className="feuille__selection-nom">{selectedPlace.name}</p>
                      <p className="feuille__selection-adresse">{selectedPlace.address}</p>
                      <p className="feuille__selection-meta">
                        SIRET {selectedPlace.siret} • {formatDistance(selectedPlace.distance)} • {selectedPlace.effectifLabel}
                      </p>
                      <a
                        href={`/concurrent?siren=${encodeURIComponent(selectedPlace.siren)}&siret=${encodeURIComponent(selectedPlace.siret || '')}`}
                        onClick={(e) => {
                          e.preventDefault();
                          openValidationForPlace(selectedPlace);
                        }}
                        className="lien-fiche"
                      >
                        Voir la fiche complète →
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {mobileTab === 'list' && (
              <div className="flex-1 overflow-y-auto px-3 py-2.5 flex flex-col gap-1.5">
                <div className="flex items-center gap-2 flex-none">
                  <input
                    type="text"
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && filterText.trim().length >= 2) {
                        e.preventDefault();
                        openValidationForQuery(filterText);
                      }
                    }}
                    placeholder="Rechercher une enseigne (ex: Bioburger)..."
                    className="champ flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => openValidationForQuery(filterText)}
                    disabled={filterText.trim().length < 2}
                    className="btn brand-modal__submit"
                    style={{ height: 32 }}
                  >
                    <ShieldCheck size={14} />
                    Vérifier
                  </button>
                </div>
                {validatedBrand && (
                  <div className="validated-brand flex-none" role="status">
                    {validatedBrand.logoUrl && (
                      <img
                        src={validatedBrand.logoUrl}
                        alt=""
                        className="validated-brand__logo"
                      />
                    )}
                    <span className="validated-brand__info">
                      <strong>Validée :</strong>{' '}
                      {validatedBrand.data?.nom_entreprise || validatedBrand.query}
                      {validatedBrand.data?.siret ? ` • ${validatedBrand.data.siret}` : ''}
                    </span>
                    {(validatedBrand.data?.siren || validatedBrand.data?.siret) && (
                      <a
                        href={`/concurrent?siren=${encodeURIComponent(
                          validatedBrand.data.siren || validatedBrand.data.siret.slice(0, 9)
                        )}&siret=${encodeURIComponent(validatedBrand.data.siret || '')}`}
                        className="lien-fiche"
                        style={{ flex: 'none' }}
                      >
                        Fiche →
                      </a>
                    )}
                    <button
                      type="button"
                      className="btn btn--icone"
                      style={{ width: 24, height: 24 }}
                      onClick={() => setValidatedBrand(null)}
                      aria-label="Masquer la confirmation"
                    >
                      <X size={13} />
                    </button>
                  </div>
                )}
                {renderCompetitorCards()}
              </div>
            )}

            {mobileTab === 'kpis' && (
              <div className="flex-1 overflow-y-auto px-3 py-2.5 flex flex-col gap-2">
                <div className="kpis-mobile">
                  <div className="kpi">
                    <span className="kpi__label">Acteurs dans le rayon</span>
                    <p className="kpi__valeur">{kpiValue(kpis.count)}</p>
                  </div>
                  <div className="kpi">
                    <span className="kpi__label">Densité locale</span>
                    <p className="kpi__valeur">{kpiValue(`${formatDensity(kpis.density)} / km²`)}</p>
                  </div>
                  <div className="kpi kpi--score">
                    <span className="kpi__label">Score d'opportunité</span>
                    <p className="kpi__valeur kpi__valeur--accent">{kpiValue(`${kpis.opportunity} / 100`)}</p>
                    {showKpis && (
                      <div className="jauge" style={{ '--v': kpis.opportunity }} aria-hidden="true"><i /></div>
                    )}
                  </div>
                </div>
                <RatioCard zone={zone} onRetry={zone.retry} />
                <ClosuresCard zone={zone} onRetry={zone.retry} />
              </div>
            )}
          </div>
        )}
      </main>

      {/* ==================== NAVIGATION MOBILE EN BAS ==================== */}
      <nav
        aria-label="Navigation mobile"
        className="nav-mobile lg:hidden shrink-0 z-30"
      >
        <button
          type="button"
          onClick={() => setMobileTab('map')}
          aria-current={mobileTab === 'map' ? 'page' : undefined}
          className={`nav-mobile__item${mobileTab === 'map' ? ' is-actif' : ''}`}
        >
          <MapIcon size={18} />
          <span>Carte</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('list')}
          aria-current={mobileTab === 'list' ? 'page' : undefined}
          className={`nav-mobile__item${mobileTab === 'list' ? ' is-actif' : ''}`}
        >
          <Users size={18} />
          <span>Concurrents ({kpiValue(kpis.count)})</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('kpis')}
          aria-current={mobileTab === 'kpis' ? 'page' : undefined}
          className={`nav-mobile__item${mobileTab === 'kpis' ? ' is-actif' : ''}`}
        >
          <BarChart3 size={18} />
          <span>Analyse</span>
        </button>
      </nav>

      <BrandValidationModal
        isOpen={validationModalOpen}
        query={validationQuery}
        targetCoords={targetCoords}
        locationLabel={addressQuery.trim()}
        sectorName={findSectorById(sectorId).name}
        sectorNaf={sectorNaf}
        onClose={() => setValidationModalOpen(false)}
        onValidate={(result) => {
          setValidatedBrand(result);
          setValidationModalOpen(false);
          const siret = (result?.data?.siret || '').replace(/\s+/g, '');
          const siren = (result?.data?.siren || '').replace(/\s+/g, '') || siret.slice(0, 9);
          if (siren) {
            try {
              sessionStorage.setItem(
                `validatedBrand:${siren}`,
                JSON.stringify({
                  data: result?.data || {},
                  logoUrl: result?.logoUrl || '',
                  screenshotUrl: result?.screenshotUrl || '',
                  verdicts: result?.verdicts || {},
                })
              );
            } catch {
              // Stockage session indisponible (navigation privée stricte, quota)
            }
            const params = new URLSearchParams({ siren });
            if (siret) params.set('siret', siret);
            window.location.href = `/concurrent?${params.toString()}`;
          }
        }}
      />
    </div>
  );
}
