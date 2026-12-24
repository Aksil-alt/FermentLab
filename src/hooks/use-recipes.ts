import { useCallback, useEffect, useMemo, useState } from 'react';

import { supabase } from '@/lib/supabase';
import { useAuthStore, useIsPremium } from '@/stores/auth-store';
import type { Difficulty, Recipe, RecipeContent, RecipeFamily } from '@/types';

export type AccessFilter = 'all' | 'free' | 'premium';

export interface RecipeFilters {
  search: string;
  family: RecipeFamily | null;
  difficulty: Difficulty | null;
  access: AccessFilter;
  favoritesOnly: boolean;
  mineOnly: boolean;
}

export const DEFAULT_FILTERS: RecipeFilters = {
  search: '',
  family: null,
  difficulty: null,
  access: 'all',
  favoritesOnly: false,
  mineOnly: false,
};

/** Une recette est verrouillée si elle est Premium et que l'utilisateur ne l'est pas (sauf s'il en est l'auteur). */
export function isRecipeLocked(recipe: Recipe, isPremium: boolean, userId?: string) {
  return recipe.is_premium && !isPremium && recipe.author_id !== userId;
}

/** Retire les accents pour une recherche tolérante (« kefir » trouve « kéfir »). */
const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function useRecipes(filters: RecipeFilters) {
  const userId = useAuthStore((s) => s.session?.user.id);
  const isPremium = useIsPremium();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [r, f] = await Promise.all([
      supabase.from('recipes').select('*').order('sort_order').order('created_at'),
      userId
        ? supabase.from('recipe_favorites').select('recipe_id').eq('user_id', userId)
        : Promise.resolve({ data: [] as { recipe_id: string }[], error: null }),
    ]);
    setError(r.error ? 'Impossible de charger les recettes.' : null);
    setRecipes((r.data as Recipe[]) ?? []);
    setFavorites(new Set(((f.data as { recipe_id: string }[]) ?? []).map((x) => x.recipe_id)));
    setLoading(false);
  }, [userId]);

  const toggleFavorite = useCallback(
    async (recipeId: string) => {
      if (!userId) return;
      const isFav = favorites.has(recipeId);
      setFavorites((prev) => {
        const next = new Set(prev);
        if (isFav) next.delete(recipeId);
        else next.add(recipeId);
        return next;
      });
      const { error } = isFav
        ? await supabase.from('recipe_favorites').delete().match({ user_id: userId, recipe_id: recipeId })
        : await supabase.from('recipe_favorites').insert({ user_id: userId, recipe_id: recipeId });
      if (error) load(); // annule la mise à jour optimiste
    },
    [favorites, userId, load],
  );

  const filtered = useMemo(() => {
    const q = normalize(filters.search.trim());
    return recipes.filter(
      (r) =>
        (!q || normalize(r.title).includes(q) || normalize(r.description ?? '').includes(q)) &&
        (!filters.family || r.family === filters.family) &&
        (!filters.difficulty || r.difficulty === filters.difficulty) &&
        (filters.access === 'all' || (filters.access === 'premium') === r.is_premium) &&
        (!filters.favoritesOnly || favorites.has(r.id)) &&
        (!filters.mineOnly || r.author_id === userId),
    );
  }, [recipes, filters, favorites, userId]);

  const counts = useMemo(
    () => ({ total: recipes.length, premium: recipes.filter((r) => r.is_premium).length }),
    [recipes],
  );

  return {
    recipes: filtered,
    counts,
    favorites,
    toggleFavorite,
    isLocked: (r: Recipe) => isRecipeLocked(r, isPremium, userId),
    loading,
    error,
    reload: load,
  };
}

/**
 * Charge une recette et, si l'utilisateur y a droit, son contenu.
 * Pour une recette Premium verrouillée, la RLS ne renvoie aucun contenu : `content` reste null.
 */
export function useRecipe(id: string | undefined, refresh = 0) {
  const userId = useAuthStore((s) => s.session?.user.id);
  const isPremium = useIsPremium();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [content, setContent] = useState<RecipeContent | null>(null);
  const [loading, setLoading] = useState(Boolean(id));

  useEffect(() => {
    if (!id) return;
    let alive = true;
    setLoading(true);
    Promise.all([
      supabase.from('recipes').select('*').eq('id', id).maybeSingle(),
      supabase.from('recipe_contents').select('*').eq('recipe_id', id).maybeSingle(),
    ]).then(([r, c]) => {
      if (!alive) return;
      setRecipe((r.data as Recipe | null) ?? null);
      setContent((c.data as RecipeContent | null) ?? null);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
    // isPremium : recharge le contenu juste après un achat.
    // refresh : recharge après une modification.
  }, [id, isPremium, refresh]);

  const locked = recipe ? isRecipeLocked(recipe, isPremium, userId) : false;
  return { recipe, content, locked, loading };
}
