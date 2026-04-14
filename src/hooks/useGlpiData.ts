import { useState, useEffect, useCallback, useRef } from 'react';
import { glpi, type Ticket, type Computer, type GLPIConfig } from '../api';
import { invoke } from '@tauri-apps/api/core';

const STORAGE_KEY = 'glpi_config';

export const useGlpiData = () => {
  const [user, setUser] = useState('Utilisateur');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [computers, setComputers] = useState<Computer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState<boolean | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isEntitySelected, setIsEntitySelected] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [currentUserLogin, setCurrentUserLogin] = useState<string | null>(null);
  const [userRole, setUserRole] = useState('Utilisateur');
  
  // Verrou pour ignorer les résultats de fetch obsolètes (Race Condition)
  const lastFetchId = useRef(0);

  const logout = useCallback(async () => {
    try {
      await glpi.killSession();
    } catch (e) {
      console.error("Erreur lors de la déconnexion session:", e);
    }
    setIsSessionActive(false);
    setIsEntitySelected(false);
    setTickets([]);
    setComputers([]);
    // Note: On NE supprime PAS STORAGE_KEY ici pour pouvoir se reconnecter vite
  }, []);

  const resetConfiguration = useCallback(async () => {
    try {
      await glpi.killSession();
    } catch (e) {}
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('glpi_entity');
    setIsConnected(false);
    setIsSessionActive(false);
    setIsEntitySelected(false);
    setUser('Utilisateur');
    setUserRole('Utilisateur');
    setTickets([]);
    setComputers([]);
  }, []);

  const disconnectPark = useCallback(() => {
    localStorage.removeItem('glpi_entity');
    setIsEntitySelected(false);
    setTickets([]);
    setComputers([]);
  }, []);

  const fetchData = useCallback(async (skipInit = false) => {
    const fetchId = ++lastFetchId.current;
    
    const savedConfig = localStorage.getItem(STORAGE_KEY);
    if (!savedConfig) {
      setIsConnected(false);
      return;
    }

    const config: GLPIConfig = JSON.parse(savedConfig);
    setIsLoading(true);
    try {
      glpi.setConfig(config);
      
      // On n'initialise la session que si on n'en a pas déjà une active (via Login/Pass)
      if (!skipInit) {
        glpi.clearSessionToken(); // Isolation totale avant le test technique
        await glpi.initSession();
        if (fetchId !== lastFetchId.current) return;
        setIsConnected(true);
        setIsSessionActive(false); // Pas de session utilisateur auto
      } else {
        if (fetchId !== lastFetchId.current) return;
        setIsConnected(true);
        // On n'active la session qu'APRES avoir récupéré l'identité plus bas
      }
      setServerStatus(true);
      
      // On ne charge les données utilisateur QUE si une session personnelle est active
      if (skipInit || isSessionActive) {
        try {
          const sessionData = await glpi.getFullSession();
          if (fetchId !== lastFetchId.current) return;
          
          setCurrentUserId(sessionData.session.glpiID);
          setCurrentUserLogin(sessionData.session.glpiname);
          const fullName = `${sessionData.session.glpifirstname || ''} ${sessionData.session.glpirealname || ''}`.trim() || sessionData.session.glpiname;
          setUser(fullName);
          if (sessionData.session.glpiactiveprofile?.name) {
            setUserRole(sessionData.session.glpiactiveprofile.name);
          }

          // UNE FOIS L'IDENTITÉ OK, ON ACTIVE LA SESSION ET L'ENTITÉ
          setIsSessionActive(true);
          setIsEntitySelected(true);
        } catch (e) {
          console.error("Erreur récupération session:", e);
          // Si on est déjà en session active (rafraîchissement), on ne déconnecte pas sur une erreur ponctuelle
          if (!isSessionActive && skipInit) {
             setIsSessionActive(false);
          }
        }
        
        const [t, c] = await Promise.all([glpi.getTickets(), glpi.getComputers()]);
        if (fetchId !== lastFetchId.current) return;
        
        setIsEntitySelected(true);
  
        // Enrichissement des tickets via Java
        const enrichedTickets = await Promise.all(t.map(async (ticket) => {
          try {
            const resultString = await invoke<string>('call_java_bridge', {
              command: 'analyze_ticket',
              args: [
                ticket.id.toString(),
                ticket.name,
                ticket.date_mod,
                ticket.status.toString()
              ]
            });
            
            const analysis = JSON.parse(resultString);
            if (analysis.status === 'success' && fetchId === lastFetchId.current) {
              return {
                ...ticket,
                priority: analysis.priority,
                overdue: analysis.overdue,
                status_desc: analysis.status_desc,
                estimated_hours: analysis.estimated_hours,
                category: analysis.category,
                security_threat: analysis.security_threat
              };
            }
          } catch (e) {
            console.error(`Error analyzing ticket ${ticket.id}:`, e);
          }
          return ticket;
        }));
  
        if (fetchId !== lastFetchId.current) return;
        setTickets(enrichedTickets);
        setComputers(c);
      } else {
        // Si pas de session utilisateur, on s'assure que les données sont vides
        if (fetchId === lastFetchId.current) {
          setUser('Utilisateur');
          setUserRole('Utilisateur');
          setTickets([]);
          setComputers([]);
        }
      }

      // Diagnostic réseau réel via Java
      try {
        const healthResult = await invoke<string>('call_java_bridge', {
          command: 'get_server_health',
          args: [config.url.split('/')[2]]
        });
        const health = JSON.parse(healthResult);
        setServerStatus(health.online);
      } catch (e) {
        console.error("Erreur diagnostic réseau:", e);
      }
    } catch (err) {
      setServerStatus(false);
      // On ne perd la connexion au serveur que si c'est l'init technique qui échoue.
      // Si c'est un login utilisateur (skipInit), on reste "connecté" techniquement.
      if (!skipInit) {
        setIsConnected(false);
      }
      console.error('GLPI Connection Error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Helpers pour les statistiques
  const stats = {
    open: tickets.filter(t => [1, 2, 3].includes(Number(t.status))).length,
    waiting: tickets.filter(t => Number(t.status) === 4).length,
    resolved: tickets.filter(t => [5, 6].includes(Number(t.status))).length,
    pre: 0
  };

  return {
    user,
    tickets,
    computers,
    isLoading,
    serverStatus,
    isConnected,
    isSessionActive,
    isEntitySelected,
    currentUserId,
    currentUserLogin,
    userRole,
    fetchData,
    logout,
    disconnectPark,
    resetConfiguration,
    stats
  };
};
