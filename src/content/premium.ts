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
  { icon: 'storefront', title: 'Vendre sur la marketplace', body: 'Proposez vos starters, SCOBY, grains de kéfir et kits aux autres fermenteurs.' },
  { icon: 'calendar', title: 'Nouveau contenu chaque mois', body: 'Recettes de saison et guides exclusifs ajoutés régulièrement.' },
];

export const PREMIUM_GATE_COPY = {
  title: 'Recette réservée à Premium',
  body: 'Cette fiche fait partie des recettes avancées, avec ses étapes détaillées, ses astuces de pro et son guide de dépannage.',
  cta: 'Passer Premium',
  later: 'Plus tard',
};
