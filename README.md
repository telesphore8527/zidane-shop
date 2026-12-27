# Zidane Shop – Site vitrine

Site vitrine de la boutique Zidane Shop (vente au détail et en gros, livraison à domicile).
3 pages : Accueil, Catalogue par catégorie, Contact. Bouton « Commander » sur chaque chaussure, qui ouvre WhatsApp avec un message déjà rempli. Espace privé pour ajouter et supprimer des chaussures.

Réalisé par Telesphore Kuedjeu (formule Autonome).

## Ce que contient le projet

| Dossier / fichier | Rôle |
|---|---|
| `public/` | Le site (pages, styles, scripts, polices, illustrations d'exemple) |
| `public/js/config.js` | **À modifier** : numéro WhatsApp, téléphone, adresse, horaires |
| `netlify/functions/` | Le serveur (catalogue public + espace privé) |
| `db/schema.sql` | Création de la table `products` dans la base |
| `db/seed.sql` | Facultatif : 4 chaussures d'exemple |
| `netlify.toml` | Réglages Netlify et sécurité |

## Services gratuits utilisés

- **Netlify** : hébergement (adresse `xxx.netlify.app`)
- **Neon** : base de données PostgreSQL (la liste des chaussures)
- **ImageKit** : stockage et optimisation des photos

## Déploiement pas à pas

### 1. Créer la base de données (Neon)
1. Créez un compte sur https://neon.tech, puis un projet (nom : `zidane-shop`).
2. Ouvrez **SQL Editor**, collez le contenu de `db/schema.sql`, cliquez **Run**.
3. (Facultatif) Faites pareil avec `db/seed.sql` pour avoir 4 chaussures d'exemple. Pour les retirer plus tard : `delete from products where images @> '[{"fileId": "sample"}]';`
4. Dans **Connection details**, copiez la chaîne de connexion (`postgresql://...`). C'est votre `DATABASE_URL`.

### 2. Créer le stockage de photos (ImageKit)
1. Créez un compte sur https://imagekit.io.
2. Dans **Developer options**, notez : **Public key**, **Private key** et **URL endpoint** (de la forme `https://ik.imagekit.io/votre_id`).

### 3. Choisir les secrets de l'espace privé
- `ADMIN_PASSWORD` : le mot de passe de Zidane (long, 12 caractères minimum).
- `AUTH_SECRET` : une longue chaîne aléatoire (40 caractères ou plus), jamais partagée.

### 4. Personnaliser le site
Ouvrez `public/js/config.js` et remplacez :
- `whatsapp` : numéro avec indicatif, sans `+` ni espaces (ex. `237677000000`)
- `phoneDisplay` et `phoneTel` : téléphone affiché et cliquable
- `address` et `hours` : adresse et horaires (laissez vide pour ne rien afficher)

Tant que le numéro WhatsApp est `237600000000`, le site le signale dans la console du navigateur.

### 5. Mettre en ligne (Netlify)
1. Mettez le dossier du projet dans un dépôt GitHub (ou utilisez **Netlify CLI**).
2. Sur https://app.netlify.com : **Add new site → Import an existing project**, choisissez le dépôt. Les réglages viennent de `netlify.toml`.
3. Dans **Site configuration → Environment variables**, ajoutez les 6 variables :

| Variable | Valeur |
|---|---|
| `DATABASE_URL` | chaîne de connexion Neon |
| `ADMIN_PASSWORD` | mot de passe de Zidane |
| `AUTH_SECRET` | longue chaîne aléatoire |
| `IMAGEKIT_PUBLIC_KEY` | clé publique ImageKit |
| `IMAGEKIT_PRIVATE_KEY` | clé privée ImageKit |
| `IMAGEKIT_URL_ENDPOINT` | `https://ik.imagekit.io/votre_id` |

4. Relancez un déploiement (**Deploys → Trigger deploy**).
5. Nom du site : choisissez `zidane-shop` pour obtenir `zidane-shop.netlify.app`. Si le nom est pris, changez-le dans **Site configuration → Change site name**, puis remplacez `zidane-shop.netlify.app` dans `public/sitemap.xml`et `public/robots.txt`.

### 6. Premier test
1. Ouvrez `https://votre-site.netlify.app/admin.html` et connectez-vous.
2. Ajoutez une chaussure avec des photos.
3. Vérifiez qu'elle apparaît sur le catalogue (jusqu'à 1 minute de délai) et que « Commander » ouvre WhatsApp avec le bon message.

## Utilisation par Zidane

- **Ajouter** : photos (jusqu'à 4, réduites automatiquement), nom, catégorie, prix détail, prix gros et minimum, pointures, couleurs.
- **Supprimer** : bouton de suppression, puis confirmation. Les photos sont aussi supprimées d'ImageKit.
- Un nouvel article reçoit l'étiquette « Nouveau » pendant 30 jours.
- La session dure 3 jours, puis le mot de passe est redemandé.
- Le lien `/admin.html` n'est affiché nulle part sur le site et n'est pas indexé par Google. Il suffit de le garder en favori.

## Bon à savoir

- **Cache** : le catalogue est mis en cache 60 secondes pour ménager les crédits gratuits Netlify (300 par mois). Une chaussure ajoutée peut mettre jusqu'à 1 minute à apparaître.
- **Neon** : la base se met en veille après inactivité et se réveille toute seule (première visite un peu plus lente). Elle n'est pas supprimée.
- **Sécurité** : mot de passe unique, jeton signé, blocage après 5 échecs en 10 minutes, politique de sécurité stricte (CSP) : aucun script externe n'est autorisé. Ne mettez jamais les clés dans le code : uniquement dans les variables Netlify.
- **Domaine personnalisé** : si l'endpoint ImageKit change ou si vous ajoutez un autre service externe, adaptez la CSP dans `netlify.toml`.
- **Illustrations** : les images de `public/img/samples/` sont des dessins génériques pour la démonstration. Les vraies photos s'ajoutent depuis l'espace privé.

## Tester en local (facultatif)
```
npm install
npx netlify dev
```
avec un fichier `.env` contenant les 6 variables ci-dessus.
