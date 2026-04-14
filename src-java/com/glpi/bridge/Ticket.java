package com.glpi.bridge;

/**
 * Modèle de données pour un Ticket GLPI.
 * C'est ici que l'on définit la structure "Objet" de ce que l'on reçoit de l'API.
 */
public class Ticket {
    private int id;
    private String name;
    private String dateMod;
    private int status;

    /**
     * Constructeur pour créer un nouvel objet Ticket.
     * @param id L'identifiant unique du ticket.
     * @param name Le titre ou nom du ticket.
     * @param dateMod La date de dernière modification (format YYYY-MM-DD HH:MM:SS).
     * @param status Le code de statut GLPI.
     */
    public Ticket(int id, String name, String dateMod, int status) {
        this.id = id;
        this.name = name;
        this.dateMod = dateMod;
        this.status = status;
    }

    public int getId() { 
        return id; 
    }

    public void setId(int id) { 
        this.id = id; 
    }

    public String getName() { 
        return name; 
    }

    public void setName(String name) { 
        this.name = name; 
    }

    public String getDateMod() { 
        return dateMod; 
    }

    public void setDateMod(String dateMod) { 
        this.dateMod = dateMod; 
    }

    public int getStatus() { 
        return status; 
    }

    public void setStatus(int status) { 
        this.status = status; 
    }

    // Méthode convertis en String pour l'affichage
    @Override
    public String toString() {
        return "Ticket #" + id + ": " + name + " [Status: " + status + "]";
    }
}
