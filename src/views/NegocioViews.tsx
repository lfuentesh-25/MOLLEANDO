import React, { useState } from 'react';
import { Store, Megaphone, BarChart3, QrCode, CheckCircle2, Sparkles } from 'lucide-react';
import { AppState, MyBusinessProfile } from '../store/useAppStore';
import { computeLeagueScore } from '../data/molleandoData';

export type NegocioTab = 'inicio' | 'publicaciones' | 'estadisticas' | 'reconocimientos';

interface Props {
  tab: NegocioTab;
  state: AppState;
  onUpdateBusiness: (patch: Partial<MyBusinessProfile>) => void;
  onAddPost: (text: string) => void;
  onSwitchToTurista: () => void;
}

export const NegocioViews: React.FC<Props> = ({
  tab, state, onUpdateBusiness, onAddPost, onSwitchToTurista
}) => {
  const [postText, setPostText] = useState('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const sampleBiz = state.businesses[0];
  const { score, league } = computeLeagueScore(sampleBiz);

  const notify = (msg: string) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(null), 2200);
  };

  return (
    <div className="scroll-area">
      {savedMsg && (
        <div style={{
          background: 'var(--profundo)', color: 'var(--crema)', padding: '9px 12px',
          borderRadius: 12, fontSize: 13, fontWeight: 700, marginBottom: 10, textAlign: 'center'
        }}>
          {savedMsg}
        </div>
      )}

      {tab === 'inicio' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--sol) 0%, var(--roca) 100%)',
            borderRadius: 18, padding: 14
          }}>
            <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Perfil Comercial Independiente</div>
            <h2 style={{ fontSize: 20, marginTop: 2 }}>{state.myBusiness.name}</h2>
            <div style={{ fontSize: 12.5, fontWeight: 600, marginTop: 2 }}>{state.myBusiness.category} · {state.myBusiness.zone}</div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ fontSize: 15 }}>Editar vitrina del negocio</h3>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Nombre comercial
              <input
                value={state.myBusiness.name}
                onChange={e => onUpdateBusiness({ name: e.target.value })}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1.5px solid var(--arena)', marginTop: 3 }}
              />
            </label>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Horarios de atención
              <input
                value={state.myBusiness.hours}
                onChange={e => onUpdateBusiness({ hours: e.target.value })}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1.5px solid var(--arena)', marginTop: 3 }}
              />
            </label>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Descripción
              <textarea
                rows={2}
                value={state.myBusiness.description}
                onChange={e => onUpdateBusiness({ description: e.target.value })}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1.5px solid var(--arena)', marginTop: 3 }}
              />
            </label>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Promoción informativa (no forma parte de la gamificación)
              <input
                value={state.myBusiness.promoInfo}
                onChange={e => onUpdateBusiness({ promoInfo: e.target.value })}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1.5px solid var(--arena)', marginTop: 3 }}
              />
            </label>
            <button className="btn-primary" onClick={() => notify('Cambios guardados en tu perfil local.')}>
              <CheckCircle2 size={16} /> Guardar cambios
            </button>
          </div>

          <button className="btn-outline" onClick={onSwitchToTurista}>
            <Sparkles size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Volver al Perfil Turista
          </button>
        </div>
      )}

      {tab === 'publicaciones' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: 19 }}>Publicaciones y novedades</h2>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <textarea
              rows={2}
              placeholder="Publica novedades, platos del día o promociones informativas..."
              value={postText}
              onChange={e => setPostText(e.target.value)}
              style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1.5px solid var(--arena)' }}
            />
            <button
              className="btn-accent"
              onClick={() => {
                if (state.isOffline) {
                  notify('Publicar novedades requiere conexión a internet.');
                  return;
                }
                onAddPost(postText);
                setPostText('');
                notify('Publicación agregada.');
              }}
            >
              <Megaphone size={15} /> Publicar novedad
            </button>
          </div>

          {state.myBusiness.posts.map(p => (
            <div key={p.id} className="card">
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--salvia)' }}>{p.date}</div>
              <p style={{ fontSize: 13.5, marginTop: 4 }}>{p.text}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'estadisticas' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: 19 }}>Estadísticas y Liga Comercial</h2>

          <div className="card" style={{ background: 'var(--profundo)', color: 'var(--crema)' }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--dorado)' }}>CLASIFICACIÓN TRANSPARENTE</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 4 }}>
              <h3 style={{ color: 'var(--crema)', fontSize: 22 }}>Liga {league}</h3>
              <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--mar-claro)' }}>{score} / 100</span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--arena)', marginTop: 6 }}>
              50% valoraciones + 30% calidad de atención + 20% visitas verificadas (máx. 30). No es certificación municipal.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="card">
              <div style={{ fontSize: 12, color: 'var(--salvia)', fontWeight: 700 }}>Visitas QR</div>
              <div style={{ fontSize: 24, fontWeight: 800 }}>{sampleBiz.verifiedVisits}</div>
            </div>
            <div className="card">
              <div style={{ fontSize: 12, color: 'var(--salvia)', fontWeight: 700 }}>Valoración</div>
              <div style={{ fontSize: 24, fontWeight: 800 }}>⭐ {sampleBiz.ratingAvg}</div>
            </div>
          </div>

          {state.isOffline && (
            <div style={{ background: '#FFF5EB', border: '1.5px solid var(--sol)', padding: 10, borderRadius: 12, fontSize: 12 }}>
              En modo Offline las estadísticas en tiempo real y ligas se actualizan al recuperar conexión.
            </div>
          )}
        </div>
      )}

      {tab === 'reconocimientos' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: 19 }}>QR y Reconocimientos</h2>
          <div className="card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 130, height: 130, borderRadius: 18, background: 'var(--crema)',
              border: '3px solid var(--profundo)', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <QrCode size={84} color="var(--profundo)" />
            </div>
            <strong style={{ fontSize: 15 }}>Código QR del establecimiento</strong>
            <p style={{ fontSize: 12.5, color: 'var(--salvia)' }}>
              El turista escanea este QR al visitarte para validar su recorrido y dejar su valoración.
            </p>
          </div>
          <div className="card">
            <div style={{ fontWeight: 700, fontSize: 14 }}>🏅 Negocio Verificado en Campo (Ejemplo)</div>
            <p style={{ fontSize: 12.5, color: 'var(--salvia)', marginTop: 3 }}>
              Reconocimiento digital otorgado por trayectoria y atención verificada en Mollendo.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
