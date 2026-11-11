import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge, Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/misc';
import { useTheme } from '@/hooks/use-theme';
import { listAllRecipes } from '@/lib/admin';
import { CATEGORIES, DIFFICULTY_LABELS } from '@/lib/ferment-catalog';
import type { Recipe } from '@/types';

type Filter = 'all' | 'free' | 'premium' | 'hidden' | 'community';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'free', label: 'Gratuites' },
  { key: 'premium', label: 'Premium' },
  { key: 'hidden', label: 'Masquées' },
  { key: 'community', label: 'Communauté' },
];

export default function AdminRecipes() {
  const { colors } = useTheme();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const load = useCallback(async () => {
    setLoading(true);
    setRecipes(await listAllRecipes().catch(() => []));
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes.filter(
      (r) =>
        (!q || r.title.toLowerCase().includes(q) || r.slug.includes(q)) &&
        (filter === 'all' ||
          (filter === 'free' && !r.is_premium) ||
          (filter === 'premium' && r.is_premium) ||
          (filter === 'hidden' && !r.is_public) ||
          (filter === 'community' && r.author_id !== null)),
    );
  }, [recipes, search, filter]);

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={() => router.push('/admin/recipe/new')} hitSlop={10} accessibilityLabel="Nouvelle recette">
              <Text className="text-base font-semibold text-moss-700 dark:text-moss-300">+ Nouvelle</Text>
            </Pressable>
          ),
        }}
      />
      <FlatList
        className="flex-1 bg-linen-50 dark:bg-bark-950"
        contentContainerClassName="px-5 pb-12 pt-2"
        data={visible}
        keyExtractor={(r) => r.id}
        refreshing={loading}
        onRefresh={load}
        ListHeaderComponent={
          <View>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Rechercher par titre ou slug"
              placeholderTextColor={colors.muted}
              className="mb-3 rounded-2xl border border-linen-300 bg-white px-4 py-3.5 text-base text-bark-900 dark:border-bark-700 dark:bg-bark-800 dark:text-linen-50"
            />
            <View className="mb-2 flex-row flex-wrap">
              {FILTERS.map((f) => (
                <Chip key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
              ))}
            </View>
            <Text className="mb-3 text-xs text-bark-600 dark:text-linen-400">{visible.length} recette(s)</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Card onPress={() => router.push(`/admin/recipe/${item.id}`)} className="mb-3">
            <View className="flex-row items-center gap-3">
              <Text className="text-2xl">{CATEGORIES[item.category].emoji}</Text>
              <View className="flex-1">
                <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">{item.title}</Text>
                <Text className="text-xs text-bark-600 dark:text-linen-400">
                  {item.slug} · ordre {item.sort_order}
                </Text>
              </View>
            </View>
            <View className="mt-3 flex-row flex-wrap gap-2">
              <Badge label={item.is_premium ? '★ Premium' : 'Gratuite'} tone={item.is_premium ? 'premium' : 'success'} />
              {!item.is_public ? <Badge label="Masquée" tone="warning" /> : null}
              {item.author_id ? <Badge label="Communauté" /> : null}
              <Badge label={DIFFICULTY_LABELS[item.difficulty]} />
            </View>
          </Card>
        )}
        ListEmptyComponent={
          loading ? undefined : (
            <EmptyState icon="book-outline" title="Aucune recette" body="Créez la première recette officielle.">
              <Button title="Nouvelle recette" icon="add" size="sm" onPress={() => router.push('/admin/recipe/new')} />
            </EmptyState>
          )
        }
      />
    </>
  );
}
