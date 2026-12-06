import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

/**
 * Carte interactive Leaflet affichant les établissements géolocalisés.
 * Utilise un import dynamique de Leaflet pour éviter les erreurs SSR côté Astro.
 */
export default function MapView({ places, center = [48.8847, 2.2385] }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import('leaflet')).default;
      if (!isMounted) return;

      const map = L.map(containerRef.current).setView(center, 13);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      layerGroupRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    async function updateMarkers() {
      if (!mapRef.current || !layerGroupRef.current) return;
      const L = (await import('leaflet')).default;
      const group = layerGroupRef.current;
      group.clearLayers();

      const validPlaces = places.filter(
        (p) => typeof p.lat === 'number' && typeof p.lng === 'number' && !Number.isNaN(p.lat) && !Number.isNaN(p.lng)
      );

      if (validPlaces.length === 0) return;

      const bounds = [];
      validPlaces.forEach((place) => {
        bounds.push([place.lat, place.lng]);

        const marker = L.circleMarker([place.lat, place.lng], {
          radius: 8,
          fillColor: '#1D4ED8',
          color: '#FFFFFF',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.9,
        });

        const scoreLine =
          place.rating !== null && place.rating !== undefined
            ? `<br/>Note : <strong>${place.rating}/5</strong> (${place.reviews ?? 0} avis)`
            : '';

        marker.bindPopup(
          `<strong>${place.name}</strong><br/>${place.category}<br/>${place.address}${scoreLine}`
        );
        marker.addTo(group);
      });

      mapRef.current.fitBounds(bounds, { padding: [32, 32], maxZoom: 15 });
    }

    updateMarkers();
  }, [places]);

  return (
    <div
      className="border overflow-hidden"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        borderRadius: 'var(--radius-md)',
      }}
    >
      <div
        className="px-4 py-2 border-b flex items-center justify-between text-sm"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
      >
        <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
          Carte des établissements
        </span>
        <span className="font-mono-tech text-xs" style={{ color: 'var(--text-secondary)' }}>
          {places.filter((p) => p.lat && p.lng).length} point(s) géolocalisé(s)
        </span>
      </div>
      <div ref={containerRef} className="w-full h-[360px] lg:h-[460px]" />
    </div>
  );
}
