import React from 'react';

interface ServiceStatusProps {
  serverStatus: boolean | null;
}

const ServiceStatus: React.FC<ServiceStatusProps> = ({ serverStatus }) => {
  return (
    <>
      <div className="section-header-area" style={{ marginTop: '28px' }}>
        <span className="section-title-label">Services & Réseaux</span>
      </div>
      
      <div className="service-status-unified" style={{ marginTop: '12px' }}>
        <span className="label">ETAT DE SERVICE :</span>
        <div className="status-point">
          <span className="point" style={{ background: '#10b981' }}></span> Internet
        </div>
        <div className="status-point">
          <span className="point" style={{ background: serverStatus === true ? '#10b981' : (serverStatus === false ? '#f59e0b' : '#94a3b8') }}></span> 
          Serveur GLPI
        </div>
        <div className="status-point">
          <span className="point" style={{ background: '#10b981' }}></span> VPN Support
        </div>
      </div>
    </>
  );
};

export default ServiceStatus;
