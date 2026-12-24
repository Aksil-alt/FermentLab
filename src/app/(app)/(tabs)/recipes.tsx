import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PremiumGate } from '@/components/premium/PremiumGate';
import { RecipeCard } from '@/components/recipe/RecipeCard';
import { Chip } from '@/components/ui/Chip';
import { EmptyState, FadeIn } from '@/components/ui/misc';
import { type AccessFilter, DEFAULT_FILTERS, type RecipeFilters, useRecipes } from '@/hooks/use-recipes';
import { useTheme } from '@/hooks/use-theme';
import { DIFFICULTY_LABELS, FAMILY_LABELS } from '@/lib/ferment-catalog';
import { useIsPremium } from '@/stores/auth-store';
import type { Difficulty, Recipe, RecipeFamily } from '@/types';

const ACCESS: { key: AccessFilter; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'free', label: 'Gratuites' },
  { key: 'premium', label: '★ Premium' },
];

export default function Recipes() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const isPremium = useIsPremium();
  const [filters, setFilters] = useState<RecipeFilters>(DEFAULT_FILTERS);
  const [gateFor, setGateFor] = useState<Recipe | null>(null);
  const { recipes, counts, favorites, toggleFavorite, isLocked, loading, error, reload } = useRecipes(filters);

  // Au retour de l'éditeur, la liste doit être à jour.
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const set = (patch: Partial<RecipeFilters>) => setFilters((f) => ({ ...f, ...patch }));
  const hasFilters = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);

  const header = (
    <View>
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <Text className="text-3xl font-bold text-bark-900 dark:text-linen-50">Recettes</Text>
          <Text className="mb-4 mt-1 text-sm text-bark-600 dark:text-linen-400">
            {counts.total} recette{counts.total > 1 ? 's' : ''}, dont {counts.premium} avancées en Premium.
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/recipe/edit')}
          accessibilityRole="button"
          accessibilityLabel="Créer ma recette"
          className="mr-2 mt-1 h-10 w-10 items-center justify-center rounded-full bg-linen-200 dark:bg-bark-800"
        >
          <Ionicons name="add" size={22} color={colors.primary} />
        </Pressable>
        <Pressable
          onPress={() => router.push('/safety')}
          accessibilityLabel="Conseils de sécurité"
          className="mt-1 h-10 w-10 items-center justify-center rounded-full bg-linen-200 dark:bg-bark-800"
        >
          <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
        </Pressable>
      </View>

      <View className="mb-4 flex-row items-center rounded-2xl border border-linen-300 bg-white px-4 dark:border-bark-700 dark:bg-bark-800">
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          value={filters.search}
          onChangeText={(search) => set({ search })}
          placeholder="Rechercher : kombucha, miso…"
          placeholderTextColor={colors.muted}
          className="ml-2 flex-1 py-3.5 text-base text-bark-900 dark:text-linen-50"
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>

      {!isPremium ? (
        <Pressable
          onPress={() => router.push('/premium')}
          className="mb-4 flex-row items-center gap-3 rounded-2xl bg-[#FBEFE6] px-4 py-3 active:opacity-80 dark:bg-[#33241A]"
        >
          <Text className="text-xl">✨</Text>
          <Text className="flex-1 text-sm text-bark-800 dark:text-linen-100">
            Débloquez les {counts.premium} recettes avancées et leurs guides de dépannage.
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.accent} />
        </Pressable>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerClassName="px-5">
        {ACCESS.map((a) => (
          <Chip key={a.key} label={a.label} selected={filters.access === a.key} onPress={() => set({ access: a.key })} />
        ))}
        <Chip label="Favoris" emoji="❤️" selected={filters.favoritesOnly} onPress={() => set({ favoritesOnly: !filters.favoritesOnly })} />
        <Chip label="Mes recettes" emoji="✍️" selected={filters.mineOnly} onPress={() => set({ mineOnly: !filters.mineOnly })} />
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerClassName="px-5">
        {(Object.keys(FAMILY_LABELS) as RecipeFamily[]).map((f) => (
          <Chip
            key={f}
            label={FAMILY_LABELS[f].label}
            emoji={FAMILY_LABELS[f].emoji}
            selected={filters.family === f}
            onPress={() => set({ family: filters.family === f ? null : f })}
          />
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5 mb-3" contentContainerClassName="px-5">
        {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((d) => (
          <Chip
            key={d}
            label={DIFFICULTY_LABELS[d]}
            selected={filters.difficulty === d}
            onPress={() => set({ difficulty: filters.difficulty === d ? null : d })}
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <>
      <FlatList
        className="flex-1 bg-linen-50 dark:bg-bark-950"
        contentContainerClassName="px-5 pb-10"
        contentContainerStyle={{ paddingTop: insets.top + 12 }}
        data={recipes}
        keyExtractor={(r) => r.id}
        ListHeaderComponent={header}
        refreshing={loading}
        onRefresh={reload}
        renderItem={({ item, index }) => {
          const locked = isLocked(item);
          return (
            <FadeIn index={index}>
              <RecipeCard
                recipe={item}
                locked={locked}
                favorite={favorites.has(item.id)}
                onToggleFavorite={() => toggleFavorite(item.id)}
                onPress={() => (locked ? setGateFor(item) : router.push(`/recipe/${item.id}`))}
              />
            </FadeIn>
          );
        }}
        ListEmptyComponent={
          loading ? undefined : (
            <EmptyState
              icon={error ? 'cloud-offline-outline' : 'book-outline'}
              title={error ?? 'Aucune recette trouvée'}
              body={error ? 'Vérifiez votre connexion puis tirez pour recharger.' : 'Essayez d’autres filtres ou une autre recherche.'}
            >
              {hasFilters && !error ? (
                <Chip label="Effacer les filtres" onPress={() => setFilters(DEFAULT_FILTERS)} />
              ) : null}
            </EmptyState>
          )
        }
      />
      <PremiumGate visible={!!gateFor} recipeTitle={gateFor?.title} onClose={() => setGateFor(null)} />
    </>
  );
}
