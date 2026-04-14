import React from 'react';
import { type Computer } from '../api';

interface MaterielViewProps {
  computers: Computer[];
}

const MaterielView: React.FC<MaterielViewProps> = ({ computers }) => {
  return (
    <div className="materiel-view">
      <h2 className="page-title">Mon matériel</h2>
      <div className="glass-panel">
        {computers.length === 0 ? (
          <div className="ticket-item-row" style={{justifyContent: 'center', opacity: 0.6}}>
            <div className="t-name">Aucun matériel inventorié</div>
          </div>
        ) : (
          computers.map(c => (
            <div key={c.id} className="ticket-item-row">
              <div className="t-content">
                <div className="t-name">{c.name}</div>
                <div className="t-small-meta">S/N: 4F2G9H1 • Site: Principal</div>
              </div>
              <div className="t-status-label" style={{color:'#10b981'}}>En service</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MaterielView;
