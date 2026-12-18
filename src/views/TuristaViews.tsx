import React, { useState } from 'react';
import {
  MapPin, Heart, QrCode, Award, Sparkles, WifiOff, RefreshCw, Star, ShieldAlert, Recycle, ChevronRight
} from 'lucide-react';
import {
  PLACES, CHARACTERS, MEDALS, CITY_LAYERS, Place, Business, computeLeagueScore, League
} from '../data/molleandoData';
import { AppState } from '../store/useAppStore';

export type TuristaTab = 'inicio' | 'explorar' | 'negocios' | 'coleccion' | 'perfil';

interface Props {
  tab: TuristaTab;
  setTab: (t: TuristaTab) => void;
  state: AppState;
  onVisitPlace: (id: string, name: string, xp: number) => void;
  onRateBusiness: (id: string, rating: number, attention: number) => void;
  onToggleFavorite: (id: string) => void;
  onSync: () => void;
  onSwitchToNegocio: () => void;
}

const CHOLLONCO_LINES = [
  '«¡Hola! Soy el Chollonco. ¿Listo para explorar Mollendo?»',
  '«¿Perdido? Yo te guío por rutas reales e historia verificada.»',
  '«¡Funciono incluso sin internet! Descarga y sal a caminar.»',
  '«¡Cada visita con QR suma medallas y sellos en tu Pasaporte!»',
];

function leagueBadgeStyle(league: League): React.CSSProperties {
  if (league === 'Oro') return { background: 'var(--dorado)', color: 'var(--profundo)' };
  if (league === 'Plata') return { background: 'var(--arena)', color: 'var(--profundo)' };
  if (league === 'Cobre') return { background: 'var(--roca)', color: 'var(--profundo)' };
  return { background: 'var(--profundo)', color: 'var(--crema)' };
}

export const TuristaViews: React.FC<Props> = ({
  tab, setTab, state, onVisitPlace, onRateBusiness, onToggleFavorite, onSync, onSwitchToNegocio
}) => {
  const [cholloncoIdx, setCholloncoIdx] = useState(0);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(PLACES[0]);
  const [showRisk, setShowRisk] = useState(true);
  const [showRecycle, setShowRecycle] = useState(true);
  const [leagueFilter, setLeagueFilter] = useState<'Todas' | League>('Todas');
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
      const histCount = state.visitedPlaces.filter(id => PLACES.find(p => p.id === id)?.category === 'Histórico').length;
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
    if (id === 'chollonco-exp') return state.visitedPlaces.length >= 3;
    return state.visitedPlaces.length >= 5;
  };

  return (
    <div className="scroll-area">
      {toast && (
        <div style={{
          position: 'sticky', top: 0, zIndex: 20, marginBottom: 10,
          background: 'var(--profundo)', color: 'var(--crema)', padding: '10px 14px',
          borderRadius: 14, fontSize: 13, fontWeight: 700, textAlign: 'center',
          boxShadow: '0 6px 16px rgba(0,0,0,0.2)'
        }}>
          {toast}
        </div>
      )}

      {tab === 'inicio' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Chollonco Hero */}
          <div
            onClick={() => setCholloncoIdx(i => (i + 1) % CHOLLONCO_LINES.length)}
            style={{
              background: 'linear-gradient(135deg, var(--mar-claro) 0%, var(--mar) 100%)',
              borderRadius: 20, padding: 14, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer'
            }}
          >
            <img
              src="./chollonco.jpg"
              alt="Chollonco"
              style={{ width: 72, height: 72, borderRadius: 16, objectFit: 'contain', background: '#fff', padding: 4, flexShrink: 0 }}
            />
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                Guía oficial · Toca para hablar
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, marginTop: 3, lineHeight: 1.3 }}>
                {CHOLLONCO_LINES[cholloncoIdx]}
              </div>
            </div>
          </div>

          {/* XP & Streak */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: 12, color: 'var(--salvia)', fontWeight: 700 }}>NIVEL {level} · EXPLORADOR</span>
                <h3 style={{ fontSize: 18 }}>{state.xp} XP</h3>
              </div>
              <div style={{ background: 'var(--sol)', padding: '6px 12px', borderRadius: 14, fontWeight: 800, fontSize: 13 }}>
                🔥 Racha: {state.streakDays} días
              </div>
            </div>
            <div style={{ height: 10, background: '#EEE8DF', borderRadius: 8, overflow: 'hidden' }}>
              <div style={{ width: `${levelPct}%`, height: '100%', background: 'var(--mar)' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--salvia)', fontWeight: 600 }}>
              <span>{state.visitedPlaces.length}/5 atractivos</span>
              <span>{state.visitedBusinesses.length} negocios visitados</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button className="btn-primary" onClick={() => setTab('explorar')}>
              <MapPin size={17} /> Explorar Mapa
            </button>
            <button className="btn-accent" onClick={() => setTab('coleccion')}>
              <Award size={17} /> Mi Pasaporte
            </button>
          </div>

          {/* Recommended Places */}
          <div>
            <h3 style={{ fontSize: 16, marginBottom: 8 }}>Lugares destacados de Mollendo</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {PLACES.slice(0, 4).map(p => {
                const visited = state.visitedPlaces.includes(p.id);
                return (
                  <div
                    key={p.id}
                    className="card"
                    onClick={() => { setSelectedPlace(p); setTab('explorar'); }}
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 19 }}>Mapa de Mollendo</h2>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--salvia)' }}>
              {state.isOffline ? 'Caché SQLite Offline' : 'OpenStreetMap Online'}
            </span>
          </div>

          {/* Layer Toggles */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className="btn-outline"
              onClick={() => setShowRisk(v => !v)}
              style={{
                fontSize: 11.5, padding: '5px 10px',
                background: showRisk ? '#FFF0E6' : 'transparent',
                borderColor: showRisk ? 'var(--sol)' : 'var(--arena)'
              }}
            >
              <ShieldAlert size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Zonas de riesgo
            </button>
            <button
              className="btn-outline"
              onClick={() => setShowRecycle(v => !v)}
              style={{
                fontSize: 11.5, padding: '5px 10px',
                background: showRecycle ? '#E8F8F5' : 'transparent',
                borderColor: showRecycle ? 'var(--mar)' : 'var(--arena)'
              }}
            >
              <Recycle size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Basura y reciclaje
            </button>
          </div>

          {/* Interactive Map Canvas */}
          <div style={{
            position: 'relative', height: 245, borderRadius: 20, overflow: 'hidden',
            background: 'linear-gradient(135deg, #75CABC 0%, #75CABC 38%, #D9BFA7 38%, #CFA78C 100%)',
            border: '2px solid var(--profundo)'
          }}>
            <div style={{ position: 'absolute', top: 10, left: 12, fontSize: 11, fontWeight: 800, color: 'var(--profundo)', opacity: 0.7 }}>
              OCÉANO PACÍFICO
            </div>
            <div style={{ position: 'absolute', bottom: 8, right: 10, fontSize: 10, fontWeight: 700, color: 'var(--profundo)', opacity: 0.75 }}>
              © OpenStreetMap (simulado)
            </div>

            {PLACES.map(p => {
              const active = selectedPlace?.id === p.id;
              const visited = state.visitedPlaces.includes(p.id);
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPlace(p)}
                  title={p.name}
                  style={{
                    position: 'absolute', left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%, -50%)',
                    background: active ? 'var(--sol)' : visited ? 'var(--mar)' : 'var(--profundo)',
                    color: active || visited ? 'var(--profundo)' : '#fff',
                    border: '2px solid #fff', borderRadius: 14, padding: '4px 8px',
                    fontSize: 11, fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.22)'
                  }}
                >
                  {p.category === 'Alrededores' ? '🌿 ' : '📍 '}{p.name.split(' ')[0]}
                </button>
              );
            })}

            {CITY_LAYERS.filter(l => (l.type === 'riesgo' && showRisk) || (l.type === 'reciclaje' && showRecycle)).map(l => (
              <div
                key={l.id}
                title={`${l.label}: ${l.detail}`}
                onClick={() => showToast(`${l.label}: ${l.detail}`)}
                style={{
                  position: 'absolute', left: `${l.x}%`, top: `${l.y}%`, transform: 'translate(-50%, -50%)',
                  width: 24, height: 24, borderRadius: '50%',
                  background: l.type === 'riesgo' ? '#E6A069' : '#3CCABC',
                  border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, cursor: 'pointer'
                }}
              >
                {l.type === 'riesgo' ? '⚠️' : '♻️'}
              </div>
            ))}
          </div>

          {/* Selected Place Detail */}
          {selectedPlace && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span style={{ fontSize: 11, fontWeight: 800, background: 'var(--mar-claro)', padding: '2px 8px', borderRadius: 10 }}>
                    {selectedPlace.category} · +{selectedPlace.xp} XP
                  </span>
                  <h3 style={{ fontSize: 18, marginTop: 4 }}>{selectedPlace.name}</h3>
                </div>
                <button
                  onClick={() => onToggleFavorite(selectedPlace.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                  aria-label="Favorito"
                >
                  <Heart
                    size={22}
                    fill={state.favorites.includes(selectedPlace.id) ? '#E6A069' : 'none'}
                    color="var(--profundo)"
                  />
                </button>
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--salvia)', fontWeight: 600 }}>{selectedPlace.location}</p>
              <p style={{ fontSize: 13.5, lineHeight: 1.45 }}>{selectedPlace.history}</p>
              <button
                className="btn-primary"
                onClick={() => {
                  onVisitPlace(selectedPlace.id, selectedPlace.name, selectedPlace.xp);
                  showToast(
                    state.isOffline
                      ? `Visita guardada offline (+${selectedPlace.xp} XP). Se sincronizará al reconectar.`
                      : `¡Visita validada por QR! +${selectedPlace.xp} XP y sello en tu Pasaporte.`
                  );
                }}
              >
                <QrCode size={17} />
                {state.visitedPlaces.includes(selectedPlace.id) ? 'Visita validada ✓' : 'Validar visita con QR'}
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'negocios' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 19 }}>Negocios locales</h2>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--salvia)' }}>Datos de ejemplo</span>
          </div>

          {/* League Filter */}
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
            {(['Todas', 'Oro', 'Plata', 'Cobre', 'Nuevo establecimiento'] as const).map(l => (
              <button
                key={l}
                onClick={() => setLeagueFilter(l)}
                style={{
                  border: '1.5px solid var(--profundo)', borderRadius: 16, padding: '5px 11px',
                  fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
                  background: leagueFilter === l ? 'var(--profundo)' : 'transparent',
                  color: leagueFilter === l ? 'var(--crema)' : 'var(--profundo)',
                }}
              >
                {l}
              </button>
            ))}
          </div>

          {state.isOffline && (
            <div style={{ background: '#FFF5EB', border: '1.5px solid var(--sol)', padding: '8px 12px', borderRadius: 12, fontSize: 12 }}>
              <strong>Modo Offline:</strong> Mostrando negocios guardados. Las ligas no se actualizan sin internet.
            </div>
          )}

          {state.businesses
            .map(b => ({ b, ...computeLeagueScore(b) }))
            .filter(item => leagueFilter === 'Todas' || item.league === leagueFilter)
            .map(({ b, score, league }) => (
              <div key={b.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <span style={{ ...leagueBadgeStyle(league), fontSize: 11, fontWeight: 800, padding: '3px 9px', borderRadius: 10 }}>
                      {league === 'Nuevo establecimiento' ? league : `Liga ${league} · ${score} pts`}
                    </span>
                    <h3 style={{ fontSize: 16, marginTop: 5 }}>{b.name}</h3>
                    <div style={{ fontSize: 12, color: 'var(--salvia)' }}>{b.category} · {b.zone}</div>
                  </div>
                </div>
                <p style={{ fontSize: 13 }}>{b.description}</p>
                {b.promoInfo && (
                  <div style={{ background: '#F6F2EC', padding: '6px 10px', borderRadius: 10, fontSize: 12 }}>
                    📢 {b.promoInfo}
                  </div>
                )}
                <div style={{ fontSize: 11.5, color: 'var(--salvia)' }}>
                  Horario: {b.hours} · ⭐ {b.ratingAvg} ({b.reviewsCount} valoraciones)
                </div>
                <button
                  className="btn-accent"
                  onClick={() => setRatingTarget(b)}
                  style={{ alignSelf: 'flex-start' }}
                >
                  <QrCode size={15} /> Validar visita QR y valorar
                </button>
              </div>
            ))}

          {ratingTarget && (
            <div style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
              display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 50, padding: 16
            }}>
              <div className="card" style={{ maxWidth: 360, width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h3 style={{ fontSize: 17 }}>Validar visita QR · {ratingTarget.name}</h3>
                <label style={{ fontSize: 13, fontWeight: 700 }}>
                  Valoración general (50%): {ratingVal} ⭐
                  <input type="range" min={1} max={5} step={1} value={ratingVal} onChange={e => setRatingVal(Number(e.target.value))} style={{ width: '100%' }} />
                </label>
                <label style={{ fontSize: 13, fontWeight: 700 }}>
                  Calidad de atención (30%): {attentionVal} ⭐
                  <input type="range" min={1} max={5} step={1} value={attentionVal} onChange={e => setAttentionVal(Number(e.target.value))} style={{ width: '100%' }} />
                </label>
                <p style={{ fontSize: 11.5, color: 'var(--salvia)' }}>
                  Recompensa 100 % digital (+60 XP). No es certificación municipal.
                </p>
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
      )}

      {tab === 'coleccion' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: 19 }}>Colección y Pasaporte</h2>

          {/* Pasaporte Digital */}
          <div style={{
            background: 'var(--profundo)', color: 'var(--crema)', borderRadius: 20, padding: 16,
            border: '2px solid var(--dorado)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--dorado)', letterSpacing: 1 }}>PASAPORTE DIGITAL</div>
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
              Recompensas 100 % digitales. No es un documento oficial ni otorga beneficios comerciales en esta etapa.
            </p>
          </div>

          {/* Personajes */}
          <div>
            <h3 style={{ fontSize: 16, marginBottom: 8 }}>Personajes coleccionables (5)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {CHARACTERS.map(c => {
                const unlocked = isCharUnlocked(c.id);
                return (
                  <div key={c.id} className="card" style={{ opacity: unlocked ? 1 : 0.6, textAlign: 'center' }}>
                    <div style={{ fontSize: 32 }}>{unlocked ? c.emoji : '🔒'}</div>
                    <div style={{ fontWeight: 700, fontSize: 13.5, marginTop: 4 }}>{c.name}</div>
                    <span style={{
                      display: 'inline-block', marginTop: 4, fontSize: 10.5, fontWeight: 800,
                      padding: '2px 8px', borderRadius: 10, background: c.color
                    }}>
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
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{unlocked ? '🏅 ' : '🔒 '}{m.name}</div>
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
              <span style={{
                fontSize: 11.5, fontWeight: 800, padding: '3px 9px', borderRadius: 10,
                background: state.isOffline ? 'var(--sol)' : 'var(--mar-claro)'
              }}>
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
        </div>
      )}
    </div>
  );
};
