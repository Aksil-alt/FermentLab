import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { useRecipe } from '@/hooks/use-recipes';
import { useTheme } from '@/hooks/use-theme';
import { addDays, formatDate } from '@/lib/dates';
import { CATEGORIES, CATEGORY_LIST } from '@/lib/ferment-catalog';
import { pickImage } from '@/lib/storage';
import { useFermentationStore } from '@/stores/fermentation-store';
import type { FermentCategory, Ingredient } from '@/types';
import { showAlert } from '@/lib/alert';

const START_OPTIONS = [
  { label: 'Aujourd’hui', daysAgo: 0 },
  { label: 'Hier', daysAgo: 1 },
  { label: 'Il y a 2 jours', daysAgo: 2 },
  { label: 'Il y a 3 jours', daysAgo: 3 },
];

export default function NewFermentation() {
  const { colors } = useTheme();
  const { recipeId } = useLocalSearchParams<{ recipeId?: string }>();
  const { recipe, content } = useRecipe(recipeId);
  const create = useFermentationStore((s) => s.create);

  const [category, setCategory] = useState<FermentCategory | null>(null);
  const [title, setTitle] = useState('');
  const [daysAgo, setDaysAgo] = useState(0);
  const [durationDays, setDurationDays] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([{ name: '', quantity: '' }]);
  const [vessel, setVessel] = useState('');
  const [notes, setNotes] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [cover, setCover] = useState<{ uri: string; mimeType?: string | null } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pré-remplissage depuis une recette.
  useEffect(() => {
    if (!recipe) return;
    setCategory(recipe.category);
    setTitle(recipe.title);
    setDurationDays(String(recipe.duration_max_days));
    if (content?.ingredients.length) setIngredients(content.ingredients);
  }, [recipe, content]);

  const duration = Number(durationDays) || (category ? CATEGORIES[category].defaultDays : 0);
  const startedAt = addDays(new Date(), -daysAgo);

  function updateIngredient(i: number, patch: Partial<Ingredient>) {
    setIngredients((list) => list.map((ing, idx) => (idx === i ? { ...ing, ...patch } : ing)));
  }

  async function addCover() {
    const asset = await pickImage('library');
    if (asset) setCover({ uri: asset.uri, mimeType: asset.mimeType });
  }

  async function submit() {
    if (!category) return setError('Choisissez un type de fermentation.');
    if (!title.trim()) return setError('Donnez un nom à votre fermentation.');
    setError(null);
    setSaving(true);
    try {
      const f = await create(
        {
          title: title.trim(),
          category,
          started_at: startedAt.toISOString(),
          expected_end_at: addDays(startedAt, duration).toISOString(),
          ingredients: ingredients.filter((i) => i.name.trim()),
          vessel: vessel.trim() || null,
          notes: notes.trim() || null,
          is_public: isPublic,
          recipe_id: recipe?.id ?? null,
        },
        cover ?? undefined,
      );
      router.replace(`/fermentation/${f.id}`);
    } catch (e) {
      showAlert('Oups', (e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen noTopInset className="pt-4" footer={<Button title="Lancer la fermentation" icon="leaf" onPress={submit} loading={saving} />}>
      <Text className="mb-3 text-sm font-medium text-bark-700 dark:text-linen-200">Type de fermentation</Text>
      <View className="mb-4 flex-row flex-wrap">
        {CATEGORY_LIST.map((c) => (
          <Chip
            key={c.key}
            label={c.label}
            emoji={c.emoji}
            selected={category === c.key}
            onPress={() => {
              setCategory(c.key);
              if (!title) setTitle(`${c.label} #1`);
            }}
          />
        ))}
      </View>

      <TextField label="Nom" value={title} onChangeText={setTitle} placeholder="Ex. Kombucha gingembre" maxLength={120} />

      <Text className="mb-2 text-sm font-medium text-bark-700 dark:text-linen-200">Début</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
        {START_OPTIONS.map((o) => (
          <Chip key={o.label} label={o.label} selected={daysAgo === o.daysAgo} onPress={() => setDaysAgo(o.daysAgo)} />
        ))}
      </ScrollView>

      <TextField
        label="Durée prévue"
        value={durationDays}
        onChangeText={(t) => setDurationDays(t.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        placeholder={category ? String(CATEGORIES[category].defaultDays) : '7'}
        suffix="jours"
        hint={duration ? `Fin estimée le ${formatDate(addDays(startedAt, duration))}` : undefined}
      />

      <Text className="mb-2 text-sm font-medium text-bark-700 dark:text-linen-200">Ingrédients</Text>
      {ingredients.map((ing, i) => (
        <View key={i} className="mb-2 flex-row items-center gap-2">
          <View className="flex-[2]">
            <TextField value={ing.name} onChangeText={(t) => updateIngredient(i, { name: t })} placeholder="Ingrédient" />
          </View>
          <View className="flex-1">
            <TextField value={ing.quantity ?? ''} onChangeText={(t) => updateIngredient(i, { quantity: t })} placeholder="Qté" />
          </View>
          {ingredients.length > 1 ? (
            <Pressable
              className="mb-4"
              hitSlop={8}
              accessibilityLabel="Retirer l’ingrédient"
              onPress={() => setIngredients((l) => l.filter((_, idx) => idx !== i))}
            >
              <Ionicons name="close-circle" size={22} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
      ))}
      <Button
        title="Ajouter un ingrédient"
        icon="add"
        variant="ghost"
        size="sm"
        className="mb-4 self-start"
        onPress={() => setIngredients((l) => [...l, { name: '', quantity: '' }])}
      />

      <TextField label="Contenant" value={vessel} onChangeText={setVessel} placeholder="Ex. Bocal 2 L avec joint" />
      <TextField label="Notes" value={notes} onChangeText={setNotes} multiline placeholder="Origine du SCOBY, idées, variantes…" />

      <Text className="mb-2 text-sm font-medium text-bark-700 dark:text-linen-200">Photo de départ</Text>
      <Pressable
        onPress={addCover}
        className="mb-5 h-40 items-center justify-center overflow-hidden rounded-3xl border border-dashed border-linen-400 bg-white dark:border-bark-600 dark:bg-bark-800"
      >
        {cover ? (
          <Image source={{ uri: cover.uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
        ) : (
          <>
            <Ionicons name="camera-outline" size={28} color={colors.muted} />
            <Text className="mt-2 text-sm text-bark-600 dark:text-linen-400">Ajouter une photo</Text>
          </>
        )}
      </Pressable>

      <View className="mb-2 flex-row items-center justify-between rounded-2xl bg-white p-4 dark:bg-bark-800">
        <View className="flex-1 pr-4">
          <Text className="text-base font-medium text-bark-900 dark:text-linen-50">Partager avec la communauté</Text>
          <Text className="mt-0.5 text-sm text-bark-600 dark:text-linen-400">Visible dans le fil public</Text>
        </View>
        <Switch value={isPublic} onValueChange={setIsPublic} trackColor={{ true: colors.primary }} />
      </View>

      {error ? <Text className="mt-3 text-sm text-clay-600 dark:text-clay-300">{error}</Text> : null}
    </Screen>
  );
}
