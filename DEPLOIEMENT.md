# Mettre TANGOUIRA en ligne sur tangouira.com

Ce guide installe le site sur un serveur privé virtuel (VPS) Ubuntu 24.04, derrière Caddy qui gère le HTTPS automatiquement.
Comptez environ une heure la première fois.

## 1. Ce qu'il faut

- Un VPS Ubuntu 24.04 avec **2 Go de RAM minimum** (la compilation en a besoin), par exemple Hetzner CX22, OVH VPS ou DigitalOcean.
- Le domaine `tangouira.com`.
- Le code du site sur GitHub (dépôt privé) : c'est le plus simple pour l'installer et le mettre à jour.

## 2. Pointer le domaine vers le serveur

Google Domains a été repris par Squarespace : la gestion se fait sur **domains.squarespace.com** → `tangouira.com` → **DNS**.
Supprimez les enregistrements par défaut de type A et AAAA qui pointent vers Squarespace, puis ajoutez :

| Type | Nom | Valeur |
|---|---|---|
| A | @ | adresse IP du serveur |
| CNAME | www | tangouira.com |

La propagation prend de quelques minutes à quelques heures. Vérification depuis votre ordinateur : `ping tangouira.com` doit répondre avec l'IP du serveur.

## 3. Préparer le serveur

Connectez-vous en SSH (`ssh root@IP_DU_SERVEUR`), puis :

```bash
# Utilisateur dédié et pare-feu
adduser --disabled-password --gecos "" tangouira
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable

# Node.js 24, Git, Caddy
curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
apt install -y nodejs git caddy
npm install -g pm2
```

## 4. Installer le site

```bash
su - tangouira
git clone https://github.com/<votre-compte>/tangouira.git
cd tangouira
```

Créez le fichier des secrets `.env.production.local` (il n'est jamais versionné) :

```bash
cat > .env.production.local <<EOF
SITE_URL=https://tangouira.com
TANGOUIRA_SECRET=$(openssl rand -hex 32)
ADMIN_EMAIL=admin@tangouira.com
ADMIN_PASSWORD=choisissez-un-mot-de-passe-long
ADMIN_NAME=Malika Tamdy
EOF
chmod 600 .env.production.local
```

> Ne copiez jamais votre fichier `.env.local` sur le serveur : il active le mode démo (données fictives et comptes de démonstration visibles).

Compilez puis démarrez :

```bash
npm ci
npm run build
pm2 start deploy/ecosystem.config.cjs
pm2 save
pm2 startup        # affiche une commande à exécuter en root : copiez-la et lancez-la
```

Au premier démarrage, la base `data/tangouira.db` est créée avec le catalogue (destinations, hébergements, produits, articles…) et **un seul compte** : celui défini par `ADMIN_EMAIL` et `ADMIN_PASSWORD`.
Si `ADMIN_PASSWORD` est absent ou trop court, un mot de passe est généré dans `data/MOT-DE-PASSE-ADMIN.txt` : notez-le puis supprimez ce fichier.

## 5. Activer le HTTPS

En root, copiez la configuration fournie et rechargez Caddy :

```bash
cp /home/tangouira/tangouira/deploy/Caddyfile /etc/caddy/Caddyfile
systemctl reload caddy
```

Caddy obtient le certificat Let's Encrypt tout seul dès que le DNS pointe vers le serveur. Le site est alors en ligne sur **https://tangouira.com**, et `www` redirige vers le domaine principal.

## 6. Premiers pas après la mise en ligne

1. Connectez-vous sur `https://tangouira.com/admin` avec le compte administrateur.
2. **Paramètres** : vérifiez l'email, le téléphone, l'adresse, les réseaux sociaux et le texte du bandeau d'annonce.
3. **Utilisateurs** : créez les comptes de l'équipe (administrateur, modérateur).
4. Complétez les champs surlignés en jaune des pages `/mentions-legales` et `/confidentialite` dans le code, puis redéployez (étape 8).

## 7. Sauvegardes

Sauvegarde manuelle à tout moment :

```bash
cd ~/tangouira && npm run db:backup
```

Sauvegarde automatique chaque nuit (14 jours conservés) : `crontab -e`, puis collez la ligne de `deploy/cron.txt`.
Copiez aussi régulièrement le dossier `data/backups/` hors du serveur (votre ordinateur, Google Drive…) : une sauvegarde sur le même serveur ne protège pas d'une panne du serveur.

## 8. Mettre à jour le site

```bash
su - tangouira && cd tangouira
npm run db:backup
git pull
npm ci && npm run build
pm2 restart tangouira
```

La base n'est jamais touchée par une mise à jour.

## Commandes utiles

| Besoin | Commande |
|---|---|
| Voir l'état du site | `pm2 status` |
| Voir les journaux | `pm2 logs tangouira` |
| Créer un admin ou changer son mot de passe | `npm run admin -- email@exemple.com "MotDePasseLong" "Nom"` |
| Restaurer une sauvegarde | `pm2 stop tangouira`, copier la sauvegarde sur `data/tangouira.db`, `pm2 start tangouira` |

`npm run db:reset` refuse de s'exécuter si la base contient des réservations, des commandes ou des clients.

## Avant d'annoncer le site

- **Mentions légales et confidentialité** : compléter les champs surlignés, et déclarer le traitement de données auprès de la CNDP (www.cndp.ma).
- **Partenaires** : la page d'accueil et la page Partenaires affichent ONMT, Royal Air Maroc, Accor, UNESCO, TripAdvisor, ONCF, CTM et CMI comme partenaires actifs. Ne gardez que les partenariats signés (Admin → Partenaires → statut).
- **Notes et nombres d'avis** : les hébergements, activités, restaurants et produits affichent des notes éditoriales. Remettez-les à zéro ou remplacez-les par vos sources au fil des vrais avis.
- **Paiement** : seul le paiement à la livraison est proposé. Le paiement par carte nécessite un contrat avec un prestataire (CMI, Stripe…).
- **Optionnel** : ajouter `ANTHROPIC_API_KEY=...` dans `.env.production.local` pour que l'assistant et le planificateur soient rédigés par Claude, puis `pm2 restart tangouira`.
