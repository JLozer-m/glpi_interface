import React, { useState, useEffect } from 'react';
import { glpi, GLPIConfig, Entity } from '../api';

interface SettingsViewProps {
  onResetConfiguration: () => void;
}

const STORAGE_KEY = 'glpi_config';
const ENTITY_KEY = 'glpi_entity';

const SettingsView: React.FC<SettingsViewProps> = ({ onResetConfiguration }) => {
  const [url, setUrl] = useState('');
  const [appToken, setAppToken] = useState('');
  const [userToken, setUserToken] = useState('');
  const [showUserToken, setShowUserToken] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [connectionError, setConnectionError] = useState('');
  const [entities, setEntities] = useState<Entity[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  // Load saved config on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const cfg: GLPIConfig = JSON.parse(saved);
      setUrl(cfg.url || '');
      setAppToken(cfg.appToken || '');
      setUserToken(cfg.userToken || '');
    }
    const savedEntity = localStorage.getItem(ENTITY_KEY);
    if (savedEntity) {
      setSelectedEntity(JSON.parse(savedEntity));
    }
  }, []);

  const handleTestConnection = async () => {
    if (!url || !appToken || !userToken) return;
    setConnectionStatus('loading');
    setConnectionError('');
    setEntities([]);

    try {
      glpi.setConfig({ url, appToken, userToken });
      await glpi.initSession();
      const ents = await glpi.getEntities();
      setEntities(ents);
      setConnectionStatus('success');
    } catch (e: any) {
      setConnectionStatus('error');
      setConnectionError(e.message || 'Impossible de se connecter à GLPI.');
    }
  };

  const handleSave = () => {
    const config: GLPIConfig = { url, appToken, userToken };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    if (selectedEntity) {
      localStorage.setItem(ENTITY_KEY, JSON.stringify(selectedEntity));
    }
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const isFormValid = url.trim() !== '' && appToken.trim() !== '' && userToken.trim() !== '';

  return (
    <div className="settings-view" style={{ animation: 'wizardFadeIn 0.4s ease-out', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 className="page-title" style={{ margin: 0 }}>Paramètres</h2>
        {isSaved && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontWeight: 700, fontSize: '0.9rem', animation: 'wizardFadeIn 0.3s ease-out' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '16px', height: '16px' }}><polyline points="20 6 9 17 4 12"></polyline></svg>
            Paramètres enregistrés
          </div>
        )}
      </div>

      <div className="settings-grid">
        {/* LEFT: CONNECTION */}
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg>
            </div>
            <div>
              <h3>Connexion GLPI</h3>
              <p>Configurez l'accès à votre instance GLPI</p>
            </div>
          </div>

          <div className="settings-form">
            <div className="settings-field">
              <label>URL de l'API</label>
              <input
                type="text"
                placeholder="https://monglpi.example.fr/apirest.php"
                value={url}
                onChange={e => { setUrl(e.target.value); setConnectionStatus('idle'); }}
              />
            </div>

            <div className="settings-field">
              <label>App Token</label>
              <input
                type="text"
                placeholder="Votre App Token GLPI"
                value={appToken}
                onChange={e => { setAppToken(e.target.value); setConnectionStatus('idle'); }}
              />
            </div>

            <div className="settings-field">
              <label>User Token</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showUserToken ? 'text' : 'password'}
                  placeholder="Votre User Token GLPI"
                  value={userToken}
                  onChange={e => { setUserToken(e.target.value); setConnectionStatus('idle'); }}
                  style={{ paddingRight: '48px' }}
                />
                <button
                  className="token-eye-btn"
                  onClick={() => setShowUserToken(v => !v)}
                  title={showUserToken ? 'Masquer' : 'Afficher'}
                >
                  {showUserToken
                    ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                    : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  }
                </button>
              </div>
            </div>

            <button
              className={`p-btn-accent test-btn ${connectionStatus === 'loading' ? 'loading' : ''}`}
              onClick={handleTestConnection}
              disabled={!isFormValid || connectionStatus === 'loading'}
            >
              {connectionStatus === 'loading' ? 'Connexion en cours...' : 'Tester la connexion'}
            </button>

            {connectionStatus === 'success' && (
              <div className="connection-badge success">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                Connexion réussie — {entities.length} entité(s) trouvée(s)
              </div>
            )}
            {connectionStatus === 'error' && (
              <div className="connection-badge error">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                {connectionError}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: SITE SELECTION */}
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            </div>
            <div>
              <h3>Sélection du site</h3>
              <p>Choisissez l'emplacement de votre équipement</p>
            </div>
          </div>

          {entities.length === 0 ? (
            <div className="entities-placeholder">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              <p>Testez la connexion pour voir<br/>les sites disponibles</p>
            </div>
          ) : (
            <div className="entities-list">
              {entities.map(entity => (
                <button
                  key={entity.id}
                  className={`entity-item ${selectedEntity?.id === entity.id ? 'active' : ''}`}
                  onClick={() => setSelectedEntity(entity)}
                >
                  <div className="entity-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
                  </div>
                  <div className="entity-info">
                    <span className="entity-name">{entity.completename || entity.name}</span>
                    <span className="entity-id">ID : {entity.id}</span>
                  </div>
                  {selectedEntity?.id === entity.id && (
                    <div className="entity-check">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid #f1f5f9' }}>
            <button
              className="p-btn-accent"
              onClick={handleSave}
              disabled={!isFormValid}
              style={{ width: '100%', padding: '16px', borderRadius: '14px', fontWeight: 800 }}
            >
              Enregistrer les paramètres
            </button>
          </div>
        </div>
      </div>

      {/* ZONE ACTIONS DISCRÈTE */}
      <div className="settings-danger-zone">
        <div className="danger-header">
          <h4>Réinitialiser l'Agent</h4>
          <p>Utilisez cette option pour effacer l'URL et les Tokens et revenir à l'écran de configuration technique.</p>
        </div>
        <button className="btn-secondary-outline" onClick={onResetConfiguration}>
          Quitter le site actuel
        </button>
      </div>

      <style>{`
        .settings-view { overflow: hidden; }

        .settings-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          flex: 1;
          min-height: 0;
        }

        .settings-card {
          background: white;
          border-radius: 28px;
          border: 1px solid var(--border);
          padding: 28px;
          box-shadow: var(--shadow-premium);
          display: flex;
          flex-direction: column;
          gap: 20px;
          overflow: hidden;
        }

        .settings-card-header {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          padding-bottom: 20px;
          border-bottom: 1px solid #f1f5f9;
        }

        .settings-card-icon {
          width: 44px;
          height: 44px;
          background: #eff6ff;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: var(--accent);
        }
        .settings-card-icon svg { width: 20px !important; height: 20px !important; }

        .settings-card-header h3 { font-size: 1rem; font-weight: 800; color: var(--text-primary); margin: 0 0 4px; }
        .settings-card-header p { font-size: 0.82rem; color: var(--text-secondary); margin: 0; }

        .settings-form { display: flex; flex-direction: column; gap: 16px; }

        .settings-field { display: flex; flex-direction: column; gap: 6px; }
        .settings-field label { font-size: 0.72rem; font-weight: 900; color: var(--text-light); text-transform: uppercase; letter-spacing: 1px; }
        .settings-field input {
          width: 100%;
          padding: 12px 16px;
          border-radius: 12px;
          border: 1px solid var(--border);
          background: #f8fafc;
          font-family: inherit;
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--text-primary);
          outline: none;
          transition: 0.2s;
        }
        .settings-field input:focus { border-color: var(--accent); background: white; box-shadow: 0 0 0 3px rgba(59,130,246,0.08); }

        .token-eye-btn {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: var(--text-light);
          padding: 4px;
          display: flex;
          transition: 0.2s;
        }
        .token-eye-btn:hover { color: var(--accent); }
        .token-eye-btn svg { width: 16px !important; height: 16px !important; }

        .test-btn { width: 100%; padding: 14px; border-radius: 12px; font-weight: 800; }
        .test-btn:disabled { opacity: 0.4; filter: grayscale(1); cursor: not-allowed; }

        .connection-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border-radius: 10px;
          font-size: 0.85rem;
          font-weight: 700;
        }
        .connection-badge svg { width: 14px !important; height: 14px !important; flex-shrink: 0; }
        .connection-badge.success { background: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0; }
        .connection-badge.error { background: #fef2f2; color: #dc2626; border: 1px solid #fecaca; }

        .entities-placeholder {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          color: var(--text-light);
          text-align: center;
        }
        .entities-placeholder svg { width: 48px !important; height: 48px !important; opacity: 0.3; }
        .entities-placeholder p { font-size: 0.9rem; line-height: 1.6; margin: 0; }

        .entities-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
          overflow-y: auto;
          padding-right: 4px;
        }

        .entity-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: 14px;
          border: 1px solid var(--border);
          background: #f8fafc;
          cursor: pointer;
          transition: 0.2s;
          text-align: left;
        }
        .entity-item:hover { border-color: var(--accent); background: white; }
        .entity-item.active { border-color: var(--accent); background: #eff6ff; }

        .entity-icon { 
          width: 36px; height: 36px; background: white; border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          color: var(--text-secondary); flex-shrink: 0;
          border: 1px solid var(--border);
        }
        .entity-item.active .entity-icon { color: var(--accent); border-color: #bfdbfe; background: white; }
        .entity-icon svg { width: 16px !important; height: 16px !important; }

        .entity-info { display: flex; flex-direction: column; gap: 2px; flex: 1; }
        .entity-name { font-weight: 700; font-size: 0.9rem; color: var(--text-primary); }
        .entity-id { font-size: 0.75rem; color: var(--text-light); }

        .entity-check { 
          width: 20px; height: 20px; background: var(--accent); border-radius: 50%;
          display: flex; align-items: center; justify-content: center; color: white;
          flex-shrink: 0;
        }
        .entity-check svg { width: 10px !important; height: 10px !important; }

        .settings-danger-zone {
          margin-top: 24px;
          background: #f8fafc;
          border-radius: 20px;
          border: 1px dashed #cbd5e1;
          padding: 20px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }
        .danger-header h4 { margin: 0 0 4px; font-size: 0.9rem; font-weight: 800; color: var(--text-primary); }
        .danger-header p { margin: 0; font-size: 0.78rem; color: var(--text-secondary); }

        .btn-secondary-outline {
          background: white;
          border: 1px solid #e2e8f0;
          color: var(--text-secondary);
          padding: 10px 20px;
          border-radius: 10px;
          font-size: 0.82rem;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
          white-space: nowrap;
        }
        .btn-secondary-outline:hover {
          border-color: #ef4444;
          color: #ef4444;
          background: #fef2f2;
        }
      `}</style>
    </div>
  );
};

export default SettingsView;
