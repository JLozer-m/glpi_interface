import { fetch } from '@tauri-apps/plugin-http';

export interface GLPIConfig {
  url: string;
  appToken: string;
  userToken?: string;
}

export interface Ticket {
  id: number;
  name: string;
  date_mod: string;
  date_creation?: string;
  status: number | string;
  priority?: string;
  overdue?: boolean;
  status_desc?: string;
  estimated_hours?: number;
  category?: string;
  security_threat?: boolean;
}

export interface TicketFollowup {
  id: number;
  date: string;
  content: string;
  users_id: number;
  users_id_name?: string; // Nom de l'auteur si expand_dropdowns=true
  is_private: boolean | number;
}

export interface TicketDetail extends Ticket {
  content?: string;
  followups?: TicketFollowup[];
}

export interface Computer {
  id: number;
  name: string;
  computertypes_id?: number;
}

export interface Entity {
  id: number;
  name: string;
  completename?: string;
  level?: number;
}

export interface GLPISession {
  session: {
    glpiID: number;
    glpiname: string;
    glpifirstname?: string;
    glpirealname?: string;
    glpiactive_entity_name?: string;
    glpiactiveprofile?: {
      id: string | number;
      name: string;
    };
    profiles?: {
      id: string | number;
      name: string;
    }[];
  };
}

class GLPIApi {
  private config: GLPIConfig | null = null;
  private sessionToken: string | null = null;

  setConfig(config: GLPIConfig) {
    // On nettoie l'URL pour éviter les doubles slashs ou les slashs de fin
    const cleanUrl = config.url.endsWith('/') ? config.url.slice(0, -1) : config.url;
    this.config = { ...config, url: cleanUrl };
  }

  async initSession(): Promise<string> {
    if (!this.config) throw new Error("Configuration GLPI manquante");

    const tryFetch = async (url: string) => {
      return await fetch(url, {
        method: 'GET',
        headers: {
          'App-Token': this.config!.appToken,
          'Authorization': `user_token ${this.config!.userToken}`,
          'Accept': 'application/json',
        },
      });
    };

    let fullUrl = `${this.config.url}/initSession`;
    console.log(`Tentative de connexion : ${fullUrl}`);
    let response = await tryFetch(fullUrl);

    // Si 404, certains serveurs ont besoin du slash final après apirest.php
    if (response.status === 404) {
      console.log(`404 détecté sur ${fullUrl}, tentative avec fallback /...`);
      fullUrl = `${this.config.url}/initSession/`;
      response = await tryFetch(fullUrl);
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Erreur ${response.status} sur ${fullUrl}: ${errorText || response.statusText}`);
    }

    const data = await response.json() as { session_token: string };
    this.sessionToken = data.session_token;
    return this.sessionToken;
  }

  async initSessionWithCredentials(login: string, pass: string): Promise<string> {
    if (!this.config) throw new Error("Configuration GLPI manquante");
    
    // Encodage UTF-8 sûr pour Base64 (gestion caractères spéciaux)
    const auth = btoa(encodeURIComponent(`${login}:${pass}`).replace(/%([0-9A-F]{2})/g, (match, p1) => {
        return String.fromCharCode(parseInt(p1, 16));
    }));
    
    const response = await fetch(`${this.config.url}/initSession`, {
      method: 'GET',
      headers: {
        'App-Token': this.config.appToken,
        'Authorization': `Basic ${auth}`,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) throw new Error("Identifiants GLPI incorrects");
      throw new Error(`Erreur d'authentification (${response.status})`);
    }

    const data = await response.json() as { session_token: string };
    this.sessionToken = data.session_token;
    return this.sessionToken;
  }

  async changeActiveEntity(entityId: number | string): Promise<boolean> {
    if (!this.config || !this.sessionToken) throw new Error("Session non initialisée");
    
    const response = await fetch(`${this.config.url}/changeActiveEntity`, {
      method: 'POST',
      headers: {
        'App-Token': this.config.appToken,
        'Session-Token': this.sessionToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ entities_id: entityId })
    });
    
    return response.ok;
  }

  async getTickets(): Promise<Ticket[]> {
    return this.fetchItems<Ticket>('Ticket');
  }

  async getComputers(): Promise<Computer[]> {
    return this.fetchItems<Computer>('Computer');
  }

  async getEntities(): Promise<Entity[]> {
    return this.fetchItems<Entity>('Entity');
  }

  async getTicketDetail(id: number): Promise<TicketDetail> {
    if (!this.config || !this.sessionToken) throw new Error("Session non initialisée");
    const response = await fetch(`${this.config.url}/Ticket/${id}`, {
      method: 'GET',
      headers: {
        'App-Token': this.config.appToken,
        'Session-Token': this.sessionToken,
        'Accept': 'application/json',
      },
    });
    if (!response.ok) throw new Error(`Erreur ticket #${id}: ${response.statusText}`);
    return await response.json() as TicketDetail;
  }

  async getTicketFollowups(ticketId: number): Promise<TicketFollowup[]> {
    if (!this.config || !this.sessionToken) throw new Error("Session non initialisée");
    try {
      // On demande expand_dropdowns=true pour avoir les noms des auteurs directement
      const response = await fetch(`${this.config.url}/Ticket/${ticketId}/ITILFollowup?expand_dropdowns=true`, {
        method: 'GET',
        headers: {
          'App-Token': this.config.appToken,
          'Session-Token': this.sessionToken,
          'Accept': 'application/json',
        },
      });
      if (!response.ok) return [];
      return await response.json() as TicketFollowup[];
    } catch {
      return [];
    }
  }

  async getFullSession(): Promise<GLPISession> {
    if (!this.config || !this.sessionToken) throw new Error("Session non initialisée");
    const response = await fetch(`${this.config.url}/getFullSession`, {
      method: 'GET',
      headers: {
        'App-Token': this.config.appToken,
        'Session-Token': this.sessionToken,
        'Accept': 'application/json',
      },
    });
    if (!response.ok) throw new Error(`Erreur session: ${response.statusText}`);
    return await response.json() as GLPISession;
  }

  private async fetchItems<T>(itemType: string): Promise<T[]> {
    if (!this.config || !this.sessionToken) throw new Error("Session non initialisée");

    const response = await fetch(`${this.config.url}/${itemType}`, {
      method: 'GET',
      headers: {
        'App-Token': this.config.appToken,
        'Session-Token': this.sessionToken,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Erreur lors de la récupération de ${itemType}: ${response.statusText}`);
    }

    return await response.json() as T[];
  }

  async createTicket(name: string, content: string): Promise<any> {
    if (!this.config || !this.sessionToken) throw new Error("Session non initialisée");

    const response = await fetch(`${this.config.url}/Ticket`, {
      method: 'POST',
      headers: {
        'App-Token': this.config.appToken,
        'Session-Token': this.sessionToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        input: {
          name,
          content
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Erreur création ticket: ${errorText || response.statusText}`);
    }

    return await response.json();
  }

  async addTicketFollowup(ticketId: number, content: string): Promise<any> {
    if (!this.config || !this.sessionToken) throw new Error("Session non initialisée");

    const response = await fetch(`${this.config.url}/Ticket/${ticketId}/ITILFollowup`, {
      method: 'POST',
      headers: {
        'App-Token': this.config.appToken,
        'Session-Token': this.sessionToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        input: {
          items_id: ticketId,
          itemtype: 'Ticket',
          content: content
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Erreur envoi réponse: ${errorText || response.statusText}`);
    }

    return await response.json();
  }

  async killSession(): Promise<void> {
    if (!this.config || !this.sessionToken) return;

    try {
      await fetch(`${this.config.url}/killSession`, {
        method: 'GET',
        headers: {
          'App-Token': this.config.appToken,
          'Session-Token': this.sessionToken,
        },
      });
    } catch (e) {
      console.error("Erreur killSession:", e);
    }

    this.clearSessionToken();
  }

  clearSessionToken(): void {
    this.sessionToken = null;
  }
}

export const glpi = new GLPIApi();
