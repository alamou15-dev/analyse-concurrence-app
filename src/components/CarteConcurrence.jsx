import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { formatDistance } from '../utils/geo.js';

// Correction des icônes Leaflet par défaut pour Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x.src || markerIcon2x,
  iconUrl: markerIcon.src || markerIcon,
  shadowUrl: markerShadow.src || markerShadow,
});

const TILE_LAYERS = {
  osm: {
    label: 'Clair (OSM)',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    subdomains: 'abc',
    darkFilter: false,
  },
  osmfr: {
    label: 'OSM France',
    url: 'https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap France',
    subdomains: 'abc',
    darkFilter: false,
  },
  dark: {
    label: 'Sombre',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    subdomains: 'abc',
    darkFilter: true,
  },
  test: {
    label: 'Test',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'HAHAHAHA',
    subdomains: 'abc',
    darkFilter: false,
  },
};

// Niveau de menace -> suffixe de classe (couleurs dans src/styles : --danger / --warning / --success)
const THREAT_CLASS = {
  Élevé: 'eleve',
  Modéré: 'modere',
  Faible: 'faible',
};

// Couleur d'un jeton CSS (Leaflet dessine le cercle en SVG et attend une couleur, pas une variable).
const cssToken = (name, fallback) =>
  (typeof window !== 'undefined' && getComputedStyle(document.documentElement).getPropertyValue(name).trim()) || fallback;

/**
 * Carte interactive Leaflet avec synchronisation bidirectionnelle,
 * point d'implantation déplaçable, cercle de chalandise et 3 fonds de carte.
 */
export default function CarteConcurrence({
  places = [],
  targetCoords = [48.8847, 2.2385],
  radius = 1000,
  selectedId = null,
  onTargetMove,
  onSelectPlace,
  onOpenValidation,
  isVisible = true,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const targetMarkerRef = useRef(null);
  const radiusCircleRef = useRef(null);
  const markersByIdRef = useRef({});

  const [tileKey, setTileKey] = useState('dark');

  // 1. Initialisation de la carte + ResizeObserver pour invalidateSize()
  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: targetCoords,
      zoom: 14,
      zoomControl: true,
    });

    const initialLayer = TILE_LAYERS.dark;
    tileLayerRef.current = L.tileLayer(initialLayer.url, {
      attribution: initialLayer.attribution,
      subdomains: initialLayer.subdomains,
      maxZoom: 19,
    }).addTo(map);

    map.on('click', (e) => {
      if (onTargetMove) {
        onTargetMove([
          Number(e.latlng.lat.toFixed(6)),
          Number(e.latlng.lng.toFixed(6)),
        ]);
      }
    });

    mapRef.current = map;

    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        map.invalidateSize();
      });
      ro.observe(container);
    }

    return () => {
      clearTimeout(timer);
      if (ro) ro.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      targetMarkerRef.current = null;
      radiusCircleRef.current = null;
      markersByIdRef.current = {};
    };
  }, []);

  // Recalcul de taille lors du basculement d'onglet mobile / vue
  useEffect(() => {
    if (isVisible && mapRef.current) {
      const t = setTimeout(() => mapRef.current?.invalidateSize(), 80);
      return () => clearTimeout(t);
    }
  }, [isVisible]);

  // 2. Changement de fond de carte (OSM / OSM France / Sombre)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const cfg = TILE_LAYERS[tileKey] || TILE_LAYERS.osm;
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      subdomains: cfg.subdomains,
      maxZoom: 19,
    }).addTo(map);

    const tilePane = map.getPane('tilePane');
    if (tilePane) {
      // Fond « Sombre » : tuiles OSM inversées par le filtre --map-filter-dark (src/styles/tokens.css)
      tilePane.classList.toggle('is-sombre', cfg.darkFilter);
    }
  }, [tileKey]);

  // 3. Point d'implantation déplaçable + cercle de zone de chalandise
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const targetIcon = L.divIcon({
      className: 'mq-wrap',
      html: '<span class="mq mq--projet"></span>',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    if (targetMarkerRef.current) {
      targetMarkerRef.current.setLatLng(targetCoords);
    } else {
      const marker = L.marker(targetCoords, {
        icon: targetIcon,
        draggable: true,
        zIndexOffset: 1000,
      }).addTo(map);

      marker.bindTooltip('Point cible (déplaçable)', { direction: 'top' });

      marker.on('dragend', (e) => {
        const pos = e.target.getLatLng();
        if (onTargetMove) {
          onTargetMove([
            Number(pos.lat.toFixed(6)),
            Number(pos.lng.toFixed(6)),
          ]);
        }
      });

      targetMarkerRef.current = marker;
    }

    if (radiusCircleRef.current) {
      radiusCircleRef.current.setLatLng(targetCoords);
      radiusCircleRef.current.setRadius(radius);
    } else {
      const circleColor = cssToken('--primary', '#62B0FF');
      radiusCircleRef.current = L.circle(targetCoords, {
        color: circleColor,
        weight: 1.5,
        dashArray: cssToken('--map-circle-dash', '4 5'),
        fillColor: circleColor,
        fillOpacity: 0.1,
        interactive: false,
        radius,
      }).addTo(map);
    }

    map.fitBounds(radiusCircleRef.current.getBounds(), { padding: [28, 28], animate: true });
  }, [targetCoords, radius]);

  // 4. Marqueurs personnalisés (L.divIcon) colorés selon la menace + popups
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    Object.values(markersByIdRef.current).forEach((m) => map.removeLayer(m));
    markersByIdRef.current = {};

    places.forEach((place) => {
      if (typeof place.lat !== 'number' || typeof place.lng !== 'number') return;

      const isSelected = place.id === selectedId;
      const level = THREAT_CLASS[place.threat] || THREAT_CLASS.Modéré;
      // Zone cliquable inchangée (24 px, 32 px si sélectionné) ; le point visible fait 11 px (16 px si sélectionné)
      const size = isSelected ? 32 : 24;

      const icon = L.divIcon({
        className: 'mq-wrap',
        html: `<span class="mq mq--${level}${isSelected ? ' is-selection' : ''}"></span>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([place.lat, place.lng], { icon }).addTo(map);

      marker.bindPopup(`
        <div class="popup">
          <strong class="popup__nom">${place.name}</strong><br/>
          <span class="popup__adresse">${place.address}</span><br/>
          <span class="popup__siret">
            SIRET ${place.siret || place.siren} • ${formatDistance(place.distance)}
          </span><br/>
          <span class="popup__meta">
            ${place.effectifLabel || 'Effectif N/C'}${place.dateCreation ? ` • Créé ${place.dateCreation.slice(0, 4)}` : ''}
          </span><br/>
          <span class="badge badge--${level}">
            Menace ${place.threat}
          </span><br/>
          <a href="/concurrent?siren=${encodeURIComponent(place.siren)}&siret=${encodeURIComponent(place.siret || '')}" class="lien-fiche">
            Voir la fiche complète →
          </a>
        </div>
      `);

      marker.on('click', () => {
        if (onSelectPlace) onSelectPlace(place.id);
      });

      marker.on('popupopen', (e) => {
        if (!onOpenValidation) return;
        const link = e.popup?.getElement()?.querySelector('.lien-fiche');
        if (!link) return;
        link.onclick = (evt) => {
          evt.preventDefault();
          onOpenValidation(place);
        };
      });

      markersByIdRef.current[place.id] = marker;
    });
  }, [places, selectedId]);

  // 5. Synchronisation liste -> carte : centrer & ouvrir la popup du concurrent sélectionné
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;

    const marker = markersByIdRef.current[selectedId];
    if (marker) {
      map.setView(marker.getLatLng(), Math.max(map.getZoom(), 15), { animate: true });
      marker.openPopup();
    }
  }, [selectedId]);

  return (
    <div className="carte-panneau">
      {/* Barre de sélection des 3 fonds de carte + coordonnées */}
      <div className="carte-barre">
        <div className="carte-cible">
          <span className="carte-cible__label">
            Point cible :
          </span>
          <span className="carte-cible__coord">
            {targetCoords[0].toFixed(4)}, {targetCoords[1].toFixed(4)}
          </span>
        </div>

        <div className="fonds" role="group" aria-label="Sélecteur de fond de carte">
          {Object.entries(TILE_LAYERS).map(([key, cfg]) => {
            const active = tileKey === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setTileKey(key)}
                className={`fond${active ? ' is-actif' : ''}`}
              >
                {cfg.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="carte-zone">
        {/* Conteneur Leaflet */}
        <div ref={containerRef} className="w-full flex-1 min-h-[360px] lg:min-h-[480px]" style={{ height: '100%' }} />

        {/* Légende compacte (posée sur la carte) */}
        <div className="legende">
          <span className="legende__item">
            <span className="pt pt--projet" />
            Projet
          </span>
          <span className="legende__item">
            <span className="pt pt--eleve" />
            Élevée
          </span>
          <span className="legende__item">
            <span className="pt pt--modere" />
            Modérée
          </span>
          <span className="legende__item">
            <span className="pt pt--faible" />
            Faible
          </span>
        </div>
      </div>
    </div>
  );
}
