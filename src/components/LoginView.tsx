import React, { useState } from 'react';
import { glpi, GLPIConfig } from '../api';

interface LoginViewProps {
  onLoginSuccess: () => void;
}

const STORAGE_KEY = 'glpi_config';

const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  // On récupère les dernières infos si elles existent, sinon on met les valeurs de démo
  const getInitial = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
    return {
      url: 'http://192.168.122.64/glpi/apirest.php',
      appToken: 'eNPlV2MkQt2YH8umHui8yyVA0KTNdO2cabWnpmej',
      userToken: 'ROCS7Y2L0y9dhMuoesFN4KktpRtOlGMAcDn18KjZ'
    };
  };

  const initial = getInitial();
  const [url, setUrl] = useState(initial.url);
  const [appToken, setAppToken] = useState(initial.appToken);
  const [userToken, setUserToken] = useState(initial.userToken);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !appToken || !userToken) return;

    setIsLoading(true);
    setError('');

    try {
      glpi.setConfig({ url, appToken, userToken });
      await glpi.initSession();
      // Si la session init fonctionne, on sauvegarde
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ url, appToken, userToken }));
      onLoginSuccess();
    } catch (err: any) {
      setError(err.message || 'Impossible de se connecter à GLPI.');
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = url.trim() !== '' && appToken.trim() !== '' && userToken.trim() !== '';

  return (
    <div className="login-view">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo-circle">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>
          </div>
          <h2>Configuration de l'Agent</h2>
          <p>Paramétrez l'accès technique au serveur GLPI</p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="login-field">
            <label>URL du serveur GLPI</label>
            <input
              type="text"
              placeholder="https://glpi.compagnie.fr/apirest.php"
              value={url}
              onChange={e => setUrl(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="login-field">
            <label>App Token</label>
            <input
              type="text"
              placeholder="Vore App Token GLPI"
              value={appToken}
              onChange={e => setAppToken(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="login-field">
            <label>User Token</label>
            <input
              type="password"
              placeholder="Votre Token utilisateur"
              value={userToken}
              onChange={e => setUserToken(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {error && (
            <div className="login-error">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              {error}
            </div>
          )}

          <button
            type="submit"
            className={`login-btn ${isLoading ? 'loading' : ''}`}
            disabled={!isFormValid || isLoading}
          >
            {isLoading ? 'Authentification...' : 'Continuer'}
          </button>
        </form>

        <div className="login-footer">
          Besoin d'aide ? Contactez votre administrateur informatique.
        </div>
      </div>

    </div>
  );
};


export default LoginView;
