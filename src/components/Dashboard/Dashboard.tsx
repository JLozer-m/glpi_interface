import React from 'react';
import StatsGrid from './StatsGrid';
import ServiceStatus from './ServiceStatus';
import RecentActivity from './RecentActivity';
import { type Ticket } from '../../api';

interface DashboardProps {
  isLoading: boolean;
  tickets: Ticket[];
  stats: any;
  serverStatus: boolean | null;
  setCurrentTab: (tab: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  isLoading, 
  tickets, 
  stats, 
  serverStatus,
  setCurrentTab 
}) => {
  return (
    <>
      <div className="page-header-flex">
        <h2 className="page-title">Tableau de bord</h2>
      </div>

      <div className="section-header-area">
        <span className="section-title-label">Statut des tickets</span>
      </div>
      
      <StatsGrid stats={stats} isLoading={isLoading} />
      
      <ServiceStatus serverStatus={serverStatus} />
      
      <RecentActivity tickets={tickets} setCurrentTab={setCurrentTab} />
    </>
  );
};

export default Dashboard;
