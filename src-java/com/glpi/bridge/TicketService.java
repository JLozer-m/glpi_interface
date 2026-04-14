package com.glpi.bridge;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Service gérant la logique métier liée aux tickets GLPI.
 * Permet l'analyse de priorité, le calcul de retard et la description des statuts.
 */
public class TicketService {
    
    /**
     * Analyse un ticket et renvoie une description humaine du statut.
     * @param ticket L'objet ticket à analyser.
     * @return Une phrase descriptive du statut (ex: "En cours").
     */
    public String getStatusDescription(Ticket ticket) {
        int status = ticket.getStatus();
        
        switch (status) {
            case 1: return "Nouveau (À traiter)";
            case 2: return "En cours (Attribué)";
            case 4: return "En attente";
            case 5: return "Résolu";
            case 6: return "Clos";
            default: return "Statut Inconnu (" + status + ")";
        }
    }

    /**
     * Analyse le titre du ticket pour déterminer le niveau de priorité.
     * Utilise un système de score pour plus de précision.
     */
    public String calculatePriority(Ticket ticket) {
        String name = ticket.getName().toLowerCase();
        int score = 0;
        
        // Mots-clés critiques (+50)
        if (name.contains("panne") || name.contains("urgent") || name.contains("bloqué") || name.contains("serveur")) {
            score += 50;
        }
        
        // Mots-clés importants (+20)
        if (name.contains("problème") || name.contains("erreur") || name.contains("accès")) {
            score += 20;
        }

        // Mots-clés faibles (-10)
        if (name.contains("demande") || name.contains("aide") || name.contains("question")) {
            score -= 10;
        }
        
        if (score >= 50) return "CRITIQUE";
        if (score >= 20) return "HAUTE";
        if (score >= 0) return "NORMALE";
        return "BASSE";
    }

    /**
     * Détecte la catégorie probable du ticket basée sur des mots-clés.
     */
    public String detectCategory(Ticket ticket) {
        String name = ticket.getName().toLowerCase();
        
        if (name.contains("réseau") || name.contains("wifi") || name.contains("internet") || name.contains("vpn")) {
            return "RESEAU";
        }
        if (name.contains("ordinateur") || name.contains("clavier") || name.contains("écran") || name.contains("imprimante")) {
            return "MATERIEL";
        }
        if (name.contains("logiciel") || name.contains("word") || name.contains("windows") || name.contains("installation")) {
            return "LOGICIEL";
        }
        return "AUTRE";
    }

    /**
     * Vérifie si le ticket présente une menace de sécurité potentielle.
     */
    public boolean checkSecurityThreat(Ticket ticket) {
        String name = ticket.getName().toLowerCase();
        return name.contains("virus") || name.contains("piratage") || name.contains("password") || 
               name.contains("identifiants") || name.contains("faille") || name.contains("phishing");
    }

    /**
     * Estime le temps de résolution cible en fonction de la priorité.
     */
    public int getEstimatedResolutionHours(String priority) {
        switch (priority) {
            case "CRITIQUE": return 4;
            case "HAUTE": return 8;
            case "NORMALE": return 24;
            default: return 72;
        }
    }

    /**
     * Vérifie si un ticket est en retard (ouvert depuis plus de 2 jours).
     */
    public boolean isTicketOverdue(Ticket ticket) {
        try {
            // GLPI utilise souvent ce format de date
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
            LocalDateTime dateModification = LocalDateTime.parse(ticket.getDateMod(), formatter);
            LocalDateTime maintenant = LocalDateTime.now();

            // Vrai calcul de retard : on compare avec "maintenant" moins 48 heures
            return dateModification.isBefore(maintenant.minusDays(2));
        } catch (Exception e) {
            return false;
        }
    }
}
