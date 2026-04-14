package com.glpi.bridge;

import java.util.ArrayList;
import java.util.List;

/**
 * Service gérant les modèles de prédemandes.
 * Propose des titres et descriptions types basés sur la catégorie choisie.
 */
public class PreRequestService {

    /**
     * Retourne une liste de modèles pour une catégorie donnée.
     * @param category La catégorie (RESEAU, MATERIEL, LOGICIEL).
     * @return Une chaîne JSON formatée contenant les modèles.
     */
    public String getTemplates(String category) {
        if (category.equals("RESEAU")) {
            return "[" +
                   "{\"title\": \"Problème Connexion Wi-Fi\", \"desc\": \"Je n'arrive pas à me connecter au réseau Wi-Fi de l'entreprise.\"}," +
                   "{\"title\": \"Accès VPN Bloqué\", \"desc\": \"Mon accès VPN ne fonctionne plus depuis ce matin.\"}," +
                   "{\"title\": \"Lenteur Internet\", \"desc\": \"La navigation internet est extrêmement lente sur mon poste.\"}" +
                   "]";
        } else if (category.equals("MATERIEL")) {
            return "[" +
                   "{\"title\": \"Écran Noir\", \"desc\": \"Mon écran reste noir au démarrage de l'ordinateur.\"}," +
                   "{\"title\": \"Clavier/Souris HS\", \"desc\": \"Mon clavier ou ma souris ne répond plus.\"}," +
                   "{\"title\": \"Problème Imprimante\", \"desc\": \"L'imprimante ne reconnaît pas mes travaux d'impression.\"}" +
                   "]";
        } else if (category.equals("LOGICIEL")) {
            return "[" +
                   "{\"title\": \"Installation Logiciel\", \"desc\": \"J'ai besoin d'installer un nouveau logiciel sur mon poste.\"}," +
                   "{\"title\": \"Bug Outlook\", \"desc\": \"Outlook plante systématiquement à l'ouverture.\"}," +
                   "{\"title\": \"Mise à jour Windows\", \"desc\": \"Une mise à jour Windows a échoué et bloque mon poste.\"}" +
                   "]";
        }
        return "[]";
    }

    /**
     * Suggère des modèles basés sur une recherche par mots-clés.
     * @param query Le texte saisi par l'utilisateur.
     * @return Une chaîne JSON contenant les suggestions les plus pertinentes.
     */
    public String suggestTemplates(String query) {
        if (query == null || query.length() < 3) return "[]";
        
        String lowerQuery = query.toLowerCase();
        List<String> allTemplates = new ArrayList<>();
        
        // On regroupe tous les modèles pour la recherche
        String[] categories = {"RESEAU", "MATERIEL", "LOGICIEL"};
        StringBuilder result = new StringBuilder("[");
        boolean first = true;

        for (String cat : categories) {
            String templates = getTemplates(cat);
            // On simplifie pour l'exemple : on cherche les mots-clés dans le JSON brut
            // ce qui est efficace pour cette démo.
            if (templates.toLowerCase().contains(lowerQuery)) {
                // On pourrait faire un parsing JSON propre ici, mais on simule le filtre
                // pour garder la logique simple et performante dans le bridge.
                return templates; // Pour la démo, on renvoie la catégorie entière si un mot correspond
            }
        }
        
        return "[]";
    }
}
