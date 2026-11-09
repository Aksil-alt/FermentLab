import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RecipeCard } from '@/components/recipe/RecipeCard';
import { Chip } from '@/components/ui/Chip';
import { EmptyState, FadeIn } from '@/components/ui/misc';
import { DEFAULT_FILTERS, type RecipeFilters, useRecipes } from '@/hooks/use-recipes';
import { useTheme } from '@/hooks/use-theme';
import { CATEGORY_LIST, DIFFICULTY_LABELS } from '@/lib/ferment-catalog';
import type { Difficulty } from '@/types';

const DURATIONS = [
  { label: '≤ 2 jours', value: 2 },
  { label: '≤ 1 semaine', value: 7 },
  { label: '≤ 1 mois', value: 30 },
];

export default function Recipes() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [filters, setFilters] = useState<RecipeFilters>(DEFAULT_FILTERS);
  const { recipes, favorites, toggleFavorite, loading, reload } = useRecipes(filters);

  const set = (patch: Partial<RecipeFilters>) => setFilters((f) => ({ ...f, ...patch }));

  const header = (
    <View>
      <Text className="text-3xl font-bold text-bark-900 dark:text-linen-50">Recettes</Text>
      <Text className="mb-4 mt-1 text-sm text-bark-600 dark:text-linen-400">Des bases éprouvées et les créations de la communauté.</Text>

      <View className="mb-4 flex-row items-center rounded-2xl border border-linen-300 bg-white px-4 dark:border-bark-700 dark:bg-bark-800">
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          value={filters.search}
          onChangeText={(search) => set({ search })}
          placeholder="Rechercher une recette"
          placeholderTextColor={colors.muted}
          className="ml-2 flex-1 py-3.5 text-base text-bark-900 dark:text-linen-50"
          returnKeyType="search"
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerClassName="px-5">
        <Chip label="Favoris" emoji="❤️" selected={filters.favoritesOnly} onPress={() => set({ favoritesOnly: !filters.favoritesOnly })} />
        {CATEGORY_LIST.map((c) => (
          <Chip
            key={c.key}
            label={c.label}
            emoji={c.emoji}
            selected={filters.category === c.key}
            onPress={() => set({ category: filters.category === c.key ? null : c.key })}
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
        {DURATIONS.map((d) => (
          <Chip
            key={d.value}
            label={d.label}
            selected={filters.maxDays === d.value}
            onPress={() => set({ maxDays: filters.maxDays === d.value ? null : d.value })}
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <FlatList
      className="flex-1 bg-linen-50 dark:bg-bark-950"
      contentContainerClassName="px-5 pb-10"
      contentContainerStyle={{ paddingTop: insets.top + 12 }}
      data={recipes}
      keyExtractor={(r) => r.id}
      ListHeaderComponent={header}
      refreshing={loading}
      onRefresh={reload}
      renderItem={({ item, index }) => (
        <FadeIn index={index}>
          <RecipeCard recipe={item} favorite={favorites.has(item.id)} onToggleFavorite={() => toggleFavorite(item.id)} />
        </FadeIn>
      )}
      ListEmptyComponent={
        loading ? undefined : (
          <EmptyState icon="book-outline" title="Aucune recette trouvée" body="Essayez d’autres filtres ou une autre recherche." />
        )
      }
    />
  );
}
