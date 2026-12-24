// Appels réservés aux administrateurs, sauf l'enregistrement de ses propres recettes. La sécurité est assurée côté base
// (RLS + fonctions qui vérifient is_admin()) : ces appels échouent pour un non-admin.

import type { AdminStats, AdminUser, Recipe, RecipeContent, UserRole } from '@/types';

import { supabase } from './supabase';

export async function getAdminStats(): Promise<AdminStats> {
  const { data, error } = await supabase.rpc('admin_stats');
  if (error) throw new Error('Statistiques indisponibles.');
  return data as AdminStats;
}

export async function listUsers(search: string): Promise<AdminUser[]> {
  const { data, error } = await supabase.rpc('admin_list_users', { search: search.trim() || null });
  if (error) throw new Error('Impossible de charger les utilisateurs.');
  return (data as AdminUser[]) ?? [];
}

/** Premium « à vie » (sans date de fin) ou retrait. Indépendant de RevenueCat. */
export async function setUserPremium(userId: string, premium: boolean) {
  const { error } = await supabase
    .from('profiles')
    .update({ is_premium: premium, premium_expires_at: null })
    .eq('id', userId);
  if (error) throw new Error('Modification impossible.');
}

export async function setUserRole(userId: string, role: UserRole) {
  const { error } = await supabase.from('profiles').update({ role }).eq('id', userId);
  if (error) throw new Error('Modification impossible.');
}

export async function listAllRecipes(): Promise<Recipe[]> {
  const { data, error } = await supabase.from('recipes').select('*').order('sort_order').order('created_at');
  if (error) throw new Error('Impossible de charger les recettes.');
  return (data as Recipe[]) ?? [];
}

export async function getRecipeWithContent(id: string) {
  const [r, c] = await Promise.all([
    supabase.from('recipes').select('*').eq('id', id).single(),
    supabase.from('recipe_contents').select('*').eq('recipe_id', id).maybeSingle(),
  ]);
  if (r.error) throw new Error('Recette introuvable.');
  return { recipe: r.data as Recipe, content: (c.data as RecipeContent | null) ?? null };
}

export type RecipeInput = Omit<Recipe, 'id' | 'created_at' | 'author_id' | 'image_path'>;
export type RecipeContentInput = Omit<RecipeContent, 'recipe_id'>;

export function slugify(title: string) {
  return title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
 * Crée (id = null) ou met à jour une recette et son contenu. Retourne l'id.
 * authorId = null : recette officielle (réservé aux admins par la RLS).
 */
export async function saveRecipe(
  id: string | null,
  meta: RecipeInput,
  content: RecipeContentInput,
  authorId: string | null = null,
) {
  const row = { ...meta, slug: meta.slug || slugify(meta.title) };

  const { data, error } = id
    ? await supabase.from('recipes').update(row).eq('id', id).select('id').single()
    : await supabase.from('recipes').insert({ ...row, author_id: authorId }).select('id').single();
  if (error) {
    if (error.code === '23505') throw new Error('Une recette avec ce slug existe déjà.');
    throw new Error('Enregistrement impossible : ' + error.message);
  }

  const recipeId = (data as { id: string }).id;
  const { error: cErr } = await supabase.from('recipe_contents').upsert({ recipe_id: recipeId, ...content });
  if (cErr) throw new Error('Recette enregistrée, mais pas son contenu : ' + cErr.message);
  return recipeId;
}

export async function deleteRecipe(id: string) {
  const { error } = await supabase.from('recipes').delete().eq('id', id);
  if (error) throw new Error('Suppression impossible.');
}
