package com.glpi.bridge;

import java.net.InetAddress;

/**
 * Module responsable des diagnostics réseau.
 * Gère les tests de connectivité (Ping) et l'évaluation de la qualité de connexion.
 */
public class NetworkModule {
    
    /**
     * Teste si un hôte est joignable sur le réseau.
     * @param host L'adresse IP ou le nom de domaine (ex: "192.168.122.64")
     * @return true si le serveur répond, false sinon.
     */
    public boolean isServerOnline(String host) {
        try {
            InetAddress address = InetAddress.getByName(host);
            return address.isReachable(2000);
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Détermine la qualité de la connexion en fonction de la latence.
     * @param responseTime le temps de réponse en millisecondes.
     * @return Une chaîne décrivant la qualité ("Excellente", "Stable" ou "Instable").
     */
    public String getNetworkQuality(long responseTime) {
        if (responseTime <= 50) {
            return "Excellente";
        } else if (responseTime <= 150) {
            return "Stable";
        } else {
            return "Instable ou/et Lent";
        }
    }
}
