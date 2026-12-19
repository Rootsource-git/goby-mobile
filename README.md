# Goby · application du copropriétaire

L'application mobile des copropriétaires de [Goby](https://github.com/Rootsource-git/goby), la plateforme de gestion de copropriété au Maroc. Elle se branche sur l'espace copropriétaire de l'API (`/owner/…`) : un compte est rattaché à **un seul lot**, et l'application ne voit que ce lot et son immeuble.

- **Angular 22** (composants autonomes, signaux, sans zone.js), même pile que le back-office.
- **PWA** installable (manifeste, service worker en production, dernier état lisible hors ligne).
- **Capacitor 8** : coques **iOS** et **Android** générées dans `ios/` et `android/`.
- **Cinq langues** : français, arabe (de droite à gauche), anglais, espagnol, néerlandais.

## Écrans (maquettes Figma « Owner / … – Mobile »)

L'interface reprend les maquettes Figma de l'application copropriétaire (page « Mobile » du fichier Goby) : couleurs, typographie Inter, cartes arrondies sur fond doux, carte « héros » en dégradé vert, barre à cinq onglets. Les icônes sont celles de Lucide, la bibliothèque déjà utilisée par le back-office.

| Écran | Ce que voit le copropriétaire | API |
| --- | --- | --- |
| **Accueil** | Mes charges (solde, statut, **cercle** payé sur appelé de l'année, prochaine échéance, Payer), raccourcis Signaler · Documents · Agenda · Contacts, prochain événement, dernier signalement avec sa progression, fonds de réserve | `/owner/account`, `/owner/events`, `/owner/incidents`, `/owner/building` |
| **Mon immeuble · Aperçu** | Fiche de l'immeuble (lots, étages, ascenseurs), fonds de réserve, budget de l'année utilisé, dernière annonce, derniers documents | `/owner/building`, `/owner/announcements`, `/owner/documents` |
| **Mon immeuble · Finances** | Dépenses de l'année face aux charges appelées, « Où va l'argent » par poste du budget, fonds de réserve, dépenses récentes avec factures | `/owner/building`, `/owner/expenses` |
| **Mon immeuble · Documents** | Recherche, filtres par catégorie, nouveautés en avant, téléchargement (l'ouverture compte côté syndic) | `/owner/documents` |
| **Mon immeuble · Annonces** | Non lues encadrées, ouvertes d'un geste et marquées lues | `/owner/announcements` |
| **Paiements** | Prochaine échéance (« Dans N jours », en retard), référence à copier, payé dans l'année, impayés, historique | `/owner/account` |
| **Payer** | Montant, virement (carte « bientôt »), bénéficiaire, RIB et référence à copier, « J'ai effectué le virement » | `POST /owner/payments/declare` |
| **Virement déclaré** | Récapitulatif « en attente de réception » ; le syndic voit la déclaration sur l'appel de fonds | — |
| **Agenda** | Semaine avec les jours marqués, prochains événements | `/owner/events` |
| **Profil** | Identité, mon lot (tenu par le syndic), langue, contacter le syndic, déconnexion | `/owner/me` |
| **Signaler un souci** | Catégorie, parties communes ou logement, description, envoi ; suivi de mes signalements | `/owner/incidents` |
| **Contacts** | Urgences 19 · 15 · 141 · 177, contacts de la résidence, dépannage et services | `/owner/contacts` |
| **Bienvenue** | Invitation, lot rattaché, trois bénéfices, langue | — |

Les modules fermés par le syndic (Incidents, Documents, Agenda, Contacts) ne sont pas appelés : l'écran le dit simplement.

Pas encore repris des maquettes : vérification par code WhatsApp et préférences de la première connexion (en attente de l'inscription Cognito), notifications, détail d'un événement d'assemblée (présence, procuration), aperçu d'un document, modification du profil, photo jointe au signalement, reçus PDF.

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
3. « Commencer » ouvre le compte d'**Abdel Idrissi**, appartement 16 de la Résidence Signature 3 (à jour). Pour voir un compte en retard, mettre `"user": "amrani"` dans `public/config.json` (appartement 15).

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

- **Connexion** (mode `cognito`) : le syndic crée le compte du copropriétaire avec `infra/terraform/scripts/invite-owner.sh` (dépôt `goby`). Cognito envoie par e-mail un mot de passe provisoire. Dans l'application : « J'ai reçu mon invitation : me connecter » (`/connexion`), puis mot de passe personnel (12 caractères, majuscule, minuscule, chiffre, symbole) et double authentification par application d'authentification, comme le back-office. La session dure 90 jours. Le jeton porte `custom:role = coproprietaire`, `custom:buildings = <immeuble>` et `custom:lotId = <lot>`. L'invitation par code à usage unique (WhatsApp ou e-mail, sans mot de passe) reste à venir.
- **Appels à l'API** : sur téléphone (iOS et Android), l'application appelle l'API par **CapacitorHttp**, depuis le code natif, sans CORS. API Gateway refuse l'origine `capacitor://localhost` de la coque iOS. Sur le web (PWA), `fetch` classique : l'API autorise l'origine du site copropriétaires.
- **Hébergement de la PWA** : `npm run build`, puis `infra/terraform/scripts/deploy-site.sh <dev|prod> owners ../goby-mobile/dist/goby-mobile/browser` depuis le dépôt `goby`. Le `config.json` du site est écrit par Terraform. Adresse de développement : https://residents.dev.goby.ma.
- **Coques iOS et Android** : remplacer `public/config.json` par la sortie Terraform `owners_app_config` avant `npm run ios` ou `npm run android`.

## Traductions

Les textes sont dans `scripts/i18n.py` (une ligne par clé, les cinq langues côte à côte). Après modification :

```bash
python3 scripts/i18n.py
```

## Organisation

```
src/app/
  core/      configuration, connexion, appels API, données partagées, langue, formats (MAD, dates), modèles
  ui/        en-tête d'écran, cercle de progression, états de chargement, statuts, message bref
  pages/     un fichier par écran des maquettes
  shell.ts   barre à cinq onglets
```
