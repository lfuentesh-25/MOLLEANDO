import React, { useState } from 'react';
import {
  Megaphone, QrCode, CheckCircle2, Sparkles, Plus, Trash2,
  FolderOpen, FilePlus2, FileCheck2, LogOut, ArrowLeft
} from 'lucide-react';
import { AppState, MyBusinessProfile } from '../store/useAppStore';
import { BusinessCategory, computeLeagueScore } from '../data/molleandoData';

export type NegocioTab = 'inicio' | 'publicaciones' | 'estadisticas' | 'reconocimientos';

interface Props {
  tab: NegocioTab;
  state: AppState;
  onUpdateBusiness: (patch: Partial<MyBusinessProfile>) => void;
  onAddMenuItem: (name: string, price: string) => void;
  onRemoveMenuItem: (idx: number) => void;
  onAddPost: (text: string) => void;
  onOpenExisting: (bizId?: string) => void;
  onCreateNew: (profile: Omit<MyBusinessProfile, 'posts' | 'promoInfo' | 'menu'>) => void;
  onLogoutBusiness: () => void;
  onSwitchToTurista: () => void;
}

const BIZ_CATEGORIES: BusinessCategory[] = [
  'Restaurante', 'Hotel / Hospedaje', 'Ferretería', 'Farmacia', 'Cafetería', 'Bodega / Barrio'
];

export const NegocioViews: React.FC<Props> = ({
  tab, state, onUpdateBusiness, onAddMenuItem, onRemoveMenuItem, onAddPost,
  onOpenExisting, onCreateNew, onLogoutBusiness, onSwitchToTurista
}) => {
  const [authStep, setAuthStep] = useState<'choice' | 'open' | 'create'>('choice');
  const [selectedExistingId, setSelectedExistingId] = useState(state.businesses[0]?.id || '');

  // Create profile form state
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState<BusinessCategory>('Restaurante');
  const [newAddress, setNewAddress] = useState('');
  const [newHours, setNewHours] = useState('Lun–Dom 09:00 – 21:00');
  const [newDesc, setNewDesc] = useState('');
  const [newCapacity, setNewCapacity] = useState(20);
  const [newParking, setNewParking] = useState(false);
  const [newWifi, setNewWifi] = useState(true);
  const [newCard, setNewCard] = useState(true);
  const [newAccess, setNewAccess] = useState(false);
  const [ruc, setRuc] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseFile, setLicenseFile] = useState('');
  const [itseFile, setItseFile] = useState('');
  const [inFormalization, setInFormalization] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [postText, setPostText] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const sampleBiz = state.businesses[0];
  const { score, league } = computeLeagueScore(sampleBiz);

  const notify = (msg: string) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(null), 2200);
  };

  // Gate screen: Abrir perfil vs Crear perfil
  if (!state.businessSignedIn) {
    return (
      <div className="scroll-area">
        <div className="card-3d-enter" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--sol) 0%, var(--roca) 100%)',
            borderRadius: 18, padding: 16
          }}>
            <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Acceso Comercial</div>
            <h2 style={{ fontSize: 21, marginTop: 2 }}>Perfil de Negocio</h2>
            <p style={{ fontSize: 13, marginTop: 4 }}>
              Administra tu vitrina, carta, horarios y revisa tu clasificación en Mollendo.
            </p>
          </div>

          {authStep === 'choice' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                className="card"
                onClick={() => setAuthStep('open')}
                style={{ textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, borderLeft: '6px solid var(--mar)' }}
              >
                <FolderOpen size={28} color="var(--profundo)" />
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15.5 }}>Abrir mi perfil</div>
                  <div style={{ fontSize: 12.5, color: 'var(--salvia)' }}>Ya tengo un negocio registrado en MOLLEANDO</div>
                </div>
              </button>

              <button
                className="card"
                onClick={() => setAuthStep('create')}
                style={{ textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, borderLeft: '6px solid var(--sol)' }}
              >
                <FilePlus2 size={28} color="var(--profundo)" />
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15.5 }}>Crear perfil de negocio</div>
                  <div style={{ fontSize: 12.5, color: 'var(--salvia)' }}>Registra tu establecimiento con documentos municipales</div>
                </div>
              </button>

              <button className="btn-outline" onClick={onSwitchToTurista}>
                <Sparkles size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Volver al Perfil Turista
              </button>
            </div>
          )}

          {authStep === 'open' && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button onClick={() => setAuthStep('choice')} style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 700, cursor: 'pointer', color: 'var(--salvia)' }}>
                <ArrowLeft size={14} /> Volver
              </button>
              <h3 style={{ fontSize: 16 }}>Selecciona tu negocio</h3>
              <select
                value={selectedExistingId}
                onChange={e => setSelectedExistingId(e.target.value)}
                style={{ width: '100%', padding: 10, borderRadius: 12, border: '1.5px solid var(--arena)', background: '#fff', fontSize: 13.5 }}
              >
                {state.businesses.map(b => (
                  <option key={b.id} value={b.id}>{b.name} — {b.category}</option>
                ))}
              </select>
              <button className="btn-primary" onClick={() => onOpenExisting(selectedExistingId)}>
                <FolderOpen size={16} /> Abrir perfil seleccionado
              </button>
            </div>
          )}

          {authStep === 'create' && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button onClick={() => setAuthStep('choice')} style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 700, cursor: 'pointer', color: 'var(--salvia)' }}>
                <ArrowLeft size={14} /> Volver
              </button>
              <h3 style={{ fontSize: 16 }}>Crear nuevo perfil de negocio</h3>

              {formError && (
                <div style={{ background: '#FFF0E6', border: '1.5px solid var(--sol)', padding: '8px 10px', borderRadius: 10, fontSize: 12, fontWeight: 700 }}>
                  {formError}
                </div>
              )}

              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Nombre comercial *
                <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Ej. Restaurante La Brisa" style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1.5px solid var(--arena)', marginTop: 3 }} />
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
                <label style={{ fontSize: 12, fontWeight: 700, minWidth: 0 }}>
                  Rubro
                  <select value={newCat} onChange={e => setNewCat(e.target.value as BusinessCategory)} style={{ width: '100%', padding: 8, borderRadius: 10, border: '1.5px solid var(--arena)', marginTop: 3, background: '#fff' }}>
                    {BIZ_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <label style={{ fontSize: 12, fontWeight: 700, minWidth: 0 }}>
                  Capacidad (pers.)
                  <input type="number" min={1} value={newCapacity} onChange={e => setNewCapacity(Number(e.target.value) || 1)} style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1.5px solid var(--arena)', marginTop: 3 }} />
                </label>
              </div>

              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Ubicación / Dirección en Mollendo *
                <input value={newAddress} onChange={e => setNewAddress(e.target.value)} placeholder="Ej. Calle Arequipa 310, Mollendo" style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1.5px solid var(--arena)', marginTop: 3 }} />
              </label>

              <label style={{ fontSize: 12, fontWeight: 700 }}>
                Horario de atención
                <input value={newHours} onChange={e => setNewHours(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1.5px solid var(--arena)', marginTop: 3 }} />
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 12, fontWeight: 600 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}><input type="checkbox" checked={newParking} onChange={e => setNewParking(e.target.checked)} /> 🚗 Cochera</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}><input type="checkbox" checked={newWifi} onChange={e => setNewWifi(e.target.checked)} /> 📶 Wi-Fi</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}><input type="checkbox" checked={newCard} onChange={e => setNewCard(e.target.checked)} /> 💳 Yape/Tarjeta</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}><input type="checkbox" checked={newAccess} onChange={e => setNewAccess(e.target.checked)} /> ♿ Accesible</label>
              </div>

              {/* Documentos de licencia municipal */}
              <div style={{ background: '#F4FAF8', border: '1.5px solid var(--mar)', borderRadius: 12, padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontWeight: 800, fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <FileCheck2 size={16} /> Documentos de Licencia Municipal (Islay)
                </div>

                <label style={{ fontSize: 11.5, fontWeight: 700 }}>
                  RUC del titular o empresa
                  <input value={ruc} onChange={e => setRuc(e.target.value)} placeholder="11 dígitos (ej. 20601234561)" style={{ width: '100%', padding: '7px 9px', borderRadius: 8, border: '1px solid var(--arena)', marginTop: 2, background: '#fff' }} />
                </label>

                <label style={{ fontSize: 11.5, fontWeight: 700 }}>
                  N.º Licencia de Funcionamiento Municipal
                  <input value={licenseNumber} onChange={e => setLicenseNumber(e.target.value)} placeholder="Ej. LIC-MPI-2026-0042" disabled={inFormalization} style={{ width: '100%', padding: '7px 9px', borderRadius: 8, border: '1px solid var(--arena)', marginTop: 2, background: '#fff' }} />
                </label>

                <label style={{ fontSize: 11.5, fontWeight: 700 }}>
                  Adjuntar Licencia de Funcionamiento (PDF / Foto)
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    disabled={inFormalization}
                    onChange={e => setLicenseFile(e.target.files?.[0]?.name || '')}
                    style={{ width: '100%', fontSize: 11, marginTop: 3 }}
                  />
                  {licenseFile && <span style={{ fontSize: 11, color: 'var(--profundo)' }}>✓ {licenseFile}</span>}
                </label>

                <label style={{ fontSize: 11.5, fontWeight: 700 }}>
                  Adjuntar Certificado ITSE / Defensa Civil (opcional)
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    onChange={e => setItseFile(e.target.files?.[0]?.name || '')}
                    style={{ width: '100%', fontSize: 11, marginTop: 3 }}
                  />
                  {itseFile && <span style={{ fontSize: 11, color: 'var(--profundo)' }}>✓ {itseFile}</span>}
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 700 }}>
                  <input type="checkbox" checked={inFormalization} onChange={e => setInFormalization(e.target.checked)} />
                  En proceso de formalización (sujeto a verificación en campo)
                </label>
              </div>

              <button
                className="btn-primary"
                onClick={() => {
                  if (!newName.trim() || !newAddress.trim()) {
                    setFormError('Completa el nombre comercial y la dirección.');
                    return;
                  }
                  if (!inFormalization && (!ruc.trim() || (!licenseNumber.trim() && !licenseFile))) {
                    setFormError('Ingresa el RUC y tu Licencia Municipal (o marca "En proceso de formalización").');
                    return;
                  }
                  setFormError(null);
                  onCreateNew({
                    name: newName.trim(),
                    category: newCat,
                    address: newAddress.trim(),
                    zone: 'Mollendo',
                    hours: newHours,
                    description: newDesc.trim() || `${newCat} en Mollendo.`,
                    hasParking: newParking,
                    capacity: newCapacity,
                    hasWifi: newWifi,
                    hasCardPayment: newCard,
                    hasAccessibility: newAccess,
                    docs: {
                      ruc: ruc.trim(),
                      licenseNumber: licenseNumber.trim(),
                      licenseFileName: licenseFile,
                      itseFileName: itseFile,
                      inFormalization,
                    },
                  });
                }}
              >
                <CheckCircle2 size={16} /> Crear perfil y publicar en MOLLEANDO
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="scroll-area">
      {savedMsg && (
        <div className="card-3d-enter" style={{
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
            borderRadius: 18, padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'
          }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Perfil Comercial Activo</div>
              <h2 style={{ fontSize: 19, marginTop: 2 }}>{state.myBusiness.name}</h2>
              <div style={{ fontSize: 12, fontWeight: 600, marginTop: 2 }}>
                {state.myBusiness.category} · {state.myBusiness.address}
              </div>
              <div style={{ fontSize: 11, marginTop: 4, fontWeight: 700 }}>
                {state.myBusiness.docs?.inFormalization
                  ? '🟡 En proceso de formalización'
                  : `📄 Licencia: ${state.myBusiness.docs?.licenseNumber || state.myBusiness.docs?.licenseFileName || 'Registrada'}`}
              </div>
            </div>
            <button
              onClick={onLogoutBusiness}
              title="Cambiar o cerrar perfil de negocio"
              style={{ background: 'rgba(255,255,255,0.85)', border: 'none', borderRadius: 10, padding: '6px 8px', cursor: 'pointer', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}
            >
              <LogOut size={13} /> Cambiar
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ fontSize: 15 }}>Datos del negocio e infraestructura</h3>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Nombre comercial
              <input
                value={state.myBusiness.name}
                onChange={e => onUpdateBusiness({ name: e.target.value })}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1.5px solid var(--arena)', marginTop: 3 }}
              />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 700, minWidth: 0 }}>
                Rubro / Categoría
                <select
                  value={state.myBusiness.category}
                  onChange={e => onUpdateBusiness({ category: e.target.value as BusinessCategory })}
                  style={{ width: '100%', padding: '8px', borderRadius: 10, border: '1.5px solid var(--arena)', marginTop: 3, background: '#fff' }}
                >
                  {BIZ_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label style={{ fontSize: 12, fontWeight: 700, minWidth: 0 }}>
                Capacidad (personas)
                <input
                  type="number"
                  min={1}
                  value={state.myBusiness.capacity}
                  onChange={e => onUpdateBusiness({ capacity: Number(e.target.value) || 0 })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1.5px solid var(--arena)', marginTop: 3 }}
                />
              </label>
            </div>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Ubicación / Dirección exacta en Mollendo
              <input
                value={state.myBusiness.address}
                onChange={e => onUpdateBusiness({ address: e.target.value })}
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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12.5, fontWeight: 600 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input type="checkbox" checked={state.myBusiness.hasParking} onChange={e => onUpdateBusiness({ hasParking: e.target.checked })} />
                🚗 Cuenta con cochera
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input type="checkbox" checked={state.myBusiness.hasWifi} onChange={e => onUpdateBusiness({ hasWifi: e.target.checked })} />
                📶 Tiene Wi-Fi
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input type="checkbox" checked={state.myBusiness.hasCardPayment} onChange={e => onUpdateBusiness({ hasCardPayment: e.target.checked })} />
                💳 Yape / Tarjeta
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input type="checkbox" checked={state.myBusiness.hasAccessibility} onChange={e => onUpdateBusiness({ hasAccessibility: e.target.checked })} />
                ♿ Accesible
              </label>
            </div>

            <button className="btn-primary" onClick={() => notify('Perfil guardado en caché local.')}>
              <CheckCircle2 size={16} /> Guardar ficha del negocio
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h3 style={{ fontSize: 15 }}>Carta / Catálogo de productos y precios</h3>
            {state.myBusiness.menu.map((m, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, borderBottom: '1px dashed var(--arena)', paddingBottom: 4 }}>
                <span>{m.name} — <strong>{m.price}</strong></span>
                <button onClick={() => onRemoveMenuItem(idx)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--salvia)' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 0.7fr) auto', gap: 6, marginTop: 4 }}>
              <input
                placeholder="Producto / plato"
                value={itemName}
                onChange={e => setItemName(e.target.value)}
                style={{ width: '100%', minWidth: 0, padding: '7px 9px', borderRadius: 10, border: '1.5px solid var(--arena)', fontSize: 12.5 }}
              />
              <input
                placeholder="S/ 25"
                value={itemPrice}
                onChange={e => setItemPrice(e.target.value)}
                style={{ width: '100%', minWidth: 0, padding: '7px 9px', borderRadius: 10, border: '1.5px solid var(--arena)', fontSize: 12.5 }}
              />
              <button
                className="btn-accent"
                style={{ padding: '7px 10px', flexShrink: 0 }}
                onClick={() => { onAddMenuItem(itemName, itemPrice); setItemName(''); setItemPrice(''); }}
              >
                <Plus size={15} />
              </button>
            </div>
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
        </div>
      )}
    </div>
  );
};
