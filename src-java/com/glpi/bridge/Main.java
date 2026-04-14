package com.glpi.bridge;

/**
 * Point d'entrée principal de l'application Bridge Java.
 * Cette classe réceptionne les commandes envoyées par l'interface React/Tauri
 * et orchestre les différents services pour renvoyer une réponse JSON.
 */
public class Main {
    public static void main(String[] args) {
        TicketService ticketService = new TicketService();
        NetworkModule networkModule = new NetworkModule();
        StatisticsService statsService = new StatisticsService();
        PreRequestService preRequestService = new PreRequestService();

        if (args.length > 0) {
            String command = args[0];
            
            if (command.equals("hello")) {
                System.out.println("{\"status\": \"success\", \"message\": \"ici\"}");
            } 
            else if (command.equals("get_server_health")) {
                String host = args.length > 1 ? args[1] : "192.168.122.64";
                long start = System.currentTimeMillis();
                boolean online = networkModule.isServerOnline(host);
                long latency = System.currentTimeMillis() - start;
                
                String quality = networkModule.getNetworkQuality(latency);
                System.out.println(String.format(
                    "{\"status\": \"success\", \"online\": %b, \"latency\": %d, \"quality\": \"%s\"}",
                    online, latency, quality
                ));
            }
            else if (command.equals("test_challenges")) {
                Ticket t = new Ticket(102, "Panne Serveur", "2024-04-10", 1);
                
                
                String prio = ticketService.calculatePriority(t);
                boolean late = ticketService.isTicketOverdue(t);
                double avgTime = statsService.calculateAverageReactionTime(10, 8);

                System.out.println("{\"status\": \"success\", \"priorite\": \"" + prio + "\", \"en_retard\": " + late + ", \"moyenne_reaction\": " + avgTime + "}");
            }
            else if (command.equals("analyze_ticket")) {
                if (args.length >= 5) {
                    try {
                        int id = Integer.parseInt(args[1]);
                        String name = args[2];
                        String dateMod = args[3];
                        int status = Integer.parseInt(args[4]);

                        Ticket t = new Ticket(id, name, dateMod, status);
                        String prio = ticketService.calculatePriority(t);
                        boolean late = ticketService.isTicketOverdue(t);
                        String statusDesc = ticketService.getStatusDescription(t);
                        int hours = ticketService.getEstimatedResolutionHours(prio);
                        String category = ticketService.detectCategory(t);
                        boolean securityThreat = ticketService.checkSecurityThreat(t);

                        System.out.println(String.format(
                            "{\"status\": \"success\", \"id\": %d, \"priority\": \"%s\", \"overdue\": %b, \"status_desc\": \"%s\", \"estimated_hours\": %d, \"category\": \"%s\", \"security_threat\": %b}",
                            id, prio, late, statusDesc, hours, category, securityThreat
                        ));
                    } catch (Exception e) {
                        System.out.println("{\"status\": \"error\", \"message\": \"Erreur de parsing des arguments\"}");
                    }
                } else {
                    System.out.println("{\"status\": \"error\", \"message\": \"Arguments insuffisants pour analyze_ticket\"}");
                }
            } 
            else if (command.equals("compute_health")) {
                if (args.length >= 4) {
                    int total = Integer.parseInt(args[1]);
                    int open = Integer.parseInt(args[2]);
                    int critical = Integer.parseInt(args[3]);
                    int score = statsService.computeSiteHealth(total, open, critical);
                    System.out.println(String.format("{\"status\": \"success\", \"health_score\": %d}", score));
                } else {
                    System.out.println("{\"status\": \"error\", \"message\": \"Arguments insuffisants pour compute_health\"}");
                }
            }
            else if (command.equals("get_templates")) {
                if (args.length >= 2) {
                    String category = args[1];
                    String templatesJson = preRequestService.getTemplates(category);
                    System.out.println(String.format("{\"status\": \"success\", \"category\": \"%s\", \"templates\": %s}", category, templatesJson));
                } else {
                    System.out.println("{\"status\": \"error\", \"message\": \"Arguments insuffisants pour get_templates\"}");
                }
            }
            else if (command.equals("suggest_templates")) {
                if (args.length >= 2) {
                    String query = args[1];
                    String suggestionsJson = preRequestService.suggestTemplates(query);
                    System.out.println(String.format("{\"status\": \"success\", \"suggestions\": %s}", suggestionsJson));
                } else {
                    System.out.println("{\"status\": \"error\", \"message\": \"Arguments insuffisants pour suggest_templates\"}");
                }
            }
            else if (command.equals("ping")) {
                System.out.println("{\"status\": \"success\", \"message\": \"pong\"}");
            } 
            else {
                System.out.println("{\"status\": \"error\", \"message\": \"Commande inconnue: " + command + "\"}");
            }
        } else {
            System.out.println("{\"status\": \"ready\", \"message\": \"Pont Java actif et en attente de commandes.\"}");
        }
    }
}
