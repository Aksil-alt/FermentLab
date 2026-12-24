# 🫙 FermentLab

Application mobile de suivi de fermentation maison : kombucha, kéfir, kimchi, miso, tempeh, levain, fromages végétaux…
Journal de bord, analyse photo par IA, rappels intelligents, recettes et communauté.

| Communauté | Annonces | Messages | Recettes perso |
|---|---|---|---|
| ![Fil](docs/captures/fil.png) | ![Annonces](docs/captures/annonces.png) | ![Messages](docs/captures/messages.png) | ![Recettes](docs/captures/recettes.png) |

Projet personnel : l'app n'est pas publiée sur les stores. Elle se lance dans le navigateur ou avec Expo Go.

**Stack** : Expo SDK 58 · Expo Router · NativeWind 4 (Tailwind) · Supabase (Auth, Postgres, Storage, Realtime, Edge Functions) · Zustand · OpenAI Vision · RevenueCat.

## Structure

```
FermentLab/
├── src/
│   ├── app/                      # Écrans (Expo Router : 1 fichier = 1 route)
│   │   ├── _layout.tsx           # Racine : thème, session, routes protégées
│   │   ├── onboarding.tsx
│   │   ├── (auth)/               # Connexion / inscription (email + Google)
│   │   └── (app)/                # Zone connectée
│   │       ├── (tabs)/           # Accueil, Recettes, Communauté, Journal, Profil
│   │       ├── fermentation/     # Création, détail, ajout au journal (+ IA)
│   │       ├── recipe/           # Détail, éditeur de recette personnelle
│   │       ├── community/        # Fermentation partagée : j'aime, commentaires
│   │       ├── listing/          # Annonces : dons, échanges, ventes
│   │       ├── messages/         # Messagerie en direct
│   │       ├── profile/edit.tsx
│   │       └── premium.tsx
│   ├── components/               # UI réutilisable (ui/, fermentation/, recipe/, auth/)
│   ├── hooks/                    # use-theme, use-recipes, use-stats, use-signed-url
│   ├── lib/                      # supabase, auth, ai, purchases, notifications, storage…
│   ├── stores/                   # Zustand : auth, fermentations, préférences
│   └── types/                    # Types métier
├── supabase/
│   ├── migrations/               # Schéma SQL complet + RLS + Storage
│   ├── seed.sql                  # Recettes de départ
│   └── functions/
│       ├── analyze-photo/        # OpenAI Vision (clé côté serveur)
│       └── revenuecat-webhook/   # Synchronise le statut Premium
├── global.css · tailwind.config.js · babel.config.js · metro.config.js
└── app.json
```

## Démarrage

### 1. Installer
```bash
npm install
```

### 2. Créer le projet Supabase
1. Créez un projet gratuit sur [supabase.com](https://supabase.com).
2. **SQL Editor** : exécutez tous les fichiers de `supabase/migrations/` dans l'ordre de leur nom, puis `supabase/seed.sql`.
3. Copiez `.env.example` en `.env.local` et renseignez l'URL et la *publishable key* (Project Settings > API).

### 3. Lancer
```bash
npx expo start
```
Scannez le QR code avec **Expo Go** (Android/iOS) ou appuyez sur `w` pour le web.

> Dans Expo Go, tout fonctionne sauf la connexion Google et RevenueCat, qui demandent un *development build* :
> `npx expo run:android` ou `npx eas-cli@latest build --profile development`.

## Fonctions serveur

### Analyse IA des photos (OpenAI Vision)
La clé OpenAI ne doit **jamais** être dans l'app : elle reste dans une Edge Function.
```bash
npx supabase login
npx supabase link --project-ref <ref-du-projet>
npx supabase secrets set OPENAI_API_KEY=sk-...
npx supabase functions deploy analyze-photo
```
Quota : 3 analyses gratuites par mois, illimitées en Premium (fonction SQL `ai_analyses_remaining`).

### Connexion Google
Supabase > Authentication > Providers > Google (identifiants OAuth Google Cloud), puis ajoutez
`fermentlab://auth/callback` dans **Authentication > URL Configuration > Redirect URLs**.

### Premium (Stripe, actuel)
Abonnement mensuel / annuel payé sur Stripe Checkout, activé par webhook.
- Fonctions : `create-checkout`, `customer-portal`, `checkout-return` (redirection vers l'appli), `stripe-webhook`.
- Secrets Supabase : `STRIPE_SECRET_KEY`, `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_YEARLY`, `STRIPE_WEBHOOK_SECRET`.
- Webhook Stripe → `https://<ref>.supabase.co/functions/v1/stripe-webhook`, événements `checkout.session.completed`
  et `customer.subscription.created|updated|deleted`.
- Table `subscriptions` : état de l'abonnement ; `profiles.is_premium` / `premium_expires_at` mis à jour par le webhook.
- Les prix affichés sont dans `src/content/premium.ts` (`PREMIUM_PLANS`).

### Premium (RevenueCat, pour la publication sur les stores)
1. Créez le projet RevenueCat, un *entitlement* `premium` et une *offering* par défaut.
2. Renseignez `EXPO_PUBLIC_REVENUECAT_IOS_KEY` / `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`.
3. Webhook :
   ```bash
   npx supabase secrets set REVENUECAT_WEBHOOK_SECRET=<secret>
   npx supabase functions deploy revenuecat-webhook --no-verify-jwt
   ```
   Dans RevenueCat > Webhooks : URL `https://<ref>.supabase.co/functions/v1/revenuecat-webhook`, en-tête `Authorization: Bearer <secret>`.

Le statut Premium n'est modifiable que par le serveur (trigger `protect_premium_columns`).

## Feuille de route
- [x] Schéma complet (fermentations, journal, analyses IA, recettes, communauté, messagerie, marketplace, commandes)
- [x] Auth email + Google, profil, onboarding
- [x] Accueil, création et détail de fermentation, journal avec photos, timeline
- [x] Analyse IA, rappels intelligents, recettes avec filtres et favoris, statistiques, mode sombre
- [x] Paywall RevenueCat
- [x] Communauté : fil public, j'aime, commentaires
- [x] Messagerie en direct entre membres
- [x] Annonces : dons et échanges pour tous, ventes en Premium (le paiement se règle entre membres)
- [x] Création, modification et partage de recettes personnelles
- [x] Suppression du compte et de toutes ses données depuis le profil

## Scripts
```bash
npm run typecheck   # vérification TypeScript
npx expo-doctor     # diagnostic des dépendances
```

## Site vitrine (`site/`)
Page de présentation statique (HTML/CSS, aucune compilation) : `site/index.html` + `site/confidentialite.html`.
- **Mise en ligne gratuite (Vercel)** : New Project → importer le dépôt GitHub → *Root Directory* = `site` → Framework *Other* → Deploy.
