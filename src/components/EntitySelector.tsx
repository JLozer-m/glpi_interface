import React, { useState, useEffect } from 'react';
import { glpi, Entity } from '../api';

interface EntitySelectorProps {
  onEntitySelected: () => void;
  onLogout: () => void;
}

const ENTITY_KEY = 'glpi_entity';

const EntitySelector: React.FC<EntitySelectorProps> = ({ onEntitySelected, onLogout }) => {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);

  useEffect(() => {
    const fetchEntities = async () => {
      try {
        setIsLoading(true);
        // On s'assure que la session est initialisée
        await glpi.initSession();
        const ents = await glpi.getEntities();
        setEntities(ents);
      } catch (err: any) {
        setError(err.message || 'Impossible de récupérer les sites disponibles.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEntities();
  }, []);

  const handleSelect = (entity: Entity) => {
    setSelectedEntity(entity);
  };

  const handleConfirm = () => {
    if (selectedEntity) {
      localStorage.setItem(ENTITY_KEY, JSON.stringify(selectedEntity));
      onEntitySelected();
    }
  };

  return (
    <div className="entity-selector-overlay">
      <div className="entity-selector-card">
        <div className="selector-header">
          <div className="selector-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
          </div>
          <h2>Choisissez votre parc</h2>
          <p>Sélectionnez le site informatique que vous souhaitez gérer</p>
        </div>

        {isLoading ? (
          <div className="selector-loading">
            <div className="spinner"></div>
            <span>Récupération des sites...</span>
          </div>
        ) : error ? (
          <div className="selector-error">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            <p>{error}</p>
            <button onClick={() => window.location.reload()} className="retry-btn">Réessayer</button>
          </div>
        ) : (
          <div className="entities-grid">
            {entities.map(entity => (
              <button 
                key={entity.id} 
                className={`entity-box ${selectedEntity?.id === entity.id ? 'active' : ''}`}
                onClick={() => handleSelect(entity)}
              >
                <div className="entity-box-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
                </div>
                <div className="entity-box-content">
                  <span className="name">{entity.name}</span>
                  <span className="id">ID : {entity.id}</span>
                </div>
                {selectedEntity?.id === entity.id && (
                  <div className="check-mark">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}

        <div className="selector-footer">
          <button className="back-btn" onClick={onLogout}>Changer de compte</button>
          <button 
            className="confirm-btn" 
            disabled={!selectedEntity || isLoading}
            onClick={handleConfirm}
          >
            Accéder au tableau de bord
          </button>
        </div>
      </div>

      <style>{`
        .entity-selector-overlay {
          position: fixed; top: 0; left: 0; right: 0; bottom: 0;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          display: flex; align-items: center; justify-content: center;
          padding: 20px; z-index: 9999;
          animation: wizardFadeIn 0.6s ease-out;
        }

        .entity-selector-card {
          width: 100%; max-width: 580px;
          background: white; border-radius: 32px;
          padding: 48px; box-shadow: 0 40px 80px rgba(0,0,0,0.1);
          display: flex; flex-direction: column; gap: 32px;
        }

        .selector-header { text-align: center; }
        .selector-logo {
          width: 64px; height: 64px; background: #eff6ff;
          border-radius: 16px; margin: 0 auto 16px;
          display: flex; align-items: center; justify-content: center;
          color: var(--accent);
        }
        .selector-header h2 { font-size: 1.8rem; font-weight: 850; color: var(--text-primary); margin: 0 0 8px; }
        .selector-header p { font-size: 0.95rem; color: var(--text-secondary); margin: 0; }

        .entities-grid {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 16px; max-height: 350px; overflow-y: auto;
          padding-right: 8px;
        }

        .entity-box {
          display: flex; align-items: center; gap: 14px;
          padding: 20px; border-radius: 18px; border: 2px solid #f1f5f9;
          background: #f8fafc; cursor: pointer; transition: 0.2s;
          position: relative; text-align: left;
        }
        .entity-box:hover { border-color: var(--accent); background: white; }
        .entity-box.active { border-color: var(--accent); background: #eff6ff; }

        .entity-box-icon {
          width: 40px; height: 40px; background: white; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          color: var(--text-secondary); border: 1px solid #e2e8f0;
        }
        .entity-box.active .entity-box-icon { color: var(--accent); border-color: #bfdbfe; }
        
        .entity-box-content { display: flex; flex-direction: column; gap: 2px; }
        .entity-box-content .name { font-weight: 700; font-size: 0.95rem; color: var(--text-primary); }
        .entity-box-content .id { font-size: 0.75rem; color: var(--text-light); }

        .check-mark {
          position: absolute; top: 12px; right: 12px;
          width: 20px; height: 20px; background: var(--accent);
          border-radius: 50%; display: flex; align-items: center; justify-content: center;
          color: white;
        }
        .check-mark svg { width: 10px !important; }

        .selector-loading {
          text-align: center; padding: 60px 0;
          display: flex; flex-direction: column; align-items: center; gap: 16px;
          color: var(--text-secondary);
        }

        .selector-footer {
          display: flex; align-items: center; justify-content: space-between;
          padding-top: 24px; border-top: 1px solid #f1f5f9;
        }

        .back-btn {
          background: none; border: none; font-size: 0.9rem;
          font-weight: 700; color: var(--text-light); cursor: pointer;
          transition: 0.2s;
        }
        .back-btn:hover { color: var(--text-primary); }

        .confirm-btn {
          padding: 14px 28px; background: var(--accent);
          color: white; border: none; border-radius: 14px;
          font-size: 0.95rem; font-weight: 800; cursor: pointer;
          transition: 0.2s;
        }
        .confirm-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(59,130,246,0.2); }
        .confirm-btn:disabled { opacity: 0.4; cursor: not-allowed; }

        .spinner {
          width: 32px; height: 32px; border: 3px solid #f3f3f3;
          border-top: 3px solid var(--accent); border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default EntitySelector;
