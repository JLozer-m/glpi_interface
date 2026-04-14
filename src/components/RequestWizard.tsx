import React, { useState, useEffect, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { glpi } from '../api';

interface Template {
  title: string;
  desc: string;
}

interface TroubleshootingItem {
  id: string;
  label: string;
  instructions: string;
  videoPath?: string;
}

interface RequestWizardProps {
  onClose: () => void;
  onSelectTemplate: (template: Template) => void;
  onRefresh?: () => void;
}

// === LOGOS SVG (DA PREMIUM) ===
const Icons = {
  RESEAU: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  ),
  MATERIEL: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
      <line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  ),
  LOGICIEL: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
    </svg>
  ),
  EDIT: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  CHECK: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
};

const RequestWizard: React.FC<RequestWizardProps> = ({ onClose, onSelectTemplate, onRefresh }) => {
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState<string | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // State pour le troubleshooting
  const [selectedIssue, setSelectedIssue] = useState<TroubleshootingItem | null>(null);
  const [showVideo, setShowVideo] = useState(false);

  // State pour la saisie libre
  const [freeText, setFreeText] = useState({ title: '', desc: '' });
  const [suggestions, setSuggestions] = useState<Template[]>([]);
  const suggestTimeout = useRef<any>(null);

  const troubleshootingData: Record<string, TroubleshootingItem[]> = {
    RESEAU: [
      {
        id: 'WIFI',
        label: 'Connexion Wi-Fi instable ou hors-ligne',
        instructions: '• Désactivez et réactivez le Wi-Fi sur votre poste.\n• Vérifiez que vous êtes sur le bon réseau "Entreprise-Secure".\n• Si possible, testez avec un câble Ethernet pour confirmer si le problème est Wi-Fi uniquement.',
        videoPath: 'https://vjs.zencdn.net/v/oceans.webm'
      },
      {
        id: 'VPN',
        label: 'Impossible de monter le tunnel VPN',
        instructions: '• Vérifiez que votre connexion internet personnelle fonctionne.\n• Assurez-vous d\'utiliser vos identifiants de session récents.\n• Redémarrez le service VPN (clic droit sur l\'icône en bas à droite).',
        videoPath: 'https://vjs.zencdn.net/v/oceans.webm'
      }
    ],
    MATERIEL: [
      {
        id: 'ECRAN',
        label: 'Écran noir ou "Pas de signal"',
        instructions: '• Vérifiez que l\'écran est bien allumé (voyant).\n• Débranchez et rebranchez fermement les deux extrémités du câble vidéo.\n• Si vous avez un dock, débranchez/rebranchez le câble USB-C principal.',
        videoPath: 'https://vjs.zencdn.net/v/oceans.webm'
      },
      {
        id: 'POSTE',
        label: 'Le PC est lent ou fait du bruit',
        instructions: '• Fermez les onglets de navigateur inutilisés.\n• Installez les mises à jour Windows en attente.\n• Redémarrez complètement le poste (pas juste une mise en veille).',
        videoPath: 'https://vjs.zencdn.net/v/oceans.webm'
      }
    ],
    LOGICIEL: [
      {
        id: 'OFFICE',
        label: 'Outlook ou Teams est bloqué',
        instructions: '• Fermez l\'application via le gestionnaire des tâches.\n• Videz le cache Teams (dossier %appdata%\\Microsoft\\Teams).\n• Relancez l\'application après 10 secondes.',
        videoPath: 'https://vjs.zencdn.net/v/oceans.webm'
      },
      {
        id: 'SESSION',
        label: 'Impossible d\'ouvrir une application métier',
        instructions: '• Vérifiez votre connexion réseau.\n• Assurez-vous que votre session n\'est pas expirée.\n• Essayez de vous reconnecter.',
        videoPath: 'https://vjs.zencdn.net/v/oceans.webm'
      }
    ]
  };

  // === LOGIQUE DE SUGGESTION JAVA (DEBOUNCE) ===
  useEffect(() => {
    if (step === 3 && freeText.title.length > 2) {
      if (suggestTimeout.current) clearTimeout(suggestTimeout.current);

      suggestTimeout.current = setTimeout(async () => {
        try {
          const res = await invoke<string>('call_java_bridge', {
            command: 'suggest_templates',
            args: [freeText.title]
          });
          const data = JSON.parse(res);
          if (data.status === 'success') {
            setSuggestions(data.suggestions.slice(0, 2));
          }
        } catch (e) {
          console.error("Erreur suggestions:", e);
        }
      }, 400);
    } else {
      setSuggestions([]);
    }
  }, [freeText.title, step]);

  const fetchTemplates = async (cat: string) => {
    setIsLoading(true);
    try {
      const resultString = await invoke<string>('call_java_bridge', {
        command: 'get_templates',
        args: [cat]
      });
      const result = JSON.parse(resultString);
      if (result.status === 'success') {
        setTemplates(result.templates);
        setStep(2);
      }
    } catch (e) {
      console.error("Erreur templates:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinalSubmit = async (template: Template) => {
    setIsLoading(true);
    try {
      // Création RÉELLE du ticket via l'API
      const title = template.title;
      const content = template.desc || `Demande créée via l'assistant pour la catégorie ${category}`;

      await glpi.createTicket(title, content);

      // Rafraîchissement des données du dashboard si la prop est fournie
      if (onRefresh) {
        onRefresh();
      }

      setStep(4); // Passage à l'écran de succès
    } catch (e) {
      console.error("Erreur création ticket:", e);
      alert("Erreur lors de la création du ticket. Vérifiez votre connexion.");
    } finally {
      setIsLoading(false);
    }
  };

  const categories = [
    { id: 'RESEAU', name: 'Réseau & VPN', icon: Icons.RESEAU, color: '#3b82f6' },
    { id: 'MATERIEL', name: 'Matériel & PC', icon: Icons.MATERIEL, color: '#f59e0b' },
    { id: 'LOGICIEL', name: 'Logiciels & Apps', icon: Icons.LOGICIEL, color: '#8b5cf6' },
  ];

  const steps = ["Catégorie", "Solution", "Détails", "Terminé"];

  return (
    <div className="wizard-overlay">
      <div className={`wizard-container glass-panel ${step === 4 ? 'success-mode' : ''}`}>

        {/* PROGRESS INDICATOR */}
        {step < 4 && (
          <div className="progress-stepper">
            {steps.map((s, i) => {
              const isCurrentStep = (i === 0 && step === 1) ||
                (i === 1 && (step === 1.5 || step === 1.6 || step === 2)) ||
                (i === 2 && step === 3);
              const isDone = (i === 0 && step > 1) ||
                (i === 1 && step > 2) ||
                (i === 2 && step > 3);

              return (
                <div key={i} className={`step-item ${isCurrentStep ? 'active' : ''} ${isDone ? 'done' : ''}`}>
                  <div className="step-dot">{isDone ? Icons.CHECK : (i + 1)}</div>
                  <span className="step-label">{s}</span>
                  {i < steps.length - 1 && <div className="step-line" />}
                </div>
              );
            })}
          </div>
        )}

        <div className="p-head">
          <div className="p-head-left">
            <span className="p-title">
              {/* Titres gérés dans le corps du wizard pour plus de clarté */}
            </span>
          </div>
        </div>

        <div className="wizard-body">
          {/* BOUTONS DE CONTRÔLE ALIGNÉS SUR LE TITRE */}
          {step < 4 && (
            <div className="wizard-controls-layer">
              {step > 1 && (
                <button className="btn-back-discret absolute-left" onClick={() => {
                  if (step === 1.5) setStep(1);
                  else if (step === 1.6) setStep(1.5);
                  else if (step === 2) setStep(troubleshootingData[category || ''] ? 1.5 : 1);
                  else if (step === 3) setStep(category ? (troubleshootingData[category || ''] ? 1.5 : 2) : 1);
                  else setStep(1);
                }}>
                  ← Retour
                </button>
              )}
              <button className="win-btn absolute-right" onClick={onClose}>✕</button>
            </div>
          )}
          {/* STEP 1: CATEGORIES */}
          {step === 1 && (
            <div className="wizard-step">
              <h2 className="wizard-main-title">Nouveau Ticket</h2>
              <h3 className="wizard-intro">Comment pouvons-nous vous aider ?</h3>
              <div className="wizard-grid">
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    className="wizard-card"
                    onClick={() => {
                      setCategory(cat.id);
                      if (troubleshootingData[cat.id]) {
                        setStep(1.5); // Menu Troubleshooting
                      } else {
                        fetchTemplates(cat.id);
                      }
                    }}
                    style={{ '--accent-color': cat.color } as any}
                  >
                    <div className="wizard-icon-wrapper" style={{ color: cat.color }}>{cat.icon}</div>
                    <span className="wizard-card-label">{cat.name}</span>
                  </button>
                ))}
              </div>
              <div className="wizard-footer-action">
                <button className="btn-direct-entry" onClick={() => setStep(3)}>
                  <span className="icon">{Icons.EDIT}</span>
                  <div className="text-content">
                    <div className="main">Saisie Libre</div>
                    <div className="sub">Décrivez votre problème directement</div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* STEP 1.5: TROUBLESHOOTING LIST */}
          {step === 1.5 && (
            <div className="wizard-step">
              <h2 className="wizard-main-title">Solutions suggérées</h2>
              <h3 className="wizard-intro">C'est souvent l'un de ces problèmes...</h3>
              <div className="template-list">
                {(troubleshootingData[category || ''] || []).map((item, idx) => (
                  <button key={idx} className="template-row troubleshoot-row" onClick={() => {
                    setSelectedIssue(item);
                    setStep(1.6);
                  }}>
                    <div className="template-info-inline">
                      <span className="title">{item.label}</span>
                      <span className="separator">—</span>
                      <span className="description">Voir instructions résolution immédiate</span>
                    </div>
                    <div className="arrow">→</div>
                  </button>
                ))}
              </div>
              <div className="wizard-footer-action" style={{ gap: '15px' }}>
                <button className="btn-direct-entry-small" onClick={() => fetchTemplates(category!)}>
                  Autre problème {categories.find(c => c.id === category)?.name || ''}
                </button>
              </div>
            </div>
          )}

          {/* STEP 1.6: INSTRUCTIONS */}
          {step === 1.6 && selectedIssue && (
            <div className="wizard-step">
              <h2 className="wizard-main-title">Dépannage</h2>
              <div className="instruction-box">
                <div className="instruction-header">
                  <span className="label">Solution suggérée</span>
                  <h3>{selectedIssue.label}</h3>
                </div>

                {selectedIssue.videoPath && showVideo && (
                  <div className="video-tutorial" style={{ animation: 'wizardStepIn 0.3s ease-out', marginBottom: '30px' }}>
                    <video
                      src={selectedIssue.videoPath}
                      controls
                      autoPlay
                      muted
                      playsInline
                      poster="https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&q=80&w=800"
                      style={{ width: '100%', height: '100%', display: 'block', backgroundColor: '#000' }}
                      onError={(e) => console.error("Erreur lecture vidéo:", e)}
                    />
                  </div>
                )}

                <div className="instruction-content" style={{ marginTop: '20px', borderTop: '1px solid #f1f5f9', paddingTop: '20px', marginBottom: '10px' }}>
                  {selectedIssue.instructions.split('\n').map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>

                {selectedIssue.videoPath && (
                  <div className="video-toggle-container">
                    <button
                      className={`btn-video-toggle ${showVideo ? 'active' : ''}`}
                      onClick={() => setShowVideo(!showVideo)}
                    >
                      {showVideo ? 'Masquer la vidéo' : '🎥 Voir le tutoriel vidéo'}
                    </button>
                  </div>
                )}

                <div className="trouble-footer" style={{ borderTop: '1px solid #e2e8f0', marginTop: '30px', paddingTop: '20px' }}>
                  <p>Problème résolu ?</p>
                  <div className="btn-group">
                    <button className="btn-solve success" onClick={() => setStep(4)}>Oui, c'est résolu !</button>
                    <button className="btn-solve fail" onClick={() => setStep(3)}>Non, créer un ticket</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: TEMPLATES LIST */}
          {step === 2 && (
            <div className="wizard-step">
              <h2 className="wizard-main-title">Sélection du modèle</h2>
              <div className="wizard-subheader" style={{ marginBottom: '20px' }}>
                <p style={{ color: '#64748b', fontSize: '0.90rem', fontWeight: 600 }}>Le plus proche de votre problème.</p>
              </div>
              <div className="template-list">
                {isLoading ? (
                  <div className="loading-state">Initialisation Java...</div>
                ) : (
                  templates.map((t, idx) => (
                    <button key={idx} className="template-row" onClick={() => handleFinalSubmit(t)}>
                      <div className="template-info">
                        <span className="title">{t.title}</span>
                        <span className="description">{t.desc}</span>
                      </div>
                      <div className="arrow">→</div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}

          {/* STEP 3: FREE TEXT + SUGGESTIONS */}
          {step === 3 && (
            <div className="wizard-step">
              <h2 className="wizard-main-title">Détails de la demande</h2>
              <div className="wizard-subheader" style={{ marginBottom: '20px' }}>
                <p style={{ color: '#64748b', fontSize: '0.90rem', fontWeight: 600 }}>Renseignez les informations ci-dessous.</p>
              </div>
              <div className="free-form">
                <div className="form-group">
                  <label>Objet du problème</label>
                  <input
                    type="text"
                    placeholder="Ex: Wi-Fi ralenti..."
                    value={freeText.title}
                    onChange={e => setFreeText({ ...freeText, title: e.target.value })}
                    autoFocus
                  />

                  {/* SUGGESTIONS BOX (BRAIN JAVA) */}
                  {suggestions.length > 0 && (
                    <div className="suggestions-box">
                      <span className="sugg-label">Est-ce que l'un de ces modèles correspond ?</span>
                      {suggestions.map((s, i) => (
                        <button key={i} className="sugg-chip" onClick={() => {
                          setFreeText({ title: s.title, desc: s.desc });
                          setSuggestions([]);
                        }}>
                          {s.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label>Description détaillée</label>
                  <textarea
                    placeholder="Décrivez précisément ce qu'il se passe..."
                    value={freeText.desc}
                    onChange={e => setFreeText({ ...freeText, desc: e.target.value })}
                    rows={4}
                  />
                </div>
                <button
                  className={`p-btn-accent ${isLoading ? 'loading' : ''}`}
                  onClick={() => handleFinalSubmit(freeText)}
                  disabled={!freeText.title.trim() || isLoading}
                >
                  {isLoading ? 'Envoi en cours...' : 'Envoyer ma demande'}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: SUCCESS SCREEN */}
          {step === 4 && (
            <div className="wizard-step success-step">
              <div className="success-icon-anim">
                <div className="check-bg" />
                <div className="check-icon">{Icons.CHECK}</div>
              </div>
              <h2 className="success-title">Demande Envoyée !</h2>
              <p className="success-text">
                Votre demande a bien été enregistrée. <br />
                Un technicien reviendra vers vous dès que possible.
              </p>
              <div className="wizard-footer-action" style={{ border: 'none', paddingTop: '40px' }}>
                <button className="p-btn-accent" onClick={onClose} style={{ width: '220px' }}>
                  Terminer
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .wizard-overlay {
          position: fixed; 
          top: 14px; left: 14px; 
          right: 14px; bottom: 14px;
          background: rgba(15, 23, 42, 0.4); 
          backdrop-filter: blur(12px);
          display: flex; align-items: center; justify-content: center; 
          z-index: 1000;
          border-radius        .wizard-container {
          width: 760px; max-width: 95%; max-height: 90vh; border-radius: var(--radius-xl, 24px);
          background: white; border: 1px solid rgba(255,255,255,0.8);
          box-shadow: 0 40px 100px -20px rgba(0,0,0,0.15);
          transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .wizard-body {
          flex: 1;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 0 40px 30px 40px;
        }
        
        /* Custom scrollbar for premium feel */
        .wizard-body::-webkit-scrollbar { width: 6px; }
        .wizard-body::-webkit-scrollbar-track { background: transparent; }
        .wizard-body::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: var(--radius-sm, 8px); }
        .wizard-body::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }

        .progress-stepper {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 0px; padding: 25px 50px 0 50px;
        }
        .p-head { display: flex; align-items: center; margin-bottom: 0px; padding: 0 40px 0px 40px; pointer-events: none; }
        .p-head-left { display: flex; align-items: center; justify-content: space-between; width: 100%; }
        .p-title { font-size: 1.1rem; font-weight: 800; color: var(--text-primary); }
        
        .wizard-controls-layer {
          position: relative;
          width: 100%;
          height: 0;
          z-index: 100;
        }

        .absolute-left {
          position: absolute;
          left: 0;
          top: 15px; /* Aligné avec le milieu du titre */
        }
        
        .absolute-right {
          position: absolute;
          right: 0;
          top: 15px; /* Aligné avec le milieu du titre */
        }
        
        .btn-back-discret {
          background: transparent;
          border: none;
          color: var(--text-light);
          font-size: 0.75rem;
          font-weight: 700;
          cursor: pointer;
          padding: 6px 10px;
          border-radius: var(--radius-sm, 8px);
          transition: 0.2s;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .btn-back-discret:hover {
          color: var(--accent);
          background: rgba(59, 130, 246, 0.05);
        }
        .step-item { display: flex; flex-direction: column; align-items: center; position: relative; flex: 1; min-width: 80px; }
        .step-dot {
          width: 32px; height: 32px; border-radius: 50%; background: #f1f5f9;
          display: flex; align-items: center; justify-content: center;
          font-weight: 800; font-size: 0.85rem; color: #94a3b8;
          transition: all 0.3s; z-index: 2; border: 4px solid white;
        }
        .step-dot svg { width: 14px !important; height: 14px !important; color: white; }
        .step-label { font-size: 0.65rem; font-weight: 800; color: #94a3b8; margin-top: 8px; text-transform: uppercase; letter-spacing: 0.5px; white-space: nowrap; }
        .step-line { position: absolute; top: 16px; left: 50%; width: 100%; height: 3px; background: #f1f5f9; z-index: 1; }
        
        .step-item.active .step-dot { background: var(--accent); color: white; transform: scale(1.15); box-shadow: 0 0 0 6px rgba(59,130,246,0.15); }
        .step-item.active .step-label { color: var(--accent); opacity: 1; }
        .step-item.done .step-dot { background: #10b981; border-color: white; }
        .step-item.done .step-line { background: #10b981; }
        .step-item.done .step-label { color: #10b981; }
        
        .wizard-step { animation: wizardStepIn 0.4s cubic-bezier(0.16, 1, 0.3, 1); text-align: center; }
        .wizard-main-title { 
          font-size: 1.8rem; 
          font-weight: 850; 
          color: var(--text-primary); 
          margin: 15px 0 30px; 
          letter-spacing: -1px; 
          padding-bottom: 20px;
          border-bottom: 1px solid #f1f5f9;
        }
        .wizard-intro { text-align: center; margin-bottom: 25px; font-size: 1.1rem; font-weight: 600; color: var(--text-secondary); letter-spacing: -0.2px; }
        .wizard-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin-bottom: 25px; }
        
        .wizard-card {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          padding: 24px 16px; border-radius: var(--radius-lg, 16px); border: 2px solid #f1f5f9;
          background: white; cursor: pointer; transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .wizard-card:hover { border-color: var(--accent-color); background: #ffffff; transform: translateY(-5px); box-shadow: 0 15px 35px -10px rgba(0,0,0,0.08); }
        .wizard-icon-wrapper { width: 60px; height: 60px; margin-bottom: 12px; display: flex; align-items: center; justify-content: center; background: #f8fafc; border-radius: var(--radius-lg, 16px); transition: 0.3s; }
        .wizard-icon-wrapper svg { width: 32px !important; height: 32px !important; stroke-width: 1.5; }
        .wizard-card-label { font-weight: 800; font-size: 0.95rem; color: var(--text-primary); }
        .wizard-card:hover .wizard-icon-wrapper { background: white; transform: scale(1.1); }

        .wizard-footer-action { border-top: 1px solid #f1f5f9; padding-top: 25px; display: flex; justify-content: center; }
        .btn-direct-entry { 
          background: #f8fafc; border: 1px solid #e2e8f0; padding: 14px 24px; border-radius: var(--radius-lg, 16px); 
          display: flex; align-items: center; gap: 16px; cursor: pointer; transition: all 0.2s;
          width: 100%; max-width: 440px;
        }
        .btn-direct-entry:hover { background: white; border-color: var(--accent); transform: scale(1.02); box-shadow: 0 10px 30px -10px rgba(0,0,0,0.05); }
        .btn-direct-entry .icon { color: var(--accent); width: 24px !important; height: 24px !important; }
        .btn-direct-entry .text-content { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; text-align: left; }
        .btn-direct-entry .main { font-weight: 800; font-size: 1rem; color: var(--text-primary); line-height: 1.2; display: block; }
        .btn-direct-entry .sub { font-size: 0.8rem; color: #64748b; font-weight: 500; display: block; }

        /* SUGGESTIONS BOX */
        .suggestions-box { margin-top: 10px; padding: 10px; background: rgba(59, 130, 246, 0.05); border-radius: var(--radius-md, 12px); border: 1px dashed var(--accent); animation: wizardStepIn 0.3s ease-out; }
        .sugg-label { display: block; font-size: 0.7rem; font-weight: 800; color: var(--accent); margin-bottom: 6px; text-transform: uppercase; }
        .sugg-chip { background: white; border: 1px solid #e2e8f0; padding: 5px 10px; border-radius: var(--radius-sm, 8px); font-size: 0.8rem; font-weight: 700; color: var(--text-primary); cursor: pointer; transition: 0.2s; margin-right: 6px; }
        .sugg-chip:hover { border-color: var(--accent); color: var(--accent); background: white; }

        /* SUCCESS ANIMATION */
        .success-step { 
          padding: 30px 0; 
          display: flex; 
          flex-direction: column; 
          align-items: center; 
          text-align: center; 
        }
        .success-icon-anim { position: relative; width: 64px; height: 64px; margin: 0 auto 20px; }
        .check-bg { width: 100%; height: 100%; background: #10b981; border-radius: 50%; animation: checkBg 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
        .check-icon { position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: white; animation: checkIcon 0.8s 0.2s both cubic-bezier(0.16, 1, 0.3, 1); }
        .success-title { font-weight: 800; font-size: 1.6rem; margin-bottom: 8px; color: #0f172a; }
        .success-text { color: #64748b; line-height: 1.5; font-size: 0.95rem; }

        @keyframes checkBg { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes checkIcon { from { transform: scale(0.5) rotate(-20deg); opacity: 0; } to { transform: scale(1) rotate(0); opacity: 1; } }
        @keyframes wizardFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes wizardStepIn { from { opacity: 0; transform: translateY(20px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        
        .wizard-subheader { 
          display: flex; 
          flex-direction: column; 
          align-items: flex-start; 
          gap: 10px; 
          margin-bottom: 25px; 
          border-bottom: 1px solid #f1f5f9; 
          padding-bottom: 15px; 
        }
        .btn-back { 
          background: #f1f5f9; 
          border: none; 
          font-weight: 800; 
          color: var(--text-secondary); 
          cursor: pointer; 
          font-size: 0.7rem; 
          padding: 5px 12px; 
          border-radius: var(--radius-sm, 8px); 
          text-transform: uppercase;
          letter-spacing: 0.5px;
          transition: 0.2s;
        }
        .btn-back:hover { background: #e2e8f0; color: var(--text-primary); }
        .wizard-subheader h3 { 
          margin: 0; 
          font-size: 1.4rem; 
          font-weight: 800; 
          color: var(--text-primary); 
          letter-spacing: -0.7px; 
          line-height: 1.2;
        }

        .template-info-inline { display: flex; align-items: center; gap: 8px; text-align: left; }
        .template-info-inline .separator { color: #cbd5e1; margin: 0 4px; }
        .template-info-inline .description { font-size: 0.8rem; color: #64748b; font-weight: 600; }
        .template-list { display: flex; flex-direction: column; gap: 10px; max-height: 380px; overflow-y: auto; padding-right: 8px; margin-top: 5px; }
        .template-row { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-radius: var(--radius-lg, 16px); border: 1px solid #f1f5f9; background: white; cursor: pointer; transition: all 0.2s; }
        .template-row:hover { border-color: var(--accent); background: #f8fafc; transform: translateX(5px); }
        
        .free-form { display: flex; flex-direction: column; gap: 24px; padding-top: 0px; }
        .form-group { display: flex; flex-direction: column; gap: 10px; }
        .form-group label { font-size: 0.65rem; font-weight: 900; color: #94a3b8; text-transform: uppercase; letter-spacing: 1.5px; }
        .form-group input, .form-group textarea { padding: 14px; border-radius: var(--radius-md, 12px); border: 1px solid #e2e8f0; background: #f8fafc; font-family: inherit; font-size: 0.95rem; font-weight: 600; outline: none; transition: 0.2s; color: var(--text-primary); }
        .form-group input:focus, .form-group textarea:focus { border-color: var(--accent); background: white; box-shadow: 0 10px 30px -10px rgba(59, 130, 246, 0.1); }
        
        .p-btn-accent.loading { opacity: 0.7; cursor: wait; }

        .troubleshoot-row:hover { border-color: var(--accent-color); }
        .btn-direct-entry-small {
          background: transparent; border: 1px solid #e2e8f0; padding: 8px 16px; border-radius: var(--radius-md, 12px);
          cursor: pointer; font-weight: 700; color: #64748b; font-size: 0.8rem; transition: 0.2s;
        }
        .btn-direct-entry-small:hover { border-color: var(--accent); color: var(--accent); }ize: 0.85rem; transition: 0.2s;
        }
        .btn-direct-entry-small:hover { border-color: var(--accent); color: var(--accent); }

        .instruction-box { background: #f8fafc; border: 2px solid #e2e8f0; border-radius: var(--radius-lg, 16px); padding: 30px; margin-bottom: 30px; position: relative; overflow: hidden; }
        .instruction-header { margin-bottom: 20px; border-bottom: 1px solid #e2e8f0; padding-bottom: 15px; text-align: left; }
        .instruction-header .label { font-size: 0.65rem; font-weight: 900; color: #10b981; text-transform: uppercase; letter-spacing: 1px; }
        .instruction-header h3 { margin: 5px 0 0; font-size: 1.3rem; color: var(--text-primary); }
        .instruction-content { text-align: left; color: #334155; line-height: 1.8; font-weight: 500; font-size: 0.95rem; }
        .instruction-content p { margin: 10px 0; }

        .video-tutorial { 
          margin: 20px auto 30px auto; 
          width: 75%;
          border-radius: var(--radius-lg, 16px); 
          overflow: hidden; 
          background: #000;
          aspect-ratio: 16 / 9;
          position: relative;
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
          border: 1px solid #e2e8f0;
        }

        .btn-video-toggle {
          background: rgba(59, 130, 246, 0.05);
          border: 1px solid rgba(59, 130, 246, 0.2);
          padding: 10px 24px;
          border-radius: var(--radius-md, 12px);
          color: var(--accent);
          font-weight: 700;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 8px;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          transform: translateZ(0);
        }
        .video-toggle-container {
          display: flex;
          justify-content: center;
          margin-top: 25px;
          border-top: 1px solid #f1f5f9;
          padding-top: 20px;
        }
        .btn-video-toggle:hover {
          background: var(--accent);
          color: white;
          border-color: var(--accent);
          transform: translateY(-2px);
        }
        .btn-video-toggle.active {
          background: #f1f5f9;
          color: var(--text-secondary);
          border-color: #e2e8f0;
        }

        .trouble-footer { text-align: center; }
        .trouble-footer p { font-weight: 800; color: #1e293b; font-size: 1rem; margin-bottom: 20px; }
        .btn-group { display: flex; gap: 16px; justify-content: center; }
        .btn-solve { padding: 14px 28px; border-radius: var(--radius-md, 12px); border: none; font-weight: 800; cursor: pointer; transition: 0.2s; font-size: 0.9rem; }
        .btn-solve.success { background: #10b981; color: white; }
        .btn-solve.success:hover { background: #059669; transform: translateY(-2px); box-shadow: 0 10px 20px -5px rgba(16, 185, 129, 0.3); }
        .btn-solve.fail { background: #f1f5f9; color: #64748b; border: 1px solid #e2e8f0; }
        .btn-solve.fail:hover { background: white; border-color: var(--accent); color: var(--accent); transform: translateY(-2px); }
      `}</style>
    </div>
  );
};

export default RequestWizard;


