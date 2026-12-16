# TANGOUIRA — Explorez le Maroc autrement

Plateforme de tourisme marocain tout-en-un : destinations, visites virtuelles 360°, itinéraires générés automatiquement, réservations (hébergements, activités, restaurants, transport, packs Coupe du Monde 2030), marketplace artisanale, blog, et un back-office complet.

## Démarrer

Node.js 22.13 ou plus récent est requis (Node 24 recommandé) : la base de données utilise le module SQLite intégré à Node (`node:sqlite`).

```bash
npm install
npm run dev        # http://localhost:3005
```

Au premier accès, la base `data/tangouira.db` est créée puis alimentée automatiquement.

## Deux modes

| | Production (par défaut) | Démonstration |
|---|---|---|
| Activation | aucune variable | `TANGOUIRA_DATA_MODE=demo` et `NEXT_PUBLIC_DEMO=1` |
| Données | catalogue éditorial + un compte administrateur | + 426 comptes, 760 réservations, 400 commandes, 520 avis, 1 an de statistiques fictives |
| Comptes de démo affichés | non | oui (page de connexion, profil) |
| Paiement proposé | à la livraison | carte, PayPal, livraison (simulés) |

Ce poste est configuré en démonstration par `.env.local` (non versionné). La mise en ligne est décrite dans [DEPLOIEMENT.md](DEPLOIEMENT.md).

```bash
npm run db:reset    # recrée la base au prochain démarrage (refusé s'il y a de vraies données)
npm run db:backup   # sauvegarde à chaud dans data/backups/
npm run admin -- email@exemple.com "MotDePasseLong" "Nom"   # crée un admin ou change son mot de passe
```

### Comptes du mode démonstration

| Espace | Email | Mot de passe |
|---|---|---|
| Super administrateur | admin@tangouira.ma | Tangouira2030! |
| Modérateur | moderation@tangouira.ma | Moderation2030! |
| Voyageur | voyageur@tangouira.ma | Voyage2030! |
| Artisan | artisan@tangouira.ma | Voyage2030! |
| Partenaire (riad) | partenaire@tangouira.ma | Voyage2030! |

En production, le seul compte est celui défini par `ADMIN_EMAIL` et `ADMIN_PASSWORD` au premier démarrage.

## Fonctionnalités

**Site public**
- Recherche globale en direct dans tout le catalogue.
- Réservation en ligne avec calcul du prix côté serveur, contrôle des dates et des capacités, et référence de suivi.
- Panier, commande et suivi de livraison sur la marketplace, avec gestion du stock.
- Planificateur d'itinéraire : étapes, hébergements selon le budget, activités, restaurants et estimation du coût.
- Assistant de chat qui répond à partir du catalogue réel.
- Comptes voyageur, artisan et partenaire : réservations, commandes, favoris, avis, points de fidélité.
- Blog avec pages d'article, newsletter, formulaire de contact et suivi de réservation sans compte.
- Mesure d'audience interne et anonyme (sans cookie tiers), pages légales, `robots.txt` et `sitemap.xml`.
- Protection contre les abus : limites de tentatives de connexion et d'envoi de formulaires.

**Back-office**
- Tableau de bord et analytiques calculés depuis la base, par période.
- Gestion complète du catalogue : destinations, visites, itinéraires, prestations, produits, blog, podcasts, partenaires, packs 2030, slides Hero.
- Traitement des réservations et des commandes, modération des avis, boîte de réception.
- Utilisateurs et rôles, paramètres du site (SEO, commission, maintenance), journal d'audit, export CSV.

## Intelligence artificielle (optionnel)

Sans configuration, le planificateur et l'assistant fonctionnent avec le moteur local, à partir du catalogue. Pour qu'ils soient rédigés par Claude, définir une clé API avant de démarrer :

```bash
export ANTHROPIC_API_KEY=...
```

## Architecture

| Dossier | Rôle |
|---|---|
| `lib/server/db.ts` | Connexion SQLite et dépôt générique par collection |
| `lib/server/seed*.ts` | Contenu éditorial et génération des données de démonstration |
| `lib/server/repo.ts`, `stats.ts`, `planner.ts`, `assistant.ts` | Lectures, statistiques, planification, assistant |
| `lib/server/auth.ts` | Sessions par cookie signé HttpOnly, mots de passe hachés (scrypt) |
| `app/api/**` | API publiques et API d'administration (`/api/admin/*`) |
| `proxy.ts` | Redirection des pages `/admin` sans session |
| `scripts/` | Sauvegarde, gestion des admins, réinitialisation protégée |
| `deploy/` | Configuration Caddy, PM2 et tâche de sauvegarde |
| `components/admin/CrudPage.tsx` | Écran de gestion générique du back-office |
