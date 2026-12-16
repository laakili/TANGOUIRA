/**
 * Mode des données :
 *  - "production" (par défaut) : catalogue éditorial + un compte administrateur, aucune donnée fictive ;
 *  - "demo" : ajoute utilisateurs, réservations, commandes, avis et statistiques générés pour les présentations.
 */
export const DATA_MODE: "demo" | "production" = process.env.TANGOUIRA_DATA_MODE === "demo" ? "demo" : "production";
export const isDemo = DATA_MODE === "demo";
