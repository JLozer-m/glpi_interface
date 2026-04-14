import { useState } from 'react';
import './App.css';

// Hooks
import { useGlpiData } from './hooks/useGlpiData';

// Components
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './components/Dashboard/Dashboard';
import SupportView from './components/SupportView';
import MaterielView from './components/MaterielView';
import RequestWizard from './components/RequestWizard';
import BookingView from './components/BookingView';
import SettingsView from './components/SettingsView';
import LoginView from './components/LoginView';
import UserLoginView from './components/UserLoginView';
import EntitySelector from './components/EntitySelector';

function App() {
  const [currentTab, setCurrentTab] = useState('accueil');
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  // Utilisation de notre Hook "Contrôleur"
  const { 
    user,
    tickets,
    computers,
    isLoading,
    serverStatus, 
    fetchData,
    logout,
    disconnectPark,
    resetConfiguration,
    isConnected,
    isSessionActive,
    isEntitySelected,
    currentUserId,
    currentUserLogin,
    userRole,
    stats
  } = useGlpiData();

  const handleSelectTemplate = (template: any) => {
    console.log("Modèle sélectionné :", template);
    alert(`Vous avez choisi : ${template.title}\nDescription : ${template.desc}\n\n(Ici, Java pourrait maintenant créer le ticket réel sur GLPI !)`);
    setIsWizardOpen(false);
  };

  if (!isConnected) {
    return <LoginView onLoginSuccess={() => fetchData()} />;
  }

  // Si on est en train de charger la session initiale, on reste bloqué sur le login pour éviter les flashs
  if (!isSessionActive) {
    return <UserLoginView onLoginSuccess={() => fetchData(true)} onBackToConfig={resetConfiguration} />;
  }

  // Une fois la session active, on vérifie si un parc est sélectionné
  // Une fois la session active, on passe directement au Dashboard. 
  // Le choix de l'entité est géré automatiquement.
  
  return (
    <div className="layout-container">
      {/* SIDEBAR MODULAIRE */}
      <Sidebar 
        user={user} 
        userRole={userRole}
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        onLogout={logout}
      />

      <main className="main-content">
        {/* HEADER MODULAIRE */}
        <TopBar onRefresh={fetchData} onNewRequest={() => setIsWizardOpen(true)} />

        <div className="page-inner">
          {/* ASSISTANT NOUVEAU TICKET (MODAL) */}
          {isWizardOpen && (
            <RequestWizard 
              onClose={() => setIsWizardOpen(false)} 
              onSelectTemplate={handleSelectTemplate} 
              onRefresh={fetchData}
            />
          )}

          {currentTab === 'accueil' && (
            <Dashboard 
              isLoading={isLoading}
              tickets={tickets}
              stats={stats}
              serverStatus={serverStatus}
              setCurrentTab={setCurrentTab}
            />
          )}

          {currentTab === 'support' && (
            <SupportView 
              tickets={tickets} 
              currentUserId={currentUserId} 
              currentUserLogin={currentUserLogin} 
            />
          )}
          {currentTab === 'materiel' && <MaterielView computers={computers} />}
          {currentTab === 'rdv' && <BookingView setCurrentTab={setCurrentTab} />}
          {currentTab === 'settings' && <SettingsView onResetConfiguration={resetConfiguration} />}
        </div>
      </main>
    </div>
  );
}

export default App;