import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Chip';
import { useTheme } from '@/hooks/use-theme';
import { CATEGORIES, DIFFICULTY_LABELS, formatDurationRange } from '@/lib/ferment-catalog';
import type { Recipe } from '@/types';

interface RecipeCardProps {
  recipe: Recipe;
  favorite: boolean;
  locked: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
}

export function RecipeCard({ recipe, favorite, locked, onPress, onToggleFavorite }: RecipeCardProps) {
  const { colors } = useTheme();
  const cat = CATEGORIES[recipe.category];

  return (
    <Card onPress={onPress} className={`mb-3 ${locked ? 'border-clay-300 dark:border-clay-600' : ''}`}>
      <View className="flex-row items-start gap-4">
        <View className="h-14 w-14 items-center justify-center rounded-2xl bg-linen-200 dark:bg-bark-700">
          <Text className={`text-2xl ${locked ? 'opacity-50' : ''}`}>{cat.emoji}</Text>
          {locked ? (
            <View className="absolute -bottom-1 -right-1 h-6 w-6 items-center justify-center rounded-full bg-clay-400">
              <Ionicons name="lock-closed" size={12} color="#fff" />
            </View>
          ) : null}
        </View>

        <View className="flex-1">
          <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">{recipe.title}</Text>
          {recipe.description ? (
            <Text numberOfLines={2} className="mt-1 text-sm leading-5 text-bark-600 dark:text-linen-400">
              {recipe.description}
            </Text>
          ) : null}
          <View className="mt-3 flex-row flex-wrap gap-2">
            {recipe.is_premium ? <Badge label={locked ? '🔒 Premium' : '★ Premium'} tone="premium" /> : null}
            <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} />
            <Badge label={`⏱ ${formatDurationRange(recipe.duration_min_days, recipe.duration_max_days)}`} />
            {recipe.author_id ? <Badge label="Communauté" tone="success" /> : null}
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          hitSlop={12}
          onPress={onToggleFavorite}
        >
          <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={22} color={favorite ? colors.accent : colors.muted} />
        </Pressable>
      </View>
    </Card>
  );
}
