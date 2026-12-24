import { router, Stack } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import { useEffect, useState } from 'react';
import { Platform, Switch, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState, SectionHeader } from '@/components/ui/misc';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { useTheme } from '@/hooks/use-theme';
import { deleteRecipe, getRecipeWithContent, saveRecipe, slugify } from '@/lib/admin';
import { CATEGORY_LIST, DIFFICULTY_LABELS, FAMILY_LABELS } from '@/lib/ferment-catalog';
import {
  ingredientsToText,
  stepsToText,
  textToIngredients,
  textToList,
  textToSteps,
  textToTips,
  textToTroubleshooting,
  tipsToText,
  troubleshootingToText,
} from '@/lib/recipe-text';
import type { Difficulty, FermentCategory, RecipeFamily } from '@/types';
import { showAlert } from '@/lib/alert';
import { useAuthStore } from '@/stores/auth-store';

/** Formulaire sous forme de chaînes pour une saisie libre, converti à l'enregistrement. */
interface Form {
  title: string;
  slug: string;
  description: string;
  category: FermentCategory;
  family: RecipeFamily;
  difficulty: Difficulty;
  isPremium: boolean;
  isPublic: boolean;
  minDays: string;
  maxDays: string;
  yield: string;
  tempMin: string;
  tempMax: string;
  successRate: string;
  prepMinutes: string;
  sortOrder: string;
  equipment: string;
  ingredients: string;
  steps: string;
  tips: string;
  troubleshooting: string;
}

const EMPTY: Form = {
  title: '',
  slug: '',
  description: '',
  category: 'kombucha',
  family: 'boisson',
  difficulty: 'debutant',
  isPremium: false,
  isPublic: true,
  minDays: '',
  maxDays: '',
  yield: '',
  tempMin: '',
  tempMax: '',
  successRate: '',
  prepMinutes: '',
  sortOrder: '100',
  equipment: '',
  ingredients: '',
  steps: '',
  tips: '',
  troubleshooting: '',
};

const num = (s: string) => {
  const n = Number(s.replace(',', '.'));
  return s.trim() && Number.isFinite(n) ? n : null;
};

const mono = Platform.select({ ios: 'Menlo', default: 'monospace' });

/**
 * Éditeur de recette. `personal` : recette d'un utilisateur, sans les réglages
 * réservés à l'administration (Premium, slug, ordre, taux de réussite).
 */
export function RecipeEditor({ id, personal = false }: { id: string; personal?: boolean }) {
  const userId = useAuthStore((s) => s.session?.user.id);
  const isNew = id === 'new';
  const { colors } = useTheme();
  const [form, setForm] = useState<Form>(personal ? { ...EMPTY, isPublic: false, sortOrder: '1000' } : EMPTY);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (patch: Partial<Form>) => setForm((f) => ({ ...f, ...patch }));

  useEffect(() => {
    if (isNew) return;
    getRecipeWithContent(id)
      .then(({ recipe: r, content: c }) => {
        setForm({
          title: r.title,
          slug: r.slug,
          description: r.description ?? '',
          category: r.category,
          family: r.family,
          difficulty: r.difficulty,
          isPremium: r.is_premium,
          isPublic: r.is_public,
          minDays: String(r.duration_min_days),
          maxDays: String(r.duration_max_days),
          yield: r.yield ?? '',
          tempMin: r.temp_min_c?.toString() ?? '',
          tempMax: r.temp_max_c?.toString() ?? '',
          successRate: r.success_rate?.toString() ?? '',
          prepMinutes: r.prep_minutes?.toString() ?? '',
          sortOrder: String(r.sort_order),
          equipment: r.equipment.join('\n'),
          ingredients: ingredientsToText(c?.ingredients ?? []),
          steps: stepsToText(c?.steps ?? []),
          tips: tipsToText(c?.tips ?? []),
          troubleshooting: troubleshootingToText(c?.troubleshooting ?? []),
        });
      })
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  async function save() {
    const minDays = num(form.minDays);
    const maxDays = num(form.maxDays) ?? minDays;
    const successRate = num(form.successRate);
    if (form.title.trim().length < 3) return setError('Le titre doit faire au moins 3 caractères.');
    if (!minDays || minDays < 1 || !maxDays || maxDays < minDays) return setError('Durée invalide : min ≥ 1 et max ≥ min.');
    if (successRate !== null && (successRate < 0 || successRate > 100)) return setError('Le taux de réussite doit être entre 0 et 100.');
    setError(null);
    setSaving(true);
    try {
      const newId = await saveRecipe(
        isNew ? null : id,
        {
          title: form.title.trim(),
          slug: form.slug.trim() || (personal ? `${slugify(form.title)}-${randomUUID().slice(0, 8)}` : slugify(form.title)),
          description: form.description.trim() || null,
          category: form.category,
          family: form.family,
          difficulty: form.difficulty,
          is_premium: form.isPremium,
          is_public: form.isPublic,
          duration_min_days: minDays,
          duration_max_days: maxDays,
          yield: form.yield.trim() || null,
          temp_min_c: num(form.tempMin),
          temp_max_c: num(form.tempMax),
          success_rate: successRate,
          prep_minutes: num(form.prepMinutes),
          sort_order: num(form.sortOrder) ?? 100,
          equipment: textToList(form.equipment),
        },
        {
          ingredients: textToIngredients(form.ingredients),
          steps: textToSteps(form.steps),
          tips: textToTips(form.tips),
          troubleshooting: textToTroubleshooting(form.troubleshooting),
        },
        personal ? (userId ?? null) : null,
      );
      if (personal) {
        if (isNew) router.replace(`/recipe/${newId}`);
        else router.back();
        return;
      }
      showAlert('Enregistré', 'La recette est à jour dans l’application.');
      if (isNew) router.replace(`/admin/recipe/${newId}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete() {
    showAlert('Supprimer la recette ?', 'Elle disparaîtra de l’application. Les fermentations lancées depuis cette recette sont conservées.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteRecipe(id);
            if (personal) router.replace('/recipes');
            else router.back();
          } catch (e) {
            showAlert('Erreur', (e as Error).message);
          }
        },
      },
    ]);
  }

  if (loading) {
    return (
      <Screen noTopInset className="pt-10">
        <EmptyState icon="hourglass-outline" title="Chargement…" body="Récupération de la recette." />
      </Screen>
    );
  }

  const area = (value: string, key: keyof Form, label: string, hint: string, placeholder: string) => (
    <TextField
      label={label}
      hint={hint}
      value={value}
      onChangeText={(t) => set({ [key]: t } as Partial<Form>)}
      multiline
      autoCapitalize="sentences"
      placeholder={placeholder}
      style={{ fontFamily: mono, fontSize: 13, minHeight: 140, textAlignVertical: 'top' }}
    />
  );

  return (
    <Screen
      noTopInset
      className="pt-2"
      footer={
        <View>
          {error ? <Text className="mb-2 text-sm text-clay-600 dark:text-clay-300">{error}</Text> : null}
          <Button title={isNew ? 'Créer la recette' : 'Enregistrer'} icon="checkmark" onPress={save} loading={saving} />
        </View>
      }
    >
      <Stack.Screen options={{ title: isNew ? 'Nouvelle recette' : 'Modifier la recette' }} />

      <View className="mb-4 gap-3 rounded-3xl border border-linen-300 bg-white p-4 dark:border-bark-700 dark:bg-bark-800">
        {personal ? null : (
          <>
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">Premium</Text>
                <Text className="text-xs text-bark-600 dark:text-linen-400">Contenu réservé aux abonnés</Text>
              </View>
              <Switch value={form.isPremium} onValueChange={(v) => set({ isPremium: v })} trackColor={{ true: colors.accent }} />
            </View>
            <View className="h-px bg-linen-200 dark:bg-bark-700" />
          </>
        )}
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">{personal ? 'Partager avec la communauté' : 'Visible dans l’application'}</Text>
            <Text className="text-xs text-bark-600 dark:text-linen-400">{personal ? 'Sinon, vous êtes seul à la voir' : 'Désactivez pour la préparer en brouillon'}</Text>
          </View>
          <Switch value={form.isPublic} onValueChange={(v) => set({ isPublic: v })} trackColor={{ true: colors.primary }} />
        </View>
      </View>

      <TextField label="Titre" value={form.title} onChangeText={(title) => set({ title })} maxLength={120} />
      {personal ? null : (
        <TextField
          label="Slug"
          value={form.slug}
          onChangeText={(slug) => set({ slug })}
          autoCapitalize="none"
          placeholder={slugify(form.title) || 'genere-depuis-le-titre'}
          hint="Identifiant unique. Laissez vide pour le générer depuis le titre."
        />
      )}
      <TextField label="Description" value={form.description} onChangeText={(description) => set({ description })} multiline />

      <Text className="mb-2 text-sm font-medium text-bark-700 dark:text-linen-200">Type de fermentation</Text>
      <View className="mb-3 flex-row flex-wrap">
        {CATEGORY_LIST.map((c) => (
          <Chip key={c.key} label={c.label} emoji={c.emoji} selected={form.category === c.key} onPress={() => set({ category: c.key })} />
        ))}
      </View>

      <Text className="mb-2 text-sm font-medium text-bark-700 dark:text-linen-200">Famille</Text>
      <View className="mb-3 flex-row flex-wrap">
        {(Object.keys(FAMILY_LABELS) as RecipeFamily[]).map((f) => (
          <Chip key={f} label={FAMILY_LABELS[f].label} emoji={FAMILY_LABELS[f].emoji} selected={form.family === f} onPress={() => set({ family: f })} />
        ))}
      </View>

      <Text className="mb-2 text-sm font-medium text-bark-700 dark:text-linen-200">Difficulté</Text>
      <View className="mb-3 flex-row flex-wrap">
        {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((d) => (
          <Chip key={d} label={DIFFICULTY_LABELS[d]} selected={form.difficulty === d} onPress={() => set({ difficulty: d })} />
        ))}
      </View>

      <SectionHeader title="Repères" />
      <View className="flex-row gap-3">
        <View className="flex-1">
          <TextField label="Durée min" value={form.minDays} onChangeText={(minDays) => set({ minDays })} keyboardType="number-pad" suffix="j" />
        </View>
        <View className="flex-1">
          <TextField label="Durée max" value={form.maxDays} onChangeText={(maxDays) => set({ maxDays })} keyboardType="number-pad" suffix="j" />
        </View>
      </View>
      <View className="flex-row gap-3">
        <View className="flex-1">
          <TextField label="Temp. min" value={form.tempMin} onChangeText={(tempMin) => set({ tempMin })} keyboardType="decimal-pad" suffix="°C" />
        </View>
        <View className="flex-1">
          <TextField label="Temp. max" value={form.tempMax} onChangeText={(tempMax) => set({ tempMax })} keyboardType="decimal-pad" suffix="°C" />
        </View>
      </View>
      <View className="flex-row gap-3">
        {personal ? null : (
          <View className="flex-1">
            <TextField label="Réussite" value={form.successRate} onChangeText={(successRate) => set({ successRate })} keyboardType="number-pad" suffix="%" />
          </View>
        )}
        <View className="flex-1">
          <TextField label="Préparation" value={form.prepMinutes} onChangeText={(prepMinutes) => set({ prepMinutes })} keyboardType="number-pad" suffix="min" />
        </View>
      </View>
      <View className="flex-row gap-3">
        <View className="flex-[2]">
          <TextField label="Quantité obtenue" value={form.yield} onChangeText={(y) => set({ yield: y })} placeholder="1 litre" />
        </View>
        {personal ? null : (
          <View className="flex-1">
            <TextField label="Ordre" value={form.sortOrder} onChangeText={(sortOrder) => set({ sortOrder })} keyboardType="number-pad" />
          </View>
        )}
      </View>

      <SectionHeader title="Contenu" />
      {area(form.equipment, 'equipment', 'Matériel', 'Un élément par ligne.', 'Bocal de 1 L\nTissu + élastique')}
      {area(form.ingredients, 'ingredients', 'Ingrédients', 'Un par ligne : Nom | quantité', 'Eau filtrée | 1 L\nSucre | 75 g')}
      {area(form.steps, 'steps', 'Étapes', 'Une par ligne : jour | Titre | Texte', '0 | Infuser | Portez l’eau à frémissement…\n7 | Goûter | …')}
      {area(form.tips, 'tips', 'Astuces', 'Une par ligne.', 'Évitez le contact avec le métal.')}
      {area(
        form.troubleshooting,
        'troubleshooting',
        'Dépannage',
        'Une ligne par problème : Problème | Cause | Solution | info, warning ou danger',
        'Duvet coloré | Moisissure | Jetez tout | danger',
      )}

      {!isNew ? <Button title="Supprimer la recette" variant="danger" icon="trash-outline" className="mt-4" onPress={confirmDelete} /> : null}
    </Screen>
  );
}
