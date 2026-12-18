import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Place, Business, CityLayerPoint } from '../data/molleandoData';

interface MapProps {
  places: Place[];
  businesses: Business[];
  layers: CityLayerPoint[];
  visitedPlaces: string[];
  showPlaces: boolean;
  showBusinesses: boolean;
  showRisk: boolean;
  showRecycle: boolean;
  isOffline: boolean;
  selectedId: string | null;
  onSelectPlace: (p: Place) => void;
  onSelectBusiness: (b: Business) => void;
  onLayerToast: (msg: string) => void;
}

export const MollendoMap: React.FC<MapProps> = ({
  places,
  businesses,
  layers,
  visitedPlaces,
  showPlaces,
  showBusinesses,
  showRisk,
  showRecycle,
  isOffline,
  selectedId,
  onSelectPlace,
  onSelectBusiness,
  onLayerToast,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [-17.0235, -72.0142],
      zoom: 15,
      zoomControl: true,
      attributionControl: false,
    });
    const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);
    const group = L.layerGroup().addTo(map);

    mapRef.current = map;
    tileRef.current = tiles;
    markersRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !tileRef.current) return;
    if (isOffline) {
      mapRef.current.removeLayer(tileRef.current);
    } else if (!mapRef.current.hasLayer(tileRef.current)) {
      tileRef.current.addTo(mapRef.current);
    }
  }, [isOffline]);

  useEffect(() => {
    const group = markersRef.current;
    if (!group) return;
    group.clearLayers();

    if (showPlaces) {
      places.forEach(p => {
        const visited = visitedPlaces.includes(p.id);
        const active = selectedId === p.id;
        const icon = L.divIcon({
          className: '',
          html: `<div style="
            background:${active ? '#E6A069' : visited ? '#3CCABC' : '#3E615C'};
            color:${active || visited ? '#3E615C' : '#FAF6F0'};
            border:2px solid #fff;
            border-radius:12px;
            padding:3px 7px;
            font-size:11px;
            font-weight:800;
            white-space:nowrap;
            box-shadow:0 3px 8px rgba(0,0,0,0.28);
          ">${p.category === 'Alrededores' ? '🌿 ' : '🏛️ '}${p.name}</div>`,
          iconAnchor: [40, 12],
        });
        const m = L.marker([p.lat, p.lng], { icon }).addTo(group);
        m.on('click', () => {
          onSelectPlace(p);
          mapRef.current?.panTo([p.lat, p.lng], { animate: true });
        });
      });
    }

    if (showBusinesses) {
      businesses.forEach(b => {
        const active = selectedId === b.id;
        const emoji =
          b.category === 'Restaurante' ? '🍽️'
          : b.category === 'Hotel / Hospedaje' ? '🏨'
          : b.category === 'Ferretería' ? '🛠️'
          : b.category === 'Farmacia' ? '💊'
          : b.category === 'Cafetería' ? '☕' : '🏪';

        const icon = L.divIcon({
          className: '',
          html: `<div style="
            background:${active ? '#F2C46D' : '#FFFFFF'};
            color:#3E615C;
            border:2px solid #3E615C;
            border-radius:12px;
            padding:2px 6px;
            font-size:10.5px;
            font-weight:700;
            white-space:nowrap;
            box-shadow:0 2px 6px rgba(0,0,0,0.22);
          ">${emoji} ${b.name.replace(' (Ejemplo)', '')}</div>`,
          iconAnchor: [35, 10],
        });
        const m = L.marker([b.lat, b.lng], { icon }).addTo(group);
        m.on('click', () => {
          onSelectBusiness(b);
          mapRef.current?.panTo([b.lat, b.lng], { animate: true });
        });
      });
    }

    layers
      .filter(l => (l.type === 'riesgo' && showRisk) || (l.type === 'reciclaje' && showRecycle))
      .forEach(l => {
        const icon = L.divIcon({
          className: '',
          html: `<div style="
            width:24px;height:24px;border-radius:50%;
            background:${l.type === 'riesgo' ? '#E6A069' : '#3CCABC'};
            border:2px solid #fff;display:flex;align-items:center;justify-content:center;
            font-size:12px;box-shadow:0 2px 6px rgba(0,0,0,0.25);
          ">${l.type === 'riesgo' ? '⚠️' : '♻️'}</div>`,
          iconAnchor: [12, 12],
        });
        const m = L.marker([l.lat, l.lng], { icon }).addTo(group);
        m.on('click', () => onLayerToast(`${l.label}: ${l.detail}`));
      });
  }, [
    places, businesses, layers, visitedPlaces,
    showPlaces, showBusinesses, showRisk, showRecycle,
    selectedId, onSelectPlace, onSelectBusiness, onLayerToast
  ]);

  return (
    <div style={{ position: 'relative', height: 265, borderRadius: 20, overflow: 'hidden', border: '2px solid var(--profundo)', background: '#D9BFA7' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      {isOffline && (
        <div style={{
          position: 'absolute', top: 8, right: 8, zIndex: 400,
          background: 'var(--sol)', color: 'var(--profundo)', fontSize: 10.5, fontWeight: 800,
          padding: '4px 9px', borderRadius: 10, boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
        }}>
          Caché Offline Activa
        </div>
      )}
    </div>
  );
};
