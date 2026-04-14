import React from 'react';

interface SidebarProps {
  user: string;
  userRole: string;
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, userRole, currentTab, setCurrentTab, onLogout }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-header-area">
          <img src="/logo.png" alt="GLPI Assistance" className="logo-img" title="Tableau de bord" />
        </div>
        
        <div className="sidebar-divider"></div>
        
        <div className="sidebar-label">ESPACE PERSONNEL</div>
        <nav className="sidebar-nav">
          <button 
            className={currentTab === 'accueil' ? 'active' : ''} 
            onClick={() => setCurrentTab('accueil')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>
            Accueil
          </button>
          <button 
            className={currentTab === 'support' ? 'active' : ''} 
            onClick={() => setCurrentTab('support')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            Mes demandes
          </button>
          <button 
            className={currentTab === 'materiel' ? 'active' : ''} 
            onClick={() => setCurrentTab('materiel')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line></svg>
            Mon matériel
          </button>
          <button 
            className={currentTab === 'rdv' ? 'active' : ''} 
            onClick={() => setCurrentTab('rdv')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            Prendre RDV
          </button>
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{user.charAt(0)}</div>
          <div className="user-info">
            <div className="user-name">{user}</div>
            <div className="user-role">{userRole}</div>
          </div>
        </div>
        <div className="sidebar-bottom-actions">
          <button 
            className={`btn-logout ${currentTab === 'settings' ? 'active' : ''}`}
            onClick={() => setCurrentTab('settings')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
            Paramètres
          </button>
          <button className="btn-logout" onClick={onLogout}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline></svg>
            Déconnexion
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
