# HICHAM BARBER — guide pour lancer le site

## 1. Lancer le site sur ton ordinateur

1. Dézippe le dossier `hicham-barber`.
   (Si tu avais déjà créé un dossier `hicham-barber` à l'étape précédente, supprime-le : celui-ci le remplace.)
2. Ouvre **Visual Studio Code** > menu **Fichier > Ouvrir un dossier** > choisis `hicham-barber`.
3. Ouvre le terminal intégré : menu **Terminal > Nouveau terminal**.
4. Copie le fichier `.env.local.example` et nomme la copie **`.env.local`**.
   Ouvre-le et remplace `ADMIN_PASSWORD` par le mot de passe de ton choix (c'est lui qui ouvre l'espace admin).
   Remplace aussi `SESSION_SECRET` par une longue suite de lettres et chiffres au hasard.
5. Dans le terminal, tape (Entrée après chaque ligne) :

```
npm install
npm run dev
```

6. Ouvre **http://localhost:3000** : le site est là.
   L'espace admin est sur **http://localhost:3000/admin**.

Pour arrêter le site : dans le terminal, touches **Ctrl + C**.

## 2. Personnaliser (sans toucher au code compliqué)

Tout se trouve dans le fichier **`site.config.js`** :
adresse, téléphone, e-mail, réseaux sociaux (colle le lien complet, ex. `https://instagram.com/...`), texte de présentation de Hicham.

- **Ton logo** : mets ton fichier dans le dossier `public` (ex. `public/logo.png`), puis dans `site.config.js` écris `logoImage: '/logo.png'`.
- **Photos de la galerie** : mets les images dans `public/gallery`, puis dans `site.config.js` écris par ex. `gallery: ['coupe1.jpg', 'barbe1.jpg']`.
- **Prix, durées, horaires, congés** : dans l'**espace admin** (/admin), onglets « Prestations » et « Horaires & congés ». Les prix de départ (15 / 10 / 22 €) sont provisoires.
- **Avis clients** : les avis déposés sur le site attendent ta validation dans l'admin (onglet « Avis »).

## 3. La tondeuse 3D

Une tondeuse stylisée est dessinée par le site. Pour utiliser un vrai modèle :
1. Procure-toi un fichier **.glb** (Sketchfab avec filtre « téléchargeable » et licence qui autorise l'usage commercial, ou un modélisateur 3D).
2. Renomme-le **`tondeuse.glb`** et mets-le dans `public/models/`.
3. Recharge la page : le site l'utilise automatiquement.

## 4. Mettre le site en ligne (gratuit)

**A. La base de données (Supabase)**
1. Crée un compte sur **supabase.com** > « New project » (choisis une région Europe).
2. Menu **SQL Editor** > « New query » > colle le contenu du fichier `supabase.sql` > **Run**.
3. Menu **Project Settings > API** : note l'**URL** du projet et la clé **service_role** (clé secrète, ne la partage jamais).

**B. L'hébergement (Vercel)**
1. Mets le dossier sur un compte **GitHub** (Vercel te guide), puis crée un compte sur **vercel.com** > « Add New Project » > choisis ce dépôt.
2. Avant de valider, ouvre « Environment Variables » et ajoute :
   `ADMIN_PASSWORD`, `SESSION_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, et `NEXT_PUBLIC_SITE_URL` (l'adresse finale du site).
3. Clique **Deploy**. Après 2 minutes, le site est en ligne.

⚠️ Sans Supabase, les rendez-vous ne sont PAS conservés en ligne. Le fichier local n'est fait que pour tester chez toi.

**C. E-mails de confirmation (facultatif)** : crée un compte sur resend.com, puis ajoute `RESEND_API_KEY` et `MAIL_FROM`. Sans ça, le client garde son lien personnel affiché à l'écran.
