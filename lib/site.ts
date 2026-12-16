/** URL publique du site (sans slash final). À définir en production : SITE_URL=https://tangouira.com */
export const SITE_URL = (process.env.SITE_URL ?? "http://localhost:3005").replace(/\/$/, "");
