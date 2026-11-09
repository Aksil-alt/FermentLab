import type { Severity } from '@/types';

export interface SafetySection {
  title: string;
  emoji: string;
  items: { text: string; severity?: Severity }[];
}

/** Conseils généraux de sécurité, affichés dans l'écran « Sécurité » et liés depuis chaque recette. */
export const SAFETY_SECTIONS: SafetySection[] = [
  {
    title: 'Hygiène',
    emoji: '🧼',
    items: [
      { text: 'Lavez vos mains et votre matériel à l’eau chaude savonneuse, puis rincez bien : les résidus de savon gênent la fermentation.' },
      { text: 'Utilisez du verre, de l’inox, du grès émaillé ou du plastique alimentaire. Évitez l’aluminium, le cuivre, le laiton et les céramiques non alimentaires avec les préparations acides.' },
      { text: 'Pour le tempeh, le miso et les fromages, désinfectez le matériel à l’eau bouillante ou à l’alcool alimentaire.' },
    ],
  },
  {
    title: 'Sel et acidité',
    emoji: '🧂',
    items: [
      { text: 'Lactofermentation de légumes : 2 à 3 % de sel sur le poids total (légumes + eau). Pesez-le, ne le mesurez pas à la cuillère.' },
      { text: 'Utilisez un sel sans iode ni antiagglomérant.' },
      { text: 'Une fermentation réussie est acide : pH 4,6 ou moins pour les légumes, 3,5 ou moins pour le kombucha. Des bandelettes pH coûtent quelques euros.', severity: 'info' },
      { text: 'Démarrez toujours un kombucha avec au moins 10 % de kombucha mûr pour l’acidifier immédiatement.', severity: 'warning' },
    ],
  },
  {
    title: 'Levure kahm ou moisissure ?',
    emoji: '🔍',
    items: [
      { text: 'Levure kahm : film blanc ou crème, plat, ridé, parfois avec des bulles. Sans danger, à retirer.', severity: 'info' },
      { text: 'Moisissure : taches rondes, duveteuses, en relief, colorées (vert, bleu, noir, rose, orange).', severity: 'danger' },
      { text: 'Sur des légumes, un kimchi ou une boisson, une moisissure duveteuse signifie qu’il faut tout jeter. Seuls le miso et les fromages affinés (très salés ou à croûte) peuvent parfois être grattés.', severity: 'danger' },
    ],
  },
  {
    title: 'Signes qui doivent alerter',
    emoji: '⚠️',
    items: [
      { text: 'Odeur putride, de pourriture ou d’égout (différente de l’odeur forte mais acide d’une bonne fermentation).', severity: 'danger' },
      { text: 'Texture visqueuse et filante accompagnée d’une mauvaise odeur.', severity: 'danger' },
      { text: 'Couvercle bombé sur un bocal qui n’est plus censé fermenter (stocké au frais depuis longtemps).', severity: 'danger' },
      { text: 'En cas de doute, ne goûtez pas. Jetez.', severity: 'danger' },
    ],
  },
  {
    title: 'Bouteilles sous pression',
    emoji: '🍾',
    items: [
      { text: 'Pour une seconde fermentation, utilisez uniquement des bouteilles prévues pour la pression (bouchon mécanique ou bière), jamais de verre décoratif.', severity: 'warning' },
      { text: 'Gardez une bouteille témoin en plastique : quand elle est dure, mettez tout au réfrigérateur.' },
      { text: 'Ouvrez les bouteilles bien froides, au-dessus d’un évier, en les dirigeant loin du visage.', severity: 'warning' },
    ],
  },
  {
    title: 'Personnes fragiles',
    emoji: '🩺',
    items: [
      { text: 'Femmes enceintes, jeunes enfants et personnes immunodéprimées : demandez l’avis d’un médecin avant de consommer des fermentations maison, surtout non pasteurisées.' },
      { text: 'Le kombucha et le kéfir d’eau contiennent un peu d’alcool (souvent moins de 1 %, davantage après une longue seconde fermentation).' },
    ],
  },
];
