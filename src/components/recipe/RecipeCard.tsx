import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Chip';
import { formatDayCount } from '@/lib/dates';
import { CATEGORIES, DIFFICULTY_LABELS } from '@/lib/ferment-catalog';
import type { Recipe } from '@/types';

interface RecipeCardProps {
  recipe: Recipe;
  favorite: boolean;
  onToggleFavorite: () => void;
}

export function RecipeCard({ recipe, favorite, onToggleFavorite }: RecipeCardProps) {
  const cat = CATEGORIES[recipe.category];

  return (
    <Card onPress={() => router.push(`/recipe/${recipe.id}`)} className="mb-3">
      <View className="flex-row items-start gap-4">
        <View className="h-14 w-14 items-center justify-center rounded-2xl bg-linen-200 dark:bg-bark-700">
          <Text className="text-2xl">{cat.emoji}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">{recipe.title}</Text>
          {recipe.summary ? (
            <Text numberOfLines={2} className="mt-1 text-sm leading-5 text-bark-600 dark:text-linen-400">
              {recipe.summary}
            </Text>
          ) : null}
          <View className="mt-3 flex-row flex-wrap gap-2">
            <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} />
            <Badge label={`⏱ ${formatDayCount(recipe.duration_days)}`} />
            {recipe.is_premium ? <Badge label="Premium" tone="premium" /> : null}
            {recipe.author_id ? <Badge label="Communauté" tone="success" /> : null}
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          hitSlop={12}
          onPress={onToggleFavorite}
        >
          <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={22} color={favorite ? '#B8693F' : '#A89C8C'} />
        </Pressable>
      </View>
    </Card>
  );
}
