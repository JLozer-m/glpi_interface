package com.glpi.bridge;

/**
 * Service de calcul statistique pour l'agent GLPI.
 * Permet de générer des indicateurs de performance (KPI) comme le temps moyen de réaction.
 */
public class StatisticsService {

    /**
     * Calcule le temps de réaction moyen (en heures) avant prise en charge.
     * @param totalTickets Nombre total de tickets traités.
     * @param totalHours Somme totale des heures de traitement.
     * @return La moyenne d'heures par ticket.
     */
    public double calculateAverageReactionTime(int totalTickets, int totalHours) {
        if (totalTickets == 0) return 0.0;
        return (double) totalHours / totalTickets;
    }

    /**
     * Calcule un score de santé du site (0-100).
     * @param total Tickets totaux.
     * @param open Tickets encore ouverts.
     * @param highPriority Tickets critiques/hauts.
     * @return Score de 0 à 100.
     */
    public int computeSiteHealth(int total, int open, int highPriority) {
        if (total == 0) return 100;
        
        double ratioOpen = (double) open / total;
        double penaltyHigh = (double) highPriority * 10; // Chaque ticket critique coûte 10 points
        
        int score = 100 - (int)(ratioOpen * 50) - (int)penaltyHigh;
        
        if (score < 0) return 0;
        return score;
    }

    /**
     * Donne une estimation du temps de résolution cible (SLA) selon l'urgence.
     */
}
