import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { PremiumGate } from '@/components/premium/PremiumGate';
import { Troubleshooting } from '@/components/recipe/Troubleshooting';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Chip';
import { EmptyState, SectionHeader, StatTile } from '@/components/ui/misc';
import { Screen } from '@/components/ui/Screen';
import { PREMIUM_PERKS } from '@/content/premium';
import { useRecipe } from '@/hooks/use-recipes';
import { useTheme } from '@/hooks/use-theme';
import { CATEGORIES, DIFFICULTY_LABELS, formatDurationRange } from '@/lib/ferment-catalog';
import { useAuthStore } from '@/stores/auth-store';

export default function RecipeDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const [refresh, setRefresh] = useState(0);
  useFocusEffect(useCallback(() => setRefresh((n) => n + 1), []));
  const { recipe, content, locked, loading } = useRecipe(id, refresh);
  const userId = useAuthStore((s) => s.session?.user.id);
  const [gateOpen, setGateOpen] = useState(false);

  if (!recipe) {
    return (
      <Screen noTopInset className="pt-10">
        <EmptyState
          icon={loading ? 'hourglass-outline' : 'alert-circle-outline'}
          title={loading ? 'Chargement…' : 'Recette introuvable'}
          body={loading ? 'Un instant.' : 'Elle a peut-être été retirée.'}
        />
      </Screen>
    );
  }

  const cat = CATEGORIES[recipe.category];
  const temp = recipe.temp_min_c != null && recipe.temp_max_c != null ? `${recipe.temp_min_c}–${recipe.temp_max_c} °C` : '—';

  return (
    <Screen
      noTopInset
      footer={
        locked ? (
          <Button title="Débloquer avec Premium" icon="star" onPress={() => setGateOpen(true)} />
        ) : (
          <Button
            title="Lancer cette recette"
            icon="leaf"
            onPress={() => router.push({ pathname: '/fermentation/new', params: { recipeId: recipe.id } })}
          />
        )
      }
    >
      <View className="mt-2 h-36 items-center justify-center rounded-[28px] bg-linen-200 dark:bg-bark-800">
        <Text style={{ fontSize: 64 }}>{cat.emoji}</Text>
      </View>

      <View className="mt-5 flex-row flex-wrap gap-2">
        {recipe.is_premium ? <Badge label={locked ? '🔒 Premium' : '★ Premium'} tone="premium" /> : null}
        <Badge label={cat.label} />
        <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} />
      </View>
      <Text className="mt-3 text-3xl font-bold text-bark-900 dark:text-linen-50">{recipe.title}</Text>
      {recipe.description ? (
        <Text className="mt-2 text-base leading-6 text-bark-600 dark:text-linen-300">{recipe.description}</Text>
      ) : null}

      <View className="mt-5 flex-row gap-3">
        <StatTile label="Durée" value={formatDurationRange(recipe.duration_min_days, recipe.duration_max_days)} />
        <StatTile label="Température" value={temp} />
      </View>
      <View className="mt-3 flex-row gap-3">
        <StatTile label="Quantité" value={recipe.yield ?? '—'} />
        <StatTile label="Réussite" value={recipe.success_rate != null ? `${recipe.success_rate} %` : '—'} hint="en suivant la fiche" />
      </View>

      {recipe.author_id === userId ? (
        <Button
          title="Modifier ma recette"
          icon="create-outline"
          variant="secondary"
          className="mt-5"
          onPress={() => router.push({ pathname: '/recipe/edit', params: { id: recipe.id } })}
        />
      ) : null}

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

      {locked || !content ? (
        // Aperçu verrouillé : le contenu n'a pas été envoyé par le serveur.
        <Card className="mt-7 border-clay-300 bg-[#FBEFE6] dark:border-clay-600 dark:bg-[#33241A]">
          <View className="flex-row items-center gap-2">
            <Ionicons name="lock-closed" size={18} color={colors.accent} />
            <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">Contenu réservé à Premium</Text>
          </View>
          <Text className="mt-2 text-sm leading-5 text-bark-700 dark:text-linen-200">
            Ingrédients au gramme près, étapes détaillées, astuces de pro et guide de dépannage complet.
          </Text>
          <View className="mt-4 gap-2">
            {PREMIUM_PERKS.slice(0, 3).map((p) => (
              <View key={p.title} className="flex-row items-center gap-2">
                <Ionicons name={p.icon} size={16} color={colors.primary} />
                <Text className="text-sm text-bark-800 dark:text-linen-100">{p.title}</Text>
              </View>
            ))}
          </View>
        </Card>
      ) : (
        <>
          <SectionHeader title="Ingrédients" />
          <Card className="py-2">
            {content.ingredients.map((ing, i) => (
              <View key={i} className={`flex-row justify-between gap-4 py-2 ${i ? 'border-t border-linen-200 dark:border-bark-700' : ''}`}>
                <Text className="flex-1 text-base text-bark-800 dark:text-linen-100">{ing.name}</Text>
                <Text className="max-w-[45%] text-right text-base text-bark-600 dark:text-linen-400">{ing.quantity}</Text>
              </View>
            ))}
          </Card>

          <SectionHeader title="Étapes" />
          {content.steps.map((step, i) => (
            <View key={i} className="mb-5 flex-row">
              <View className="mr-4 h-8 w-8 items-center justify-center rounded-full bg-moss-600 dark:bg-moss-300">
                <Text className="font-bold text-linen-50 dark:text-bark-900">{i + 1}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">
                  {step.title}
                  {step.day && step.day > 0 ? (
                    <Text className="font-normal text-bark-600 dark:text-linen-400">  · jour {step.day}</Text>
                  ) : null}
                </Text>
                <Text className="mt-1 text-base leading-6 text-bark-700 dark:text-linen-200">{step.body}</Text>
              </View>
            </View>
          ))}

          {content.tips.length ? (
            <>
              <SectionHeader title="Astuces" />
              <Card className="gap-3 border-moss-200 bg-moss-50 dark:border-moss-800 dark:bg-moss-900/40">
                {content.tips.map((tip) => (
                  <Text key={tip} className="text-sm leading-5 text-bark-800 dark:text-linen-100">
                    💡 {tip}
                  </Text>
                ))}
              </Card>
            </>
          ) : null}

          {content.troubleshooting.length ? (
            <>
              <SectionHeader title="Dépannage" />
              <Troubleshooting items={content.troubleshooting} />
            </>
          ) : null}
        </>
      )}

      <Pressable onPress={() => router.push('/safety')} className="mt-6 flex-row items-center gap-2 self-center py-2 active:opacity-60">
        <Ionicons name="shield-checkmark-outline" size={16} color={colors.primary} />
        <Text className="text-sm font-semibold text-moss-700 dark:text-moss-300">Conseils généraux de sécurité</Text>
      </Pressable>

      <PremiumGate visible={gateOpen} recipeTitle={recipe.title} onClose={() => setGateOpen(false)} />
    </Screen>
  );
}
