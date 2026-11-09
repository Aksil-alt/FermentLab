import type { Difficulty, FermentCategory, FermentationStatus, RecipeFamily, UserLevel } from '@/types';

export interface CategoryInfo {
  label: string;
  emoji: string;
  /** Durée typique, utilisée pour estimer la date de fin. */
  defaultDays: number;
  tempRange: [number, number];
  /** Rappels intelligents : décalage en heures depuis le début + message. */
  reminders: { afterHours: number; title: string; body: string }[];
}

export const CATEGORIES: Record<FermentCategory, CategoryInfo> = {
  kombucha: {
    label: 'Kombucha', emoji: '🫖', defaultDays: 10, tempRange: [22, 26],
    reminders: [
      { afterHours: 24 * 3, title: 'Coup d’œil au SCOBY', body: 'Un nouveau voile devrait commencer à se former en surface.' },
      { afterHours: 24 * 7, title: 'C’est l’heure de goûter', body: 'Prélevez un peu de kombucha : l’équilibre sucré/acide vous convient ?' },
      { afterHours: 24 * 10, title: 'Mise en bouteille', body: 'Gardez 10 % pour la prochaine fournée et embouteillez le reste.' },
    ],
  },
  kefir_eau: {
    label: 'Kéfir de fruits', emoji: '🍋', defaultDays: 2, tempRange: [20, 25],
    reminders: [
      { afterHours: 24, title: 'Le fruit remonte ?', body: 'Quand la figue flotte, votre kéfir est presque prêt.' },
      { afterHours: 48, title: 'Filtrer le kéfir', body: 'Filtrez, embouteillez et relancez vos grains.' },
    ],
  },
  kefir_lait: {
    label: 'Kéfir de lait', emoji: '🥛', defaultDays: 1, tempRange: [20, 24],
    reminders: [{ afterHours: 24, title: 'Filtrer le kéfir de lait', body: 'Le lait doit être épaissi et légèrement acidulé.' }],
  },
  kimchi: {
    label: 'Kimchi', emoji: '🌶️', defaultDays: 5, tempRange: [18, 22],
    reminders: [
      { afterHours: 24, title: 'Tasser le kimchi', body: 'Appuyez pour garder les légumes sous la saumure et libérer le gaz.' },
      { afterHours: 24 * 3, title: 'Goûter le kimchi', body: 'Assez acidulé ? Direction le réfrigérateur.' },
    ],
  },
  choucroute: {
    label: 'Choucroute', emoji: '🥬', defaultDays: 21, tempRange: [18, 22],
    reminders: [
      { afterHours: 24 * 2, title: 'Vérifier la saumure', body: 'Le chou doit rester immergé. Ajoutez de la saumure à 2 % si besoin.' },
      { afterHours: 24 * 14, title: 'Premier goût', body: 'Goûtez votre choucroute : prolongez si vous la voulez plus acide.' },
    ],
  },
  legumes_lactofermentes: {
    label: 'Légumes lactofermentés', emoji: '🥕', defaultDays: 7, tempRange: [18, 22],
    reminders: [{ afterHours: 24 * 3, title: 'Contrôle du bocal', body: 'Des bulles et une saumure trouble sont bon signe.' }],
  },
  miso: {
    label: 'Miso', emoji: '🫘', defaultDays: 180, tempRange: [15, 25],
    reminders: [
      { afterHours: 24 * 30, title: 'Contrôle mensuel du miso', body: 'Vérifiez la surface : un peu de tamari est normal, la moisissure se retire.' },
      { afterHours: 24 * 90, title: 'Mi-parcours', body: 'Votre miso a 3 mois : goûtez une pointe de couteau.' },
    ],
  },
  tempeh: {
    label: 'Tempeh', emoji: '🟫', defaultDays: 2, tempRange: [30, 32],
    reminders: [
      { afterHours: 12, title: 'Température du tempeh', body: 'La fermentation chauffe : vérifiez que l’incubateur ne dépasse pas 32 °C.' },
      { afterHours: 30, title: 'Tempeh prêt ?', body: 'Un mycélium blanc et compact doit lier les grains.' },
    ],
  },
  levain: {
    label: 'Levain', emoji: '🍞', defaultDays: 7, tempRange: [22, 26],
    reminders: [{ afterHours: 24, title: 'Rafraîchir le levain', body: 'Retirez la moitié et nourrissez avec farine + eau à poids égal.' }],
  },
  fromage_vegetal: {
    label: 'Fromage végétal', emoji: '🧀', defaultDays: 21, tempRange: [10, 14],
    reminders: [
      { afterHours: 24 * 2, title: 'Retourner les fromages', body: 'Retournez-les pour un affinage homogène.' },
      { afterHours: 24 * 7, title: 'Contrôle de la croûte', body: 'Une croûte blanche uniforme est attendue.' },
    ],
  },
  vinaigre: {
    label: 'Vinaigre', emoji: '🍎', defaultDays: 30, tempRange: [22, 28],
    reminders: [{ afterHours: 24 * 14, title: 'Mère de vinaigre', body: 'Une mère doit se former en surface : ne remuez pas.' }],
  },
  hydromel: {
    label: 'Hydromel', emoji: '🍯', defaultDays: 30, tempRange: [18, 22],
    reminders: [{ afterHours: 24 * 7, title: 'Activité du barboteur', body: 'Les bulles ralentissent ? Notez la densité si vous la mesurez.' }],
  },
  autre: {
    label: 'Autre', emoji: '🧪', defaultDays: 7, tempRange: [18, 24],
    reminders: [{ afterHours: 24 * 3, title: 'Point sur votre fermentation', body: 'Ajoutez une observation ou une photo à votre journal.' }],
  },
};

export const CATEGORY_LIST = Object.entries(CATEGORIES).map(([key, info]) => ({
  key: key as FermentCategory,
  ...info,
}));

export const STATUS_LABELS: Record<FermentationStatus, string> = {
  en_cours: 'En cours',
  reussie: 'Réussie',
  ratee: 'Ratée',
  abandonnee: 'Abandonnée',
};

export const LEVEL_LABELS: Record<UserLevel, string> = {
  debutant: 'Débutant',
  intermediaire: 'Intermédiaire',
  expert: 'Expert',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  debutant: 'Débutant',
  intermediaire: 'Intermédiaire',
  avance: 'Avancé',
};

export const FAMILY_LABELS: Record<RecipeFamily, { label: string; emoji: string }> = {
  boisson: { label: 'Boissons', emoji: '🥤' },
  legume: { label: 'Légumes', emoji: '🥬' },
  laitier: { label: 'Laitiers', emoji: '🧀' },
  autre: { label: 'Autres', emoji: '🫘' },
};

/** « 7 à 12 jours », « 2 jours », « 4 à 8 semaines »… */
export function formatDurationRange(min: number, max: number) {
  const unit = (n: number) => (n >= 28 && n % 7 === 0 ? { n: n / 7, u: 'semaine' } : { n, u: 'jour' });
  const a = unit(min);
  const b = unit(max);
  const plural = (n: number, u: string) => (n > 1 ? `${u}s` : u);
  if (min === max) return `${a.n} ${plural(a.n, a.u)}`;
  if (a.u === b.u) return `${a.n} à ${b.n} ${plural(b.n, b.u)}`;
  return `${min} à ${max} jours`;
}
