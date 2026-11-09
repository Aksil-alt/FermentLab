import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Chip';
import { EmptyState, SectionHeader, StatTile } from '@/components/ui/misc';
import { Screen } from '@/components/ui/Screen';
import { useRecipe } from '@/hooks/use-recipes';
import { formatDayCount } from '@/lib/dates';
import { CATEGORIES, DIFFICULTY_LABELS } from '@/lib/ferment-catalog';

export default function RecipeDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { recipe, loading } = useRecipe(id);

  if (!recipe) {
    return (
      <Screen noTopInset className="pt-10">
        <EmptyState
          icon={loading ? 'hourglass-outline' : 'lock-closed-outline'}
          title={loading ? 'Chargement…' : 'Recette indisponible'}
          body={loading ? 'Un instant.' : 'Cette recette est peut-être réservée aux membres Premium.'}
        >
          {!loading ? <Button title="Découvrir Premium" icon="star" onPress={() => router.push('/premium')} /> : null}
        </EmptyState>
      </Screen>
    );
  }

  const cat = CATEGORIES[recipe.category];

  return (
    <Screen
      noTopInset
      footer={
        <Button
          title="Lancer cette recette"
          icon="leaf"
          onPress={() => router.push({ pathname: '/fermentation/new', params: { recipeId: recipe.id } })}
        />
      }
    >
      <View className="mt-2 h-36 items-center justify-center rounded-[28px] bg-linen-200 dark:bg-bark-800">
        <Text style={{ fontSize: 64 }}>{cat.emoji}</Text>
      </View>

      <View className="mt-5 flex-row flex-wrap gap-2">
        <Badge label={cat.label} />
        <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} />
        {recipe.is_premium ? <Badge label="Premium" tone="premium" /> : null}
      </View>
      <Text className="mt-3 text-3xl font-bold text-bark-900 dark:text-linen-50">{recipe.title}</Text>
      {recipe.summary ? <Text className="mt-2 text-base leading-6 text-bark-600 dark:text-linen-300">{recipe.summary}</Text> : null}

      <View className="mt-5 flex-row gap-3">
        <StatTile label="Durée" value={formatDayCount(recipe.duration_days)} />
        <StatTile label="Préparation" value={recipe.prep_minutes ? `${recipe.prep_minutes} min` : '—'} />
        <StatTile label="Temp." value={recipe.temp_min_c ? `${recipe.temp_min_c}–${recipe.temp_max_c}°` : '—'} />
      </View>

      <SectionHeader title="Ingrédients" />
      <View className="rounded-3xl border border-linen-300 bg-white p-4 dark:border-bark-700 dark:bg-bark-800">
        {recipe.ingredients.map((ing, i) => (
          <View key={i} className={`flex-row justify-between py-2 ${i ? 'border-t border-linen-200 dark:border-bark-700' : ''}`}>
            <Text className="flex-1 text-base text-bark-800 dark:text-linen-100">{ing.name}</Text>
            <Text className="text-base text-bark-600 dark:text-linen-400">{ing.quantity}</Text>
          </View>
        ))}
      </View>

      {recipe.equipment.length ? (
        <>
          <SectionHeader title="Matériel" />
          {recipe.equipment.map((e) => (
            <Text key={e} className="mb-1.5 text-base text-bark-800 dark:text-linen-100">
              •  {e}
            </Text>
          ))}
        </>
      ) : null}

      <SectionHeader title="Étapes" />
      {recipe.steps.map((step, i) => (
        <View key={i} className="mb-4 flex-row">
          <View className="mr-4 h-8 w-8 items-center justify-center rounded-full bg-moss-600 dark:bg-moss-300">
            <Text className="font-bold text-linen-50 dark:text-bark-900">{i + 1}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">
              {step.title}
              {step.day ? <Text className="font-normal text-bark-600 dark:text-linen-400">  · jour {step.day}</Text> : null}
            </Text>
            <Text className="mt-1 text-base leading-6 text-bark-700 dark:text-linen-200">{step.body}</Text>
          </View>
        </View>
      ))}
    </Screen>
  );
}
