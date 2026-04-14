import React, { useState } from 'react';

interface BookingViewProps {
  setCurrentTab: (tab: string) => void;
}

const BookingView: React.FC<BookingViewProps> = ({ setCurrentTab }) => {
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [motivation, setMotivation] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState(false);

  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const slots = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];
  const motivations = ['Dépannage matériel', 'Problème Logiciel', 'Installation poste', 'Conseil technique', 'Autre'];

  const handleBook = () => {
    if (selectedDate && selectedSlot && motivation) {
      setIsSuccess(true);
    }
  };

  if (isSuccess) {
    return (
      <div className="booking-view-success" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', animation: 'wizardFadeIn 0.4s ease-out' }}>
        <div className="glass-panel" style={{ textAlign: 'center', padding: '50px', borderRadius: '40px', maxWidth: '480px', boxShadow: '0 30px 60px rgba(0,0,0,0.12)' }}>
          <div className="success-icon-anim" style={{ width: '90px', height: '90px', margin: '0 auto 24px' }}>
            <div className="check-bg" style={{ width: '100%', height: '100%', background: '#10b981', borderRadius: '50%' }} />
            <div className="check-icon" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ width: '36px', height: '36px' }}><polyline points="20 6 9 17 4 12"></polyline></svg>
            </div>
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1e293b', marginBottom: '12px' }}>RDV Confirmé !</h2>
          <p style={{ color: '#64748b', fontSize: '1.05rem', lineHeight: '1.6', marginBottom: '32px' }}>
            Votre créneau du <strong>{selectedDate} Avril</strong> à <strong>{selectedSlot}</strong> a été réservé avec succès.
          </p>
          <button className="p-btn-accent" style={{ padding: '16px 40px', borderRadius: '16px' }} onClick={() => {
            setIsSuccess(false);
            setSelectedDate(null);
            setSelectedSlot(null);
            setMotivation('');
          }}>
            Prendre un autre RDV
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-view-refined" style={{ animation: 'wizardFadeIn 0.5s ease-out', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header-flex" style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
        <h2 className="page-title" style={{ margin: 0 }}>Planifier une intervention</h2>
        <button 
          className="btn-back-small" 
          onClick={() => setCurrentTab('accueil')}
          style={{
            background: '#f1f5f9',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '10px',
            fontWeight: 800,
            fontSize: '0.8rem',
            color: '#64748b',
            cursor: 'pointer',
            transition: '0.2s',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}
        >
          ← Retour
        </button>
      </div>

      <div className="booking-main-grid">
        {/* LEFT: CALENDAR CARD */}
        <div className="glass-panel calendar-panel">
          <div className="panel-header">
            <h3>Choisir une date</h3>
            <span className="month-label">Avril 2026</span>
          </div>
          <div className="compact-cal-grid">
            {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => (
              <div key={d} className="cal-weekday">{d}</div>
            ))}
            <div className="cal-day-empty" />
            <div className="cal-day-empty" />
            {days.map(day => (
              <button 
                key={day} 
                className={`cal-day-btn ${selectedDate === day ? 'active' : ''} ${day < 14 ? 'past' : ''}`}
                onClick={() => day >= 14 && setSelectedDate(day)}
                disabled={day < 14}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT: DETAILS CARD (SLOTS + MOTIVATION) */}
        <div className="glass-panel details-panel">
          <div className="details-section">
            <label className="section-label">Créneaux disponibles</label>
            <div className="time-slots-grid">
              {slots.map(slot => (
                <button 
                  key={slot} 
                  className={`time-slot-btn ${selectedSlot === slot ? 'active' : ''}`}
                  onClick={() => setSelectedSlot(slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="details-section" style={{ marginTop: '24px' }}>
            <label className="section-label">Objet de l'intervention</label>
            <div className="motivation-chips">
              {motivations.map(m => (
                <button 
                  key={m} 
                  className={`moti-btn ${motivation === m ? 'active' : ''}`}
                  onClick={() => setMotivation(m)}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="final-action-area">
            <button 
              className="p-btn-accent booking-submit-btn" 
              disabled={!selectedDate || !selectedSlot || !motivation}
              onClick={handleBook}
            >
              Confirmer la réservation
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .booking-main-grid {
          display: grid;
          grid-template-columns: 1fr 1.1fr;
          gap: 20px;
          flex: 1;
          min-height: 0;
          padding-bottom: 10px;
        }

        .glass-panel {
          background: white;
          border-radius: 28px;
          border: 1px solid var(--border);
          padding: 24px;
          box-shadow: var(--shadow-premium);
          display: flex;
          flex-direction: column;
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .panel-header h3 { font-size: 1rem; font-weight: 800; color: var(--text-primary); }
        .month-label { font-size: 0.8rem; font-weight: 800; color: var(--accent); background: #eff6ff; padding: 4px 12px; border-radius: 8px; }

        .compact-cal-grid {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
          gap: 6px;
          margin-top: 10px;
        }

        .cal-weekday { 
          text-align: center; 
          font-size: 0.65rem; 
          font-weight: 800; 
          color: var(--text-light); 
          text-transform: uppercase; 
          margin-bottom: 8px; 
        }

        .cal-day-btn {
          width: 100%;
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          border: 1px solid transparent;
          background: #f8fafc;
          font-weight: 700;
          font-size: 0.85rem;
          color: var(--text-primary);
          cursor: pointer;
          transition: 0.2s;
          padding: 0;
        }
        .cal-day-btn:hover:not(.past) { background: #e2e8f0; transform: translateY(-2px); }
        .cal-day-btn.active { background: var(--accent); color: white; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3); }
        .cal-day-btn.past { opacity: 0.2; cursor: not-allowed; }
        .cal-day-empty { aspect-ratio: 1; }

        /* DETAILS PANEL */
        .section-label { font-size: 0.75rem; font-weight: 900; color: var(--text-light); text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 12px; }
        
        .time-slots-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
        .time-slot-btn {
          padding: 10px;
          border-radius: 12px;
          border: 1px solid var(--border);
          background: #f8fafc;
          font-weight: 700;
          font-size: 0.85rem;
          cursor: pointer;
          transition: 0.15s;
        }
        .time-slot-btn:hover { border-color: var(--accent); color: var(--accent); }
        .time-slot-btn.active { background: var(--accent); color: white; border-color: var(--accent); }

        .motivation-chips { display: flex; flex-wrap: wrap; gap: 8px; }
        .moti-btn {
          padding: 8px 16px;
          border-radius: 12px;
          border: 1px solid var(--border);
          background: white;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-secondary);
          cursor: pointer;
          transition: 0.15s;
        }
        .moti-btn:hover { border-color: var(--accent); color: var(--accent); }
        .moti-btn.active { background: #eff6ff; border-color: var(--accent); color: var(--accent); }

        .final-action-area { margin-top: auto; padding-top: 24px; border-top: 1px solid #f1f5f9; }
        .booking-submit-btn { width: 100%; padding: 18px; border-radius: 16px; font-weight: 800; font-size: 1rem; box-shadow: 0 10px 20px -5px rgba(59, 130, 246, 0.3); }
        .booking-submit-btn:disabled { opacity: 0.4; filter: grayscale(1); box-shadow: none; cursor: not-allowed; }
      `}</style>
    </div>
  );
};

export default BookingView;
