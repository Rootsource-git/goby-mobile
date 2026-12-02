# Goby · application du copropriétaire

L'application mobile des copropriétaires de [Goby](https://github.com/Rootsource-git/goby), la plateforme de gestion de copropriété au Maroc. Elle se branche sur l'espace copropriétaire de l'API (`/owner/…`) : un compte est rattaché à **un seul lot**, et l'application ne voit que ce lot et son immeuble.

- **Angular 22** (composants autonomes, signaux, sans zone.js), même pile que le back-office.
- **PWA** installable (manifeste, service worker en production, dernier état lisible hors ligne).
- **Capacitor 8** : coques **iOS** et **Android** générées dans `ios/` et `android/`.
- **Cinq langues** : français, arabe (de droite à gauche), anglais, espagnol, néerlandais.

## Les cinq onglets

| Onglet | Ce que voit le copropriétaire | API |
| --- | --- | --- |
| **Mon compte** | Solde et statut (à jour, à payer, en retard), **cercle** de ce qui est payé sur ce qui a été appelé dans l'année, comment payer (montant dû, référence de virement et RIB à copier), historique des appels de fonds | `GET /owner/account` |
| **Dépenses** | Dépenses de l'immeuble sur 12 mois, par mois, avec la facture quand le syndic l'a jointe (les dépenses masquées par le syndic n'apparaissent pas) | `GET /owner/expenses`, `GET /owner/expenses/{id}/invoice` |
| **Annonces** | Annonces publiées pour les copropriétaires (et le conseil syndical s'il en fait partie), dans sa langue ; ouvrir une annonce la marque lue côté syndic | `GET /owner/announcements`, `POST /owner/announcements/{id}/read` |
| **Signaler** | Le type de souci, quelques mots, envoyer : l'incident arrive dans le back-office (canal « app »), puis le suivi de ses signalements. Sans le module Incidents, l'écran renvoie vers les numéros du syndic | `POST /owner/incidents`, `GET /owner/incidents` |
| **Numéros** | Urgences nationales (19, 15, 141, 177) en un geste, puis les contacts de la résidence publiés par le syndic (module Contacts) | `GET /owner/contacts` |

Le **profil** (pastille en haut à droite) montre le lot en lecture seule (étage, tantièmes, surface, annexes : le syndic les tient à jour), la langue et la déconnexion.

## Démarrer en local

1. Lancer l'API locale du dépôt `goby` avec tous les modules :
   ```bash
   cd ../goby/apps/api && GOBY_PLAN=complet npx tsx src/local/server.ts
   ```
2. Lancer l'application :
   ```bash
   npm install
   npm start          # http://localhost:4300
   ```
3. « Découvrir la démo » ouvre le compte d'**Abdel Idrissi**, appartement 16 de la Résidence Signature 3 (à jour). Pour voir un compte en retard, mettre `"user": "amrani"` dans `public/config.json` (appartement 15).

`public/config.json` indique l'URL de l'API et le mode de connexion (`dev` : compte de démonstration envoyé dans l'en-tête `X-Dev-User`). `public/config.example.cognito.json` montre la configuration de production.

## iOS et Android

```bash
npm run ios        # build, copie dans ios/, ouvre Xcode
npm run android    # build, copie dans android/, ouvre Android Studio
```

- **Simulateur iOS** : il atteint l'API locale sur `http://localhost:3000/v1`.
- **Émulateur Android** : mettre `http://10.0.2.2:3000/v1` dans `public/config.json` et lancer avec `CAP_DEV=1 npm run android` (autorise l'API en http pendant le développement).
- **Téléphone réel** : utiliser l'adresse IP du Mac sur le réseau local, ou l'API déployée.
- Identifiant d'application : `ma.goby.app`. Les icônes viennent de `resources/icon.png`.

## Production

- **Connexion** : le jeton Cognito porte `custom:role = coproprietaire`, `custom:buildings = <immeuble>` et `custom:lotId = <lot>` (attribut ajouté dans la pile CDK). L'invitation par le syndic et le code à usage unique (WhatsApp ou e-mail) restent à brancher quand l'inscription Cognito sera ouverte ; en mode `cognito`, l'écran d'accueil l'annonce.
- **CORS** : l'API accepte `capacitor://localhost` (iOS) et `https://localhost` (Android).
- **Hébergement de la PWA** : `npm run build`, puis publier `dist/goby-mobile/browser` (S3 + CloudFront) avec son `config.json`.

## Traductions

Les textes sont dans `scripts/i18n.py` (une ligne par clé, les cinq langues côte à côte). Après modification :

```bash
python3 scripts/i18n.py
```

## Organisation

```
src/app/
  core/      configuration, connexion, appels API, langue, formats (MAD, dates), modèles
  ui/        cercle de progression, états de chargement, logo, message bref
  pages/     accueil, cinq onglets, profil
  shell.ts   en-tête et barre d'onglets
```
