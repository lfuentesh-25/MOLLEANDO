import React, { useState } from 'react';
import {
  MapPin, Heart, QrCode, Award, Sparkles, RefreshCw, ShieldAlert, Recycle,
  ChevronRight, Search, Car, Users, Wifi, CreditCard, Accessibility, RotateCcw, Store
} from 'lucide-react';
import {
  PLACES, CHARACTERS, MEDALS, CITY_LAYERS, Place, Business,
  BusinessCategory, computeLeagueScore, League
} from '../data/molleandoData';
import { AppState } from '../store/useAppStore';
import { MollendoMap } from '../components/MollendoMap';

export type TuristaTab = 'inicio' | 'explorar' | 'negocios' | 'coleccion' | 'perfil';

interface Props {
  tab: TuristaTab;
  setTab: (t: TuristaTab) => void;
  state: AppState;
  onVisitPlace: (id: string, name: string, xp: number) => void;
  onRateBusiness: (id: string, rating: number, attention: number) => void;
  onToggleFavorite: (id: string) => void;
  onSync: () => void;
  onResetDemo: () => void;
  onSwitchToNegocio: () => void;
}

const CHOLLONCO_LINES = [
  '«¡Hola! Soy el Chollonco. Empieza tu recorrido desde cero por Mollendo.»',
  '«¿Perdido? Yo te guío por zonas históricas, restaurantes, hoteles y más.»',
  '«¡Funciono online y offline! Valida con QR cada lugar que visites.»',
  '«¡Desbloquea medallas 3D, personajes y sellos en tu Pasaporte Digital!»',
];

const CATEGORIES: ('Todas' | BusinessCategory)[] = [
  'Todas', 'Restaurante', 'Hotel / Hospedaje', 'Ferretería', 'Farmacia', 'Cafetería', 'Bodega / Barrio'
];

function leagueBadgeStyle(league: League): React.CSSProperties {
  if (league === 'Oro') return { background: 'var(--dorado)', color: 'var(--profundo)' };
  if (league === 'Plata') return { background: 'var(--arena)', color: 'var(--profundo)' };
  if (league === 'Cobre') return { background: 'var(--roca)', color: 'var(--profundo)' };
  return { background: 'var(--profundo)', color: 'var(--crema)' };
}

export const TuristaViews: React.FC<Props> = ({
  tab, setTab, state, onVisitPlace, onRateBusiness, onToggleFavorite, onSync, onResetDemo, onSwitchToNegocio
}) => {
  const [cholloncoIdx, setCholloncoIdx] = useState(0);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(PLACES[0]);
  const [selectedMapBiz, setSelectedMapBiz] = useState<Business | null>(null);
  const [showPlaces, setShowPlaces] = useState(true);
  const [showBusinesses, setShowBusinesses] = useState(true);
  const [showRisk, setShowRisk] = useState(true);
  const [showRecycle, setShowRecycle] = useState(true);

  // Business search & filters
  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'Todas' | BusinessCategory>('Todas');
  const [leagueFilter, setLeagueFilter] = useState<'Todas' | League>('Todas');
  const [onlyParking, setOnlyParking] = useState(false);
  const [onlyWifi, setOnlyWifi] = useState(false);
  const [onlyCard, setOnlyCard] = useState(false);
  const [onlyAccessible, setOnlyAccessible] = useState(false);
  const [minCapacity, setMinCapacity] = useState<0 | 25 | 50>(0);

  const [expandedBizId, setExpandedBizId] = useState<string | null>(null);
  const [passportFlipped, setPassportFlipped] = useState(false);
  const [ratingTarget, setRatingTarget] = useState<Business | null>(null);
  const [ratingVal, setRatingVal] = useState(5);
  const [attentionVal, setAttentionVal] = useState(5);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const level = Math.floor(state.xp / 200) + 1;
  const levelPct = Math.round(((state.xp % 200) / 200) * 100);

  const isMedalUnlocked = (m: typeof MEDALS[number]) => {
    if (m.type === 'places') return state.visitedPlaces.length >= m.requirementCount;
    if (m.type === 'history') {
      const histCount = state.visitedPlaces.filter(id => PLACES.find(p => p.id === id)?.category === 'Zona Histórica').length;
      return histCount >= m.requirementCount;
    }
    if (m.type === 'photo') return state.visitedPlaces.length >= m.requirementCount;
    if (m.type === 'business') return state.visitedBusinesses.length >= m.requirementCount;
    return state.streakDays >= m.requirementCount;
  };

  const isCharUnlocked = (id: string) => {
    if (id === 'cangrejo') return state.visitedPlaces.length >= 1;
    if (id === 'tortuga') return state.visitedPlaces.includes('playa-catarindo') || state.visitedPlaces.includes('lagunas-mejia');
    if (id === 'pulpo') return state.visitedBusinesses.length >= 2;
    if (id === 'chollonco-exp') {
      const histCount = state.visitedPlaces.filter(pid => PLACES.find(p => p.id === pid)?.category === 'Zona Histórica').length;
      return histCount >= 2;
    }
    return state.visitedPlaces.length >= 5;
  };

  const filteredBusinesses = state.businesses
    .map(b => ({ b, ...computeLeagueScore(b) }))
    .filter(({ b, league }) => {
      if (catFilter !== 'Todas' && b.category !== catFilter) return false;
      if (leagueFilter !== 'Todas' && league !== leagueFilter) return false;
      if (onlyParking && !b.hasParking) return false;
      if (onlyWifi && !b.hasWifi) return false;
      if (onlyCard && !b.hasCardPayment) return false;
      if (onlyAccessible && !b.hasAccessibility) return false;
      if (minCapacity > 0 && b.capacity < minCapacity) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inName = b.name.toLowerCase().includes(q) || b.description.toLowerCase().includes(q) || b.address.toLowerCase().includes(q);
        const inMenu = b.menu.some(m => m.name.toLowerCase().includes(q));
        if (!inName && !inMenu) return false;
      }
      return true;
    });

  return (
    <div className="scroll-area">
      {toast && (
        <div className="card-3d-enter" style={{
          position: 'sticky', top: 0, zIndex: 50, marginBottom: 10,
          background: 'var(--profundo)', color: 'var(--crema)', padding: '10px 14px',
          borderRadius: 14, fontSize: 13, fontWeight: 700, textAlign: 'center',
          boxShadow: '0 6px 16px rgba(0,0,0,0.2)'
        }}>
          {toast}
        </div>
      )}

      {tab === 'inicio' && (
        <div className="scene-3d" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Chollonco 3D Hero */}
          <div
            className="chollonco-3d"
            onClick={() => setCholloncoIdx(i => (i + 1) % CHOLLONCO_LINES.length)}
            style={{
              background: 'linear-gradient(135deg, var(--mar-claro) 0%, var(--mar) 100%)',
              borderRadius: 20, padding: 14, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer'
            }}
          >
            <img
              src="./chollonco.jpg"
              alt="Chollonco"
              style={{ width: 74, height: 74, borderRadius: 16, objectFit: 'contain', background: '#fff', padding: 4, flexShrink: 0 }}
            />
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                Guía 3D · Toca para hablar
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 3, lineHeight: 1.3 }}>
                {CHOLLONCO_LINES[cholloncoIdx]}
              </div>
            </div>
          </div>

          {/* XP & Streak (starts at 0) */}
          <div className="card card-3d-enter" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: 12, color: 'var(--salvia)', fontWeight: 700 }}>NIVEL {level} · INICIO DESDE CERO</span>
                <h3 style={{ fontSize: 18 }}>{state.xp} XP</h3>
              </div>
              <div style={{ background: 'var(--sol)', padding: '6px 12px', borderRadius: 14, fontWeight: 800, fontSize: 13 }}>
                🔥 Racha: {state.streakDays} días
              </div>
            </div>
            <div style={{ height: 10, background: '#EEE8DF', borderRadius: 8, overflow: 'hidden' }}>
              <div style={{ width: `${levelPct}%`, height: '100%', background: 'var(--mar)', transition: 'width 0.4s ease' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--salvia)', fontWeight: 600 }}>
              <span>{state.visitedPlaces.length}/5 atractivos</span>
              <span>{state.visitedBusinesses.length} negocios visitados</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button className="btn-primary" onClick={() => setTab('explorar')}>
              <MapPin size={17} /> Mapa Real
            </button>
            <button className="btn-accent" onClick={() => setTab('negocios')}>
              <Store size={17} /> Buscar Negocios
            </button>
          </div>

          {/* Recommended Places */}
          <div>
            <h3 style={{ fontSize: 16, marginBottom: 8 }}>Lugares turísticos e históricos</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {PLACES.slice(0, 4).map(p => {
                const visited = state.visitedPlaces.includes(p.id);
                return (
                  <div
                    key={p.id}
                    className="card card-3d-enter"
                    onClick={() => { setSelectedMapBiz(null); setSelectedPlace(p); setTab('explorar'); }}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                  >
                    <div>
                      <span style={{
                        fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 10,
                        background: visited ? 'var(--mar-claro)' : 'var(--arena)'
                      }}>
                        {visited ? '✓ Visitado' : p.category}
                      </span>
                      <div style={{ fontWeight: 700, fontSize: 15, marginTop: 4 }}>{p.name}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--salvia)' }}>{p.shortDesc}</div>
                    </div>
                    <ChevronRight size={18} color="var(--salvia)" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'explorar' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 19 }}>Mapa actual de Mollendo</h2>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--salvia)' }}>
              {state.isOffline ? 'Modo Offline' : 'OpenStreetMap'}
            </span>
          </div>

          {/* Layer Toggles */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button className="btn-outline" onClick={() => setShowPlaces(v => !v)} style={{ fontSize: 11, padding: '4px 9px', background: showPlaces ? 'var(--mar-claro)' : 'transparent' }}>
              🏛️ Turísticos
            </button>
            <button className="btn-outline" onClick={() => setShowBusinesses(v => !v)} style={{ fontSize: 11, padding: '4px 9px', background: showBusinesses ? 'var(--dorado)' : 'transparent' }}>
              🏪 Establecimientos
            </button>
            <button className="btn-outline" onClick={() => setShowRisk(v => !v)} style={{ fontSize: 11, padding: '4px 9px', background: showRisk ? '#FFF0E6' : 'transparent' }}>
              <ShieldAlert size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />Riesgos
            </button>
            <button className="btn-outline" onClick={() => setShowRecycle(v => !v)} style={{ fontSize: 11, padding: '4px 9px', background: showRecycle ? '#E8F8F5' : 'transparent' }}>
              <Recycle size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />Reciclaje
            </button>
          </div>

          <MollendoMap
            places={PLACES}
            businesses={state.businesses}
            layers={CITY_LAYERS}
            visitedPlaces={state.visitedPlaces}
            showPlaces={showPlaces}
            showBusinesses={showBusinesses}
            showRisk={showRisk}
            showRecycle={showRecycle}
            isOffline={state.isOffline}
            selectedId={selectedMapBiz?.id || selectedPlace?.id || null}
            onSelectPlace={(p) => { setSelectedMapBiz(null); setSelectedPlace(p); }}
            onSelectBusiness={(b) => { setSelectedPlace(null); setSelectedMapBiz(b); }}
            onLayerToast={showToast}
          />

          {selectedPlace && (
            <div className="card card-3d-enter" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span style={{ fontSize: 11, fontWeight: 800, background: 'var(--mar-claro)', padding: '2px 8px', borderRadius: 10 }}>
                    {selectedPlace.category} · +{selectedPlace.xp} XP
                  </span>
                  <h3 style={{ fontSize: 18, marginTop: 4 }}>{selectedPlace.name}</h3>
                </div>
                <button onClick={() => onToggleFavorite(selectedPlace.id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  <Heart size={22} fill={state.favorites.includes(selectedPlace.id) ? '#E6A069' : 'none'} color="var(--profundo)" />
                </button>
              </div>
              <p style={{ fontSize: 12, color: 'var(--salvia)', fontWeight: 600 }}>{selectedPlace.location}</p>
              <p style={{ fontSize: 13.5, lineHeight: 1.45 }}>{selectedPlace.history}</p>
              <button
                className="btn-primary"
                onClick={() => {
                  onVisitPlace(selectedPlace.id, selectedPlace.name, selectedPlace.xp);
                  showToast(state.isOffline
                    ? `Visita guardada offline (+${selectedPlace.xp} XP).`
                    : `¡Visita QR validada! +${selectedPlace.xp} XP y sello desbloqueado.`);
                }}
              >
                <QrCode size={17} />
                {state.visitedPlaces.includes(selectedPlace.id) ? 'Visita validada ✓' : 'Validar visita con QR'}
              </button>
            </div>
          )}

          {selectedMapBiz && (
            <div className="card card-3d-enter" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, fontWeight: 800, background: 'var(--dorado)', padding: '2px 8px', borderRadius: 10 }}>
                  {selectedMapBiz.category}
                </span>
                <span style={{ fontSize: 12, fontWeight: 700 }}>👥 Cap. {selectedMapBiz.capacity} pers.</span>
              </div>
              <h3 style={{ fontSize: 17 }}>{selectedMapBiz.name}</h3>
              <p style={{ fontSize: 12, color: 'var(--salvia)' }}>📍 {selectedMapBiz.address} · 🕒 {selectedMapBiz.hours}</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', fontSize: 11, fontWeight: 700 }}>
                {selectedMapBiz.hasParking && <span style={{ background: '#EEF9F7', padding: '3px 8px', borderRadius: 8 }}>🚗 Con cochera</span>}
                {selectedMapBiz.hasWifi && <span style={{ background: '#EEF9F7', padding: '3px 8px', borderRadius: 8 }}>📶 Wi-Fi</span>}
                {selectedMapBiz.hasCardPayment && <span style={{ background: '#EEF9F7', padding: '3px 8px', borderRadius: 8 }}>💳 Yape/Tarjeta</span>}
                {selectedMapBiz.hasAccessibility && <span style={{ background: '#EEF9F7', padding: '3px 8px', borderRadius: 8 }}>♿ Accesible</span>}
              </div>
              <button className="btn-accent" onClick={() => setRatingTarget(selectedMapBiz)}>
                <QrCode size={15} /> Validar visita QR y valorar
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'negocios' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 19 }}>Establecimientos</h2>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--salvia)' }}>{filteredBusinesses.length} encontrados</span>
          </div>

          {/* Search Bar */}
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 11, top: 11, color: 'var(--salvia)' }} />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar restaurante, hotel, ferretería, plato..."
              style={{
                width: '100%', padding: '9px 12px 9px 34px', borderRadius: 14,
                border: '1.5px solid var(--arena)', fontSize: 13, background: '#fff'
              }}
            />
          </div>

          {/* Category Filter */}
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
            {CATEGORIES.map(c => (
              <button
                key={c}
                onClick={() => setCatFilter(c)}
                style={{
                  border: '1.5px solid var(--profundo)', borderRadius: 14, padding: '4px 10px',
                  fontSize: 11.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
                  background: catFilter === c ? 'var(--profundo)' : 'transparent',
                  color: catFilter === c ? 'var(--crema)' : 'var(--profundo)',
                }}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Attribute & Capacity Filters */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <FilterChip active={onlyParking} onClick={() => setOnlyParking(v => !v)} icon={<Car size={12} />} label="Cochera" />
            <FilterChip active={onlyWifi} onClick={() => setOnlyWifi(v => !v)} icon={<Wifi size={12} />} label="Wi-Fi" />
            <FilterChip active={onlyCard} onClick={() => setOnlyCard(v => !v)} icon={<CreditCard size={12} />} label="Yape/Tarjeta" />
            <FilterChip active={onlyAccessible} onClick={() => setOnlyAccessible(v => !v)} icon={<Accessibility size={12} />} label="Accesible" />
            <FilterChip
              active={minCapacity > 0}
              onClick={() => setMinCapacity(v => (v === 0 ? 25 : v === 25 ? 50 : 0))}
              icon={<Users size={12} />}
              label={minCapacity === 0 ? 'Capacidad' : `${minCapacity}+ pers.`}
            />
          </div>

          {/* League Filter */}
          <div style={{ display: 'flex', gap: 5, overflowX: 'auto' }}>
            {(['Todas', 'Oro', 'Plata', 'Cobre', 'Nuevo establecimiento'] as const).map(l => (
              <button
                key={l}
                onClick={() => setLeagueFilter(l)}
                style={{
                  border: '1px solid var(--arena)', borderRadius: 12, padding: '3px 9px',
                  fontSize: 11, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
                  background: leagueFilter === l ? 'var(--sol)' : '#fff',
                  color: 'var(--profundo)',
                }}
              >
                {l === 'Todas' ? 'Todas las ligas' : l}
              </button>
            ))}
          </div>

          {filteredBusinesses.map(({ b, score, league }) => {
            const isExpanded = expandedBizId === b.id;
            return (
              <div key={b.id} className="card card-3d-enter" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ ...leagueBadgeStyle(league), fontSize: 10.5, fontWeight: 800, padding: '3px 8px', borderRadius: 10 }}>
                    {league === 'Nuevo establecimiento' ? league : `Liga ${league} · ${score} pts`}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--salvia)' }}>{b.category}</span>
                </div>
                <h3 style={{ fontSize: 15.5 }}>{b.name}</h3>
                <div style={{ fontSize: 12, color: 'var(--salvia)' }}>📍 {b.address} · 🕒 {b.hours}</div>
                <p style={{ fontSize: 13 }}>{b.description}</p>

                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', fontSize: 11, fontWeight: 700 }}>
                  <span style={{ background: '#F6F2EC', padding: '2px 7px', borderRadius: 8 }}>👥 {b.capacity} pers.</span>
                  <span style={{ background: '#F6F2EC', padding: '2px 7px', borderRadius: 8 }}>{b.hasParking ? '🚗 Cochera' : '🚫 Sin cochera'}</span>
                  {b.hasWifi && <span style={{ background: '#EEF9F7', padding: '2px 7px', borderRadius: 8 }}>📶 Wi-Fi</span>}
                  {b.hasCardPayment && <span style={{ background: '#EEF9F7', padding: '2px 7px', borderRadius: 8 }}>💳 Yape/Tarjeta</span>}
                </div>

                {/* Expandable Carta / Catálogo */}
                {isExpanded && (
                  <div style={{ background: '#FAF7F2', borderRadius: 12, padding: 10, border: '1px solid var(--arena)' }}>
                    <div style={{ fontWeight: 800, fontSize: 12.5, marginBottom: 6 }}>📋 Carta / Catálogo de servicios</div>
                    {b.menu.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, padding: '3px 0', borderBottom: '1px dashed #E5DDD2' }}>
                        <span>{item.name}</span>
                        <strong>{item.price}</strong>
                      </div>
                    ))}
                    {b.promoInfo && <div style={{ fontSize: 11.5, marginTop: 6, color: 'var(--profundo)' }}>📢 {b.promoInfo}</div>}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                  <button className="btn-outline" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => setExpandedBizId(isExpanded ? null : b.id)}>
                    {isExpanded ? 'Ocultar carta' : 'Ver carta / precios'}
                  </button>
                  <button className="btn-accent" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => setRatingTarget(b)}>
                    <QrCode size={14} /> Valorar QR
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'coleccion' && (
        <div className="passport-3d-wrap" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: 19 }}>Colección y Pasaporte 3D</h2>

          {/* Pasaporte Digital 3D */}
          <div
            className={`passport-3d-card ${passportFlipped ? 'is-flipped' : ''}`}
            onClick={() => setPassportFlipped(v => !v)}
            style={{
              background: 'var(--profundo)', color: 'var(--crema)', borderRadius: 20, padding: 16,
              border: '2px solid var(--dorado)', boxShadow: '0 14px 28px rgba(62,97,92,0.35)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--dorado)', letterSpacing: 1 }}>PASAPORTE DIGITAL 3D (Toca para inclinar)</div>
                <h3 style={{ color: 'var(--crema)', fontSize: 18 }}>Álbum de Mollendo</h3>
              </div>
              <div style={{ background: 'var(--dorado)', color: 'var(--profundo)', fontWeight: 800, padding: '6px 12px', borderRadius: 12, fontSize: 13 }}>
                {state.visitedPlaces.length}/5 Sellos
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              {PLACES.map(p => {
                const stamped = state.visitedPlaces.includes(p.id);
                return (
                  <div key={p.id} style={{
                    padding: '6px 10px', borderRadius: 12, fontSize: 11.5, fontWeight: 700,
                    background: stamped ? 'var(--dorado)' : 'rgba(255,255,255,0.12)',
                    color: stamped ? 'var(--profundo)' : 'var(--arena)'
                  }}>
                    {stamped ? '✓ ' : ''}{p.name.split(' ')[0]}
                  </div>
                );
              })}
            </div>
            <p style={{ fontSize: 11.5, color: 'var(--arena)', marginTop: 10 }}>
              Recompensas 100 % digitales. No es documento oficial ni otorga beneficios comerciales en esta etapa.
            </p>
          </div>

          {/* Personajes */}
          <div>
            <h3 style={{ fontSize: 16, marginBottom: 8 }}>Personajes coleccionables ({CHARACTERS.filter(c => isCharUnlocked(c.id)).length}/5)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {CHARACTERS.map(c => {
                const unlocked = isCharUnlocked(c.id);
                return (
                  <div key={c.id} className="card card-3d-enter" style={{ opacity: unlocked ? 1 : 0.65, textAlign: 'center' }}>
                    <div className={`medal-3d ${unlocked ? 'unlocked' : ''}`} style={{ fontSize: 32 }}>{unlocked ? c.emoji : '🔒'}</div>
                    <div style={{ fontWeight: 700, fontSize: 13.5, marginTop: 4 }}>{c.name}</div>
                    <span style={{ display: 'inline-block', marginTop: 4, fontSize: 10.5, fontWeight: 800, padding: '2px 8px', borderRadius: 10, background: c.color }}>
                      {c.rarity}
                    </span>
                    <div style={{ fontSize: 11, color: 'var(--salvia)', marginTop: 4 }}>{c.unlockHint}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Medallas */}
          <div>
            <h3 style={{ fontSize: 16, marginBottom: 8 }}>Medallas ({MEDALS.filter(isMedalUnlocked).length}/7)</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {MEDALS.map(m => {
                const unlocked = isMedalUnlocked(m);
                return (
                  <div key={m.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: unlocked ? 1 : 0.65 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>
                        <span className={`medal-3d ${unlocked ? 'unlocked' : ''}`}>{unlocked ? '🏅' : '🔒'}</span> {m.name}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--salvia)' }}>{m.description}</div>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--profundo)' }}>+{m.xpBonus} XP</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'perfil' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: 19 }}>Mi Perfil Turista</h2>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 15 }}>Sincronización Offline / Nube</strong>
              <span style={{ fontSize: 11.5, fontWeight: 800, padding: '3px 9px', borderRadius: 10, background: state.isOffline ? 'var(--sol)' : 'var(--mar-claro)' }}>
                {state.isOffline ? 'Sin internet' : 'Conectado'}
              </span>
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--salvia)' }}>
              {state.pendingSync.length === 0
                ? 'Todos tus registros locales están al día.'
                : `${state.pendingSync.length} actividad(es) guardada(s) localmente esperando conexión.`}
            </p>
            {state.pendingSync.length > 0 && (
              <button className="btn-primary" onClick={() => { onSync(); showToast('¡Sincronización completada!'); }}>
                <RefreshCw size={15} /> Sincronizar ahora
              </button>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontSize: 15, marginBottom: 6 }}>Lugares favoritos ({state.favorites.length})</h3>
            {state.favorites.length === 0 ? (
              <p style={{ fontSize: 12.5, color: 'var(--salvia)' }}>Aún no guardas favoritos.</p>
            ) : (
              state.favorites.map(fid => {
                const p = PLACES.find(x => x.id === fid);
                return p ? <div key={fid} style={{ fontSize: 13.5, padding: '4px 0' }}>❤️ {p.name}</div> : null;
              })
            )}
          </div>

          <button className="btn-accent" onClick={onSwitchToNegocio}>
            <Sparkles size={16} /> Cambiar a Perfil Negocio
          </button>

          <button className="btn-outline" onClick={() => { onResetDemo(); showToast('Progreso reiniciado a 0 XP.'); }}>
            <RotateCcw size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Reiniciar progreso desde cero
          </button>
        </div>
      )}

      {ratingTarget && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 500, padding: 16
        }}>
          <div className="card card-3d-enter" style={{ maxWidth: 360, width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ fontSize: 17 }}>Validar visita QR · {ratingTarget.name}</h3>
            <label style={{ fontSize: 13, fontWeight: 700 }}>
              Valoración general (50%): {ratingVal} ⭐
              <input type="range" min={1} max={5} step={1} value={ratingVal} onChange={e => setRatingVal(Number(e.target.value))} style={{ width: '100%' }} />
            </label>
            <label style={{ fontSize: 13, fontWeight: 700 }}>
              Calidad de atención (30%): {attentionVal} ⭐
              <input type="range" min={1} max={5} step={1} value={attentionVal} onChange={e => setAttentionVal(Number(e.target.value))} style={{ width: '100%' }} />
            </label>
            <p style={{ fontSize: 11.5, color: 'var(--salvia)' }}>Recompensa 100 % digital (+60 XP). No es certificación municipal.</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  onRateBusiness(ratingTarget.id, ratingVal, attentionVal);
                  showToast(state.isOffline ? 'Valoración guardada offline para sincronizar.' : '¡Valoración enviada! +60 XP');
                  setRatingTarget(null);
                }}
              >
                Confirmar
              </button>
              <button className="btn-outline" onClick={() => setRatingTarget(null)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const FilterChip: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({
  active, onClick, icon, label
}) => (
  <button
    onClick={onClick}
    style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      border: '1.5px solid var(--arena)', borderRadius: 12, padding: '4px 9px',
      fontSize: 11, fontWeight: 700, cursor: 'pointer',
      background: active ? 'var(--mar-claro)' : '#fff',
      borderColor: active ? 'var(--profundo)' : 'var(--arena)',
      color: 'var(--profundo)',
    }}
  >
    {icon}{label}
  </button>
);
