import React from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';

interface TopBarProps {
  onRefresh: () => void;
  onNewRequest: () => void;
}

const TopBar: React.FC<TopBarProps> = ({ onRefresh, onNewRequest }) => {
  const appWindow = getCurrentWindow();

  return (
    <header className="top-bar" data-tauri-drag-region="true">
      <div className="search-wrapper">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        <input type="text" placeholder="Rechercher..." />
      </div>
      <div className="header-actions">
        <button className="btn-new" onClick={onNewRequest}>+ Nouveau Ticket</button>
        <button className="btn-reload" onClick={onRefresh} title="Actualiser les données" style={{ marginLeft: '12px' }}>
          ↻
        </button>
        <div className="win-controls">
          <button className="win-btn" onClick={() => appWindow.minimize()}>—</button>
          <button className="win-btn" onClick={() => appWindow.close()}>✕</button>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
