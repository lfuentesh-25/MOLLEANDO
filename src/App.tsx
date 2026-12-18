import React, { useState } from 'react';
import {
  Home, Compass, Store, Award, User, Wifi, WifiOff, Megaphone, BarChart3, ShieldCheck
} from 'lucide-react';
import { useAppStore } from './store/useAppStore';
import { TuristaViews, TuristaTab } from './views/TuristaViews';
import { NegocioViews, NegocioTab } from './views/NegocioViews';

export function App() {
  const {
    state, setProfile, toggleOffline, visitPlaceQR, rateBusinessQR,
    toggleFavorite, syncPending, updateMyBusiness, addMenuItem, removeMenuItem,
    addBusinessPost, openExistingBusiness, createNewBusiness, logoutBusiness, resetDemo
  } = useAppStore();

  const [tTab, setTTab] = useState<TuristaTab>('inicio');
  const [nTab, setNTab] = useState<NegocioTab>('inicio');

  return (
    <div className="app-stage">
      <div className="phone-frame">
        {/* Top Bar */}
        <header style={{
          background: 'var(--profundo)', color: 'var(--crema)', padding: '12px 16px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0
        }}>
          <div>
            <div className="font-display" style={{ fontWeight: 800, fontSize: 19, letterSpacing: 0.4 }}>
              MOLLEANDO
            </div>
            <div style={{ fontSize: 11, color: 'var(--mar-claro)', fontWeight: 600 }}>
              {state.profile === 'turista' ? 'Perfil Turista' : 'Perfil Negocio'} · Mollendo
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              onClick={toggleOffline}
              title="Simular modo Offline / Online"
              style={{
                border: 'none', borderRadius: 14, padding: '5px 10px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 800,
                background: state.isOffline ? 'var(--sol)' : 'var(--mar-claro)',
                color: 'var(--profundo)'
              }}
            >
              {state.isOffline ? <WifiOff size={14} /> : <Wifi size={14} />}
              {state.isOffline ? 'Offline' : 'Online'}
            </button>

            <button
              onClick={() => setProfile(state.profile === 'turista' ? 'negocio' : 'turista')}
              style={{
                border: '1.5px solid var(--mar-claro)', borderRadius: 14, padding: '4px 9px',
                background: 'transparent', color: 'var(--crema)', fontSize: 11, fontWeight: 700, cursor: 'pointer'
              }}
            >
              {state.profile === 'turista' ? 'Soy Negocio' : 'Soy Turista'}
            </button>
          </div>
        </header>

        {/* Main Content */}
        {state.profile === 'turista' ? (
          <TuristaViews
            tab={tTab}
            setTab={setTTab}
            state={state}
            onVisitPlace={visitPlaceQR}
            onRateBusiness={rateBusinessQR}
            onToggleFavorite={toggleFavorite}
            onSync={syncPending}
            onResetDemo={resetDemo}
            onSwitchToNegocio={() => setProfile('negocio')}
          />
        ) : (
          <NegocioViews
            tab={nTab}
            state={state}
            onUpdateBusiness={updateMyBusiness}
            onAddMenuItem={addMenuItem}
            onRemoveMenuItem={removeMenuItem}
            onAddPost={addBusinessPost}
            onOpenExisting={openExistingBusiness}
            onCreateNew={createNewBusiness}
            onLogoutBusiness={logoutBusiness}
            onSwitchToTurista={() => setProfile('turista')}
          />
        )}

        {/* Bottom Navigation */}
        <nav style={{
          background: '#FFFFFF', borderTop: '1.5px solid var(--arena)',
          display: 'grid',
          gridTemplateColumns: state.profile === 'turista' ? 'repeat(5, 1fr)' : 'repeat(4, 1fr)',
          padding: '6px 4px 10px', flexShrink: 0
        }}>
          {state.profile === 'turista' ? (
            <>
              <NavBtn icon={<Home size={19} />} label="Inicio" active={tTab === 'inicio'} onClick={() => setTTab('inicio')} />
              <NavBtn icon={<Compass size={19} />} label="Explorar" active={tTab === 'explorar'} onClick={() => setTTab('explorar')} />
              <NavBtn icon={<Store size={19} />} label="Negocios" active={tTab === 'negocios'} onClick={() => setTTab('negocios')} />
              <NavBtn icon={<Award size={19} />} label="Colección" active={tTab === 'coleccion'} onClick={() => setTTab('coleccion')} />
              <NavBtn icon={<User size={19} />} label="Perfil" active={tTab === 'perfil'} onClick={() => setTTab('perfil')} />
            </>
          ) : (
            <>
              <NavBtn icon={<Store size={19} />} label="Mi negocio" active={nTab === 'inicio'} onClick={() => setNTab('inicio')} />
              <NavBtn icon={<Megaphone size={19} />} label="Novedades" active={nTab === 'publicaciones'} onClick={() => setNTab('publicaciones')} />
              <NavBtn icon={<BarChart3 size={19} />} label="Ligas" active={nTab === 'estadisticas'} onClick={() => setNTab('estadisticas')} />
              <NavBtn icon={<ShieldCheck size={19} />} label="QR / Logros" active={nTab === 'reconocimientos'} onClick={() => setNTab('reconocimientos')} />
            </>
          )}
        </nav>
      </div>
    </div>
  );
}

const NavBtn: React.FC<{ icon: React.ReactNode; label: string; active: boolean; onClick: () => void }> = ({
  icon, label, active, onClick
}) => (
  <button
    onClick={onClick}
    style={{
      background: 'none', border: 'none', cursor: 'pointer',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
      color: active ? 'var(--profundo)' : 'var(--salvia)',
      fontWeight: active ? 800 : 600, fontSize: 10.5
    }}
  >
    <div style={{
      padding: '4px 10px', borderRadius: 12,
      background: active ? 'var(--mar-claro)' : 'transparent'
    }}>
      {icon}
    </div>
    <span>{label}</span>
  </button>
);

export default App;
