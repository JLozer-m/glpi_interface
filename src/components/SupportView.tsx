import React, { useState } from 'react';
import { type Ticket, type TicketDetail, type TicketFollowup, glpi } from '../api';

interface SupportViewProps {
  tickets: Ticket[];
  currentUserId?: number | null;
  currentUserLogin?: string | null;
}

const PRIORITY_LABEL: Record<number, { label: string; color: string }> = {
  1: { label: 'Très basse', color: '#94a3b8' },
  2: { label: 'Basse',      color: '#64748b' },
  3: { label: 'Normale',    color: '#3b82f6' },
  4: { label: 'Haute',      color: '#f59e0b' },
  5: { label: 'Très haute', color: '#ef4444' },
  6: { label: 'Majeure',    color: '#7c3aed' },
};

const STATUS_LABEL: Record<number, { label: string; color: string; bg: string }> = {
  1: { label: 'Nouveau',       color: '#2563eb', bg: '#eff6ff' },
  2: { label: 'En cours',      color: '#d97706', bg: '#fffbeb' },
  3: { label: 'En attente',    color: '#7c3aed', bg: '#f5f3ff' },
  4: { label: 'En validation', color: '#0891b2', bg: '#ecfeff' },
  5: { label: 'Résolu',        color: '#059669', bg: '#f0fdf4' },
  6: { label: 'Clos',          color: '#64748b', bg: '#f8fafc' },
};

const SupportView: React.FC<SupportViewProps> = ({ tickets, currentUserId, currentUserLogin }) => {
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [detail, setDetail] = useState<TicketDetail | null>(null);
  const [followups, setFollowups] = useState<TicketFollowup[]>([]);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);

  const handleSelect = async (ticket: Ticket) => {
    if (selectedTicket?.id === ticket.id) return;
    setSelectedTicket(ticket);
    setDetail(null);
    setFollowups([]);
    setIsLoadingDetail(true);
    try {
      const [d, f] = await Promise.all([
        glpi.getTicketDetail(ticket.id),
        glpi.getTicketFollowups(ticket.id),
      ]);
      setDetail(d);
      setFollowups(f);
    } catch (e: any) {
      // Show ticket info we already have + error detail
      setDetail({ 
        ...ticket, 
        content: `<em style="color:#ef4444">Erreur lors du chargement du détail : ${e?.message || 'Erreur inconnue'}</em>` 
      });
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleSendReply = async () => {
    if (!selectedTicket || !replyText.trim() || isSendingReply) return;

    setIsSendingReply(true);
    try {
      await glpi.addTicketFollowup(selectedTicket.id, replyText);
      setReplyText('');
      // Refresh followups
      const f = await glpi.getTicketFollowups(selectedTicket.id);
      setFollowups(f);
    } catch (e: any) {
      alert(`Erreur d'envoi : ${e.message}`);
    } finally {
      setIsSendingReply(false);
    }
  };

  const statusInfo = (t: Ticket) => STATUS_LABEL[Number(t.status)] || { label: t.status_desc || 'Inconnu', color: '#64748b', bg: '#f8fafc' };
  const priorityInfo = (t: Ticket) => PRIORITY_LABEL[Number(t.priority)] || null;

  const renderCleanContent = (html: string | undefined): { __html: string } => {
    if (!html) return { __html: '' };
    
    // 1. On décode le HTML (pour transformer les &lt; en <)
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const decoded = doc.body.textContent || "";
    
    // 2. On supprime les balises résiduelles via Regex pour être sûr
    const superClean = decoded.replace(/<[^>]*>?/gm, '');
    
    // 3. On remet les sauts de ligne propres
    const withBreaks = superClean.replace(/\n/g, '<br/>');
    
    return { __html: withBreaks };
  };

  return (
    <div className="support-view" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <h2 className="page-title">Gestion des demandes</h2>

      <div className="support-split-layout">
        {/* LEFT: TICKET LIST */}
        <div className="support-list-panel">
          {tickets.length === 0 ? (
            <div className="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
              <p>Aucun ticket trouvé</p>
            </div>
          ) : (
            tickets.map(t => {
              const s = statusInfo(t);
              const isActive = selectedTicket?.id === t.id;
              return (
                <button
                  key={t.id}
                  className={`ticket-list-item ${isActive ? 'active' : ''} ${t.security_threat ? 'threat' : ''}`}
                  onClick={() => handleSelect(t)}
                >
                  <div className="tli-top">
                    <span className="tli-title">{t.name}</span>
                    <span className="tli-status" style={{ color: s.color, background: s.bg }}>
                      {s.label}
                    </span>
                  </div>
                  <div className="tli-meta">
                    #{t.id} • {new Date(t.date_mod).toLocaleDateString('fr-FR')}
                    {t.security_threat && <span className="tli-threat">⚠ Menace</span>}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* RIGHT: DETAIL PANEL */}
        <div className={`support-detail-panel ${selectedTicket ? 'open' : ''}`}>
          {!selectedTicket ? (
            <div className="detail-placeholder">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z"/></svg>
              <p>Sélectionnez un ticket<br/>pour voir ses détails</p>
            </div>
          ) : isLoadingDetail ? (
            <div className="detail-placeholder">
              <div className="detail-spinner" />
              <p>Chargement...</p>
            </div>
          ) : detail ? (
            <div className="detail-content" style={{ animation: 'wizardFadeIn 0.3s ease-out' }}>
              {/* HEADER */}
              <div className="detail-header">
                <div className="detail-badges">
                  <span className="detail-id">#{detail.id}</span>
                  {(() => { const s = statusInfo(detail); return (
                    <span className="detail-status-badge" style={{ color: s.color, background: s.bg }}>
                      {s.label}
                    </span>
                  );})()}
                  {priorityInfo(detail) && (
                    <span className="detail-priority" style={{ color: priorityInfo(detail)!.color }}>
                      ● {priorityInfo(detail)!.label}
                    </span>
                  )}
                </div>
                <h3 className="detail-title">{detail.name}</h3>
                <div className="detail-dates">
                  {detail.date_creation && <span>Créé le {new Date(detail.date_creation).toLocaleDateString('fr-FR')}</span>}
                  <span>Mis à jour le {new Date(detail.date_mod).toLocaleDateString('fr-FR')}</span>
                </div>
              </div>

              {/* DESCRIPTION */}
              {detail.content && (
                <div className="detail-section">
                  <div className="detail-section-label">Description</div>
                  <div className="detail-description"
                    dangerouslySetInnerHTML={renderCleanContent(detail.content)}
                  />
                </div>
              )}

              {/* CONVERSATION */}
              {followups.length > 0 && (
                <div className="detail-section">
                  <div className="detail-section-label">Suivi ({followups.length})</div>
                  <div className="conversation-thread">
                    {followups.map(f => {
                      // Identification intelligente
                      const isMeId = typeof f.users_id === 'number' && f.users_id === currentUserId;
                      const isMeLogin = typeof f.users_id === 'string' && f.users_id === currentUserLogin;
                      
                      // Si le message est PRIVÉ, c'est forcément le STAFF (même si même compte)
                      const isPrivate = f.is_private === 1 || f.is_private === true;
                      const isMe = (isMeId || isMeLogin) && !isPrivate;

                      return (
                        <div key={f.id} className={`message-bubble ${isMe ? 'is-me' : ''}`}>
                          <div className="message-header">
                            <span className="message-author">
                              {f.users_id_name || (typeof f.users_id === 'string' ? f.users_id : (isMe ? 'Moi' : 'Staff technique'))}
                              {isMe && <span className="me-badge"> (Moi)</span>}
                            </span>
                            <span className="message-date">{new Date(f.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <div className="message-text"
                            dangerouslySetInnerHTML={renderCleanContent(f.content)}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* REPLY ZONE */}
              <div className="detail-section reply-section">
                <div className="detail-section-label">Votre réponse</div>
                <div className="reply-box">
                  <textarea 
                    placeholder="Écrivez votre message ici..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    disabled={isSendingReply}
                  />
                  <div className="reply-actions">
                    <button 
                      className="btn-send-reply" 
                      onClick={handleSendReply}
                      disabled={isSendingReply || !replyText.trim()}
                    >
                      {isSendingReply ? (
                        <div className="mini-spinner" />
                      ) : (
                        <>
                          <span>Envoyer</span>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <style>{`
        .support-split-layout {
          display: grid;
          grid-template-columns: 340px 1fr;
          gap: 16px;
          flex: 1;
          min-height: 0;
        }

        /* LIST PANEL */
        .support-list-panel {
          background: white;
          border-radius: var(--radius-lg, 16px);
          border: 1px solid var(--border);
          box-shadow: var(--shadow-premium);
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 10px;
        }

        .ticket-list-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding: 14px 16px;
          border-radius: var(--radius-md, 12px);
          border: 1px solid transparent;
          background: transparent;
          cursor: pointer;
          transition: 0.18s;
          text-align: left;
          width: 100%;
        }
        .ticket-list-item:hover { background: #f8fafc; border-color: #e2e8f0; }
        .ticket-list-item.active { background: #eff6ff; border-color: #bfdbfe; }
        .ticket-list-item.threat { border-left: 3px solid #ef4444; }

        .tli-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
        .tli-title { font-weight: 700; font-size: 0.9rem; color: var(--text-primary); line-height: 1.3; flex: 1; }
        .tli-status { font-size: 0.72rem; font-weight: 800; padding: 3px 8px; border-radius: var(--radius-xs, 4px); white-space: nowrap; flex-shrink: 0; }
        .tli-meta { font-size: 0.75rem; color: var(--text-light); display: flex; gap: 8px; align-items: center; }
        .tli-threat { color: #ef4444; font-weight: 700; }

        .empty-state { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; color: var(--text-light); padding: 40px; }
        .empty-state svg { width: 40px !important; height: 40px !important; opacity: 0.3; }
        .empty-state p { font-size: 0.9rem; margin: 0; text-align: center; }

        /* DETAIL PANEL */
        .support-detail-panel {
          background: white;
          border-radius: var(--radius-lg, 16px);
          border: 1px solid var(--border);
          box-shadow: var(--shadow-premium);
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .detail-placeholder {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          color: var(--text-light);
        }
        .detail-placeholder svg { width: 48px !important; height: 48px !important; opacity: 0.25; }
        .detail-placeholder p { font-size: 0.9rem; margin: 0; text-align: center; line-height: 1.6; }

        .detail-spinner {
          width: 32px; height: 32px;
          border: 3px solid #e2e8f0;
          border-top-color: var(--accent);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .detail-content { padding: 28px; display: flex; flex-direction: column; gap: 24px; }

        .detail-header { display: flex; flex-direction: column; gap: 10px; padding-bottom: 20px; border-bottom: 1px solid #f1f5f9; }
        .detail-badges { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .detail-id { font-size: 0.78rem; font-weight: 900; color: var(--text-light); background: #f1f5f9; padding: 3px 10px; border-radius: var(--radius-xs, 4px); }
        .detail-status-badge { font-size: 0.78rem; font-weight: 800; padding: 3px 10px; border-radius: var(--radius-xs, 4px); }
        .detail-priority { font-size: 0.78rem; font-weight: 700; }
        .detail-title { font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0; line-height: 1.3; }
        .detail-dates { display: flex; gap: 16px; font-size: 0.78rem; color: var(--text-light); }

        .detail-section { display: flex; flex-direction: column; gap: 10px; }
        .detail-section-label { font-size: 0.72rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; }
        .detail-description { background: #f8fafc; border-radius: var(--radius-md, 12px); padding: 18px 20px; font-size: 0.9rem; color: var(--text-primary); line-height: 1.7; border: 1px solid #e2e8f0; }

        .conversation-thread { display: flex; flex-direction: column; gap: 16px; }
        .message-bubble { 
          max-width: 85%;
          background: #f8fafc; 
          border-radius: var(--radius-md, 12px); 
          padding: 14px 18px; 
          border: 1px solid #e2e8f0; 
          border-left: 3px solid #94a3b8;
          align-self: flex-start;
        }
        .message-bubble.is-me {
          align-self: flex-end;
          background: #eff6ff;
          border-left: 1px solid #bfdbfe;
          border-right: 3px solid var(--accent);
        }
        .message-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
        .message-author { font-size: 0.72rem; font-weight: 800; color: var(--text-primary); text-transform: uppercase; }
        .me-badge { opacity: 0.5; font-weight: 400; text-transform: none; font-size: 0.65rem; }
        .message-bubble.is-me .message-author { color: var(--accent); }
        .message-date { font-size: 0.7rem; font-weight: 600; color: #94a3b8; }
        .message-text { font-size: 0.88rem; color: var(--text-primary); line-height: 1.6; }

        /* REPLY ZONE */
        .reply-section { margin-top: 10px; padding-top: 24px; border-top: 1px solid #f1f5f9; }
        .reply-box { position: relative; background: #fff; border: 2px solid #e2e8f0; border-radius: var(--radius-md, 12px); transition: 0.2s; }
        .reply-box:focus-within { border-color: var(--accent); box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1); }
        .reply-box textarea { width: 100%; min-height: 100px; padding: 16px; border: none; background: transparent; resize: none; outline: none; font-size: 0.95rem; font-family: inherit; color: var(--text-primary); line-height: 1.5; }
        .reply-actions { display: flex; justify-content: flex-end; padding: 8px 12px; border-top: 1px solid #f1f5f9; background: #f8fafc; border-bottom-left-radius: var(--radius-sm, 10px); border-bottom-right-radius: var(--radius-sm, 10px); }
        .btn-send-reply { background: var(--accent); color: white; border: none; padding: 8px 20px; border-radius: var(--radius-sm, 10px); font-weight: 700; font-size: 0.85rem; cursor: pointer; transition: 0.2s; display: flex; align-items: center; gap: 8px; }
        .btn-send-reply:hover:not(:disabled) { background: var(--accent-hover); transform: translateY(-1px); }
        .btn-send-reply:disabled { opacity: 0.5; cursor: not-allowed; }
        .mini-spinner { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.6s linear infinite; }
      `}</style>
    </div>
  );
};

export default SupportView;
