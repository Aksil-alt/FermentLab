import { useCallback, useEffect, useMemo, useState } from 'react';

import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth-store';
import type { Difficulty, FermentCategory, Recipe } from '@/types';

export interface RecipeFilters {
  search: string;
  category: FermentCategory | null;
  difficulty: Difficulty | null;
  maxDays: number | null;
  favoritesOnly: boolean;
}

export const DEFAULT_FILTERS: RecipeFilters = {
  search: '',
  category: null,
  difficulty: null,
  maxDays: null,
  favoritesOnly: false,
};

export function useRecipes(filters: RecipeFilters) {
  const userId = useAuthStore((s) => s.session?.user.id);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [r, f] = await Promise.all([
      supabase.from('recipes').select('*').order('created_at', { ascending: true }),
      userId ? supabase.from('recipe_favorites').select('recipe_id').eq('user_id', userId) : Promise.resolve({ data: [] }),
    ]);
    setRecipes((r.data as Recipe[]) ?? []);
    setFavorites(new Set(((f.data as { recipe_id: string }[]) ?? []).map((x) => x.recipe_id)));
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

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
      const query = isFav
        ? supabase.from('recipe_favorites').delete().match({ user_id: userId, recipe_id: recipeId })
        : supabase.from('recipe_favorites').insert({ user_id: userId, recipe_id: recipeId });
      const { error } = await query;
      if (error) load(); // annule l'optimisme en rechargeant
    },
    [favorites, userId, load],
  );

  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return recipes.filter(
      (r) =>
        (!q || r.title.toLowerCase().includes(q) || r.summary?.toLowerCase().includes(q)) &&
        (!filters.category || r.category === filters.category) &&
        (!filters.difficulty || r.difficulty === filters.difficulty) &&
        (!filters.maxDays || r.duration_days <= filters.maxDays) &&
        (!filters.favoritesOnly || favorites.has(r.id)),
    );
  }, [recipes, filters, favorites]);

  return { recipes: filtered, favorites, toggleFavorite, loading, reload: load };
}

export function useRecipe(id: string | undefined) {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    supabase
      .from('recipes')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        setRecipe(data as Recipe | null);
        setLoading(false);
      });
  }, [id]);

  return { recipe, loading };
}
