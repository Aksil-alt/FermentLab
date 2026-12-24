import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Limite gratuite d'analyses photo par mois (doit rester alignée sur ai_analyses_remaining en SQL). */
export const FREE_AI_ANALYSES_PER_MONTH = 3;

export const PREMIUM_PERKS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'book', title: 'Toutes les recettes avancées', body: 'Kimchi baechu, miso, tempeh, brassage continu… des fiches complètes, testées et détaillées.' },
  { icon: 'sparkles', title: 'Analyse photo IA illimitée', body: `Au lieu de ${FREE_AI_ANALYSES_PER_MONTH} par mois : faites vérifier chaque bocal, à chaque étape.` },
  { icon: 'medkit', title: 'Guides de dépannage détaillés', body: 'Pour chaque recette, les problèmes courants, leurs causes et les solutions concrètes.' },
  { icon: 'stats-chart', title: 'Statistiques avancées', body: 'Réussite par type de fermentation, tendances de température et prédictions de fin.' },
  { icon: 'storefront', title: 'Vendre dans les annonces', body: 'Proposez vos kits, bocaux et souches à la vente. Les dons et échanges restent ouverts à tous.' },
  { icon: 'calendar', title: 'Nouveau contenu chaque mois', body: 'Recettes de saison et guides exclusifs ajoutés régulièrement.' },
];

/** Prix affichés : doivent correspondre aux prix Stripe (STRIPE_PRICE_MONTHLY / YEARLY). */
export const PREMIUM_PLANS = [
  { key: 'yearly' as const, title: 'Annuel', price: '29,99 €', period: 'par an', hint: 'Soit 2,50 € par mois · 2 mois offerts', badge: 'Meilleure offre' },
  { key: 'monthly' as const, title: 'Mensuel', price: '3,99 €', period: 'par mois', hint: 'Sans engagement, résiliable à tout moment', badge: null },
];

export const PREMIUM_GATE_COPY = {
  title: 'Recette réservée à Premium',
  body: 'Cette fiche fait partie des recettes avancées, avec ses étapes détaillées, ses astuces de pro et son guide de dépannage.',
  cta: 'Passer Premium',
  later: 'Plus tard',
};
