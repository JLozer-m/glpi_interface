import React from 'react';
import { type Ticket } from '../../api';

interface RecentActivityProps {
  tickets: Ticket[];
  setCurrentTab: (tab: string) => void;
}

const RecentActivity: React.FC<RecentActivityProps> = ({ tickets, setCurrentTab }) => {
  return (
    <div className="dashboard-row">
      {/* TICKETS RÉCENTS (60%) */}
      <div className="glass-panel">
        <div className="p-head">
          <span className="p-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            Demandes récentes
          </span>
          <button className="p-btn-link" onClick={() => setCurrentTab('support')}>Voir tout</button>
        </div>
        <div className="ticket-list-area">
          {tickets.length === 0 ? (
            <div className="ticket-item-row" style={{ justifyContent: 'center', opacity: 0.6 }}>
              <div className="t-name">Aucune demande récente</div>
            </div>
          ) : (
            tickets.slice(0, 3).map(t => (
              <div className={`ticket-item-row ${t.security_threat ? 'has-threat' : ''}`} key={t.id}>
                <div className="t-content">
                  <div className="t-flex-row">
                    <div className="t-name">{t.name}</div>
                    {t.category && (
                      <span className={`t-category-badge ${t.category.toLowerCase()}`}>
                        {t.category}
                      </span>
                    )}
                  </div>
                  <div className="t-small-meta">{new Date(t.date_mod).toLocaleDateString()} • #{t.id} {t.security_threat && '⚠️'}</div>
                </div>
                <div className="t-status-label">
                  {t.status_desc || (Number(t.status) === 1 ? 'Nouveau' : Number(t.status) === 4 ? 'En attente' : 'Suivi')}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* RENDEZ-VOUS & INTERVENTIONS (40%) */}
      <div className="glass-panel">
        <div className="p-head">
          <span className="p-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            Rendez-vous & Interventions
          </span>
        </div>
        
        <div className="appointment-list-area">
          <div className="appointment-item" style={{ justifyContent: 'center', opacity: 0.6 }}>
            <span className="apt-title">Aucun rendez-vous prévu</span>
          </div>
        </div>

        <div className="p-footer-action">
          <button className="p-btn-accent" onClick={() => setCurrentTab('rdv')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>
            Prendre rendez-vous
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecentActivity;
