import React, { useState } from 'react';
import { glpi } from '../api';

interface UserLoginViewProps {
  onLoginSuccess: () => void;
  onBackToConfig: () => void;
}

const UserLoginView: React.FC<UserLoginViewProps> = ({ onLoginSuccess, onBackToConfig }) => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successName, setSuccessName] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!login || !password) return;

    setIsLoading(true);
    setError('');

    try {
      // Force la fermeture de toute session technique existante pour éviter les mélanges
      try { await glpi.killSession(); } catch(e) {}
      
      await glpi.initSessionWithCredentials(login, password);
      
      // Récupération immédiate de l'identité pour preuve visuelle
      const session = await glpi.getFullSession();
      const fullName = `${session.session.glpifirstname || ''} ${session.session.glpirealname || ''}`.trim() || session.session.glpiname;
      
      setSuccessName(fullName);
      
      // Petit délai pour laisser l'utilisateur voir son nom
      setTimeout(() => {
        onLoginSuccess();
      }, 1200);
    } catch (err: any) {
      setError(err.message || 'Identifiants incorrects.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-view user-login-bg">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo-circle">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          </div>
          <h2>Connexion Utilisateur</h2>
          <p>Entrez vos identifiants GLPI personnels</p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="login-field">
            <label>Nom d'utilisateur</label>
            <input 
              type="text" 
              placeholder="ex: p.durand"
              value={login}
              onChange={e => setLogin(e.target.value)}
              disabled={isLoading}
              autoFocus
            />
          </div>

          <div className="login-field">
            <label>Mot de passe</label>
            <input 
              type="password" 
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {error && (
            <div className="login-error">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              {error}
            </div>
          )}

          {successName && (
            <div className="login-success-pulse">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              Connecté en tant que : <strong>{successName}</strong>
            </div>
          )}

          <button 
            type="submit" 
            className={`login-btn ${isLoading ? 'loading' : ''} ${successName ? 'success' : ''}`}
            disabled={!login || !password || isLoading || !!successName}
          >
            {successName ? 'Redirection...' : (isLoading ? 'Connexion...' : 'Se connecter')}
          </button>
        </form>

        <div className="login-footer">
          <button className="text-btn" onClick={onBackToConfig}>
            Paramètres du serveur
          </button>
        </div>
      </div>

      <style>{`
        .user-login-bg {
          background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%) !important;
        }
        .text-btn {
          background: none; border: none; font-size: 0.8rem; 
          color: var(--text-light); cursor: pointer; text-decoration: underline;
          transition: 0.2s;
          margin-top: 10px;
        }
        .text-btn:hover { color: var(--accent); }
        .login-success-pulse {
          padding: 14px 18px;
          background: #f0fdf4;
          color: #166534;
          border-radius: 12px;
          font-size: 0.85rem;
          display: flex;
          align-items: center;
          gap: 10px;
          border: 1px solid #bbf7d0;
          animation: pulseFadeIn 0.3s ease-out;
        }
        .login-success-pulse svg { width: 18px; border-radius: 50%; background: #22c55e; color: white; padding: 2px; }
        .login-btn.success { background: #22c55e !important; }

        @keyframes pulseFadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default UserLoginView;
