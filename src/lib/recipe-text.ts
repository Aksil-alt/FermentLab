// Conversion entre le contenu structuré d'une recette et un format texte
// simple, éditable au clavier dans le panneau admin (une ligne = un élément,
// champs séparés par « | »).

import type { Ingredient, RecipeStep, Severity, TroubleshootingItem } from '@/types';

const SEP = ' | ';
const SEVERITIES: Severity[] = ['info', 'warning', 'danger'];

const lines = (text: string) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
const parts = (line: string) => line.split('|').map((p) => p.trim());

// Ingrédients : « Nom | quantité »
export const ingredientsToText = (items: Ingredient[]) =>
  items.map((i) => (i.quantity ? `${i.name}${SEP}${i.quantity}` : i.name)).join('\n');
export const textToIngredients = (text: string): Ingredient[] =>
  lines(text).map((l) => {
    const [name, quantity] = parts(l);
    return quantity ? { name, quantity } : { name };
  });

// Étapes : « jour | Titre | Texte »
export const stepsToText = (items: RecipeStep[]) =>
  items.map((s) => [s.day ?? 0, s.title, s.body].join(SEP)).join('\n');
export const textToSteps = (text: string): RecipeStep[] =>
  lines(text).map((l) => {
    const p = parts(l);
    if (p.length >= 3 && /^-?\d+$/.test(p[0])) return { day: Number(p[0]), title: p[1], body: p.slice(2).join(' | ') };
    if (p.length >= 2) return { title: p[0], body: p.slice(1).join(' | ') };
    return { title: p[0], body: '' };
  });

// Astuces : une par ligne
export const tipsToText = (items: string[]) => items.join('\n');
export const textToTips = (text: string) => lines(text);

// Dépannage : « Problème | Cause | Solution | info/warning/danger »
export const troubleshootingToText = (items: TroubleshootingItem[]) =>
  items.map((t) => [t.problem, t.cause, t.solution, t.severity].join(SEP)).join('\n');
export const textToTroubleshooting = (text: string): TroubleshootingItem[] =>
  lines(text).map((l) => {
    const [problem, cause = '', solution = '', sev = 'info'] = parts(l);
    const severity = (SEVERITIES.includes(sev as Severity) ? sev : 'info') as Severity;
    return { problem, cause, solution, severity };
  });

// Matériel : un par ligne
export const textToList = (text: string) => lines(text);
