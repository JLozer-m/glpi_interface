import React from 'react';

interface StatsGridProps {
  stats: {
    open: number;
    waiting: number;
    resolved: number;
    pre: number;
  };
  isLoading: boolean;
}

const StatsGrid: React.FC<StatsGridProps> = ({ stats, isLoading }) => {
  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-icon blue">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
        </div>
        <div className="stat-info">
          <div className="stat-value">{isLoading ? '...' : stats.open}</div>
          <div className="stat-label">Demandes ouvertes</div>
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-icon orange">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        </div>
        <div className="stat-info">
          <div className="stat-value">{isLoading ? '...' : stats.waiting}</div>
          <div className="stat-label">En attente</div>
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-icon green">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
        </div>
        <div className="stat-info">
          <div className="stat-value">{isLoading ? '...' : stats.resolved}</div>
          <div className="stat-label">Résolues</div>
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-icon purple">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
        </div>
        <div className="stat-info">
          <div className="stat-value">{stats.pre}</div>
          <div className="stat-label">Prédemandes</div>
        </div>
      </div>
    </div>
  );
};

export default StatsGrid;
