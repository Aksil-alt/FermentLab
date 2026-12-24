import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { ActionSheetIOS, Platform, Pressable, Text, View } from 'react-native';

import { Timeline } from '@/components/fermentation/Timeline';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Chip';
import { EmptyState, ProgressBar, SectionHeader, StatTile } from '@/components/ui/misc';
import { Screen } from '@/components/ui/Screen';
import { useSignedUrl } from '@/hooks/use-signed-url';
import { useTheme } from '@/hooks/use-theme';
import { daysBetween, formatDate, progress } from '@/lib/dates';
import { CATEGORIES, STATUS_LABELS } from '@/lib/ferment-catalog';
import { useFermentationStore } from '@/stores/fermentation-store';
import type { FermentationStatus } from '@/types';
import { showAlert } from '@/lib/alert';

export default function FermentationDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const fermentation = useFermentationStore((s) => s.items.find((f) => f.id === id));
  const detail = useFermentationStore((s) => s.details[id]);
  const { fetchDetail, setStatus, remove, update } = useFermentationStore();
  const cover = useSignedUrl(fermentation?.cover_photo_path);

  useEffect(() => {
    if (id) fetchDetail(id);
  }, [id, fetchDetail]);

  if (!fermentation) {
    return (
      <Screen noTopInset className="pt-10">
        <EmptyState icon="hourglass-outline" title="Chargement…" body="Récupération de votre fermentation." />
      </Screen>
    );
  }

  const cat = CATEGORIES[fermentation.category];
  const day = daysBetween(fermentation.started_at) + 1;
  const active = fermentation.status === 'en_cours';
  const entries = detail?.entries ?? [];
  const lastMeasure = entries.find((e) => e.temperature_c !== null || e.ph !== null);

  function finish() {
    const options: { label: string; status: FermentationStatus }[] = [
      { label: '✅ Réussie', status: 'reussie' },
      { label: '❌ Ratée', status: 'ratee' },
      { label: '⏸ Abandonnée', status: 'abandonnee' },
    ];
    showAlert('Terminer la fermentation', 'Comment s’est-elle passée ?', [
      ...options.map((o) => ({ text: o.label, onPress: () => setStatus(fermentation!.id, o.status) })),
      { text: 'Annuler', style: 'cancel' as const },
    ]);
  }

  function confirmDelete() {
    showAlert('Supprimer ?', 'Le journal et les photos associées seront perdus.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          await remove(fermentation!.id);
          router.back();
        },
      },
    ]);
  }

  function toggleShared() {
    update(fermentation!.id, { is_public: !fermentation!.is_public }).catch((e) => showAlert('Erreur', (e as Error).message));
  }

  function openMenu() {
    const actions = [
      active ? 'Terminer la fermentation' : 'Reprendre la fermentation',
      fermentation!.is_public ? 'Rendre privée' : 'Partager avec la communauté',
      'Supprimer',
      'Annuler',
    ];
    const handle = (i: number) => {
      if (i === 0) return active ? finish() : setStatus(fermentation!.id, 'en_cours');
      if (i === 1) return toggleShared();
      if (i === 2) return confirmDelete();
    };
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions({ options: actions, destructiveButtonIndex: 2, cancelButtonIndex: 3 }, handle);
    } else {
      showAlert(fermentation!.title, undefined, [
        { text: actions[0], onPress: () => handle(0) },
        { text: actions[1], onPress: () => handle(1) },
        { text: actions[2], style: 'destructive', onPress: () => handle(2) },
        { text: 'Annuler', style: 'cancel' },
      ]);
    }
  }

  return (
    <Screen
      noTopInset
      footer={
        active ? (
          <View className="flex-row gap-3">
            <Button
              title="Photo + IA"
              icon="sparkles"
              variant="secondary"
              className="flex-1"
              onPress={() => router.push({ pathname: '/fermentation/[id]/entry', params: { id: fermentation.id, mode: 'photo' } })}
            />
            <Button
              title="Noter"
              icon="create-outline"
              className="flex-1"
              onPress={() => router.push({ pathname: '/fermentation/[id]/entry', params: { id: fermentation.id, mode: 'note' } })}
            />
          </View>
        ) : null
      }
    >
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={openMenu} hitSlop={10} accessibilityLabel="Options">
              <Ionicons name="ellipsis-horizontal-circle-outline" size={26} color={colors.primary} />
            </Pressable>
          ),
        }}
      />

      {cover ? (
        <Image source={{ uri: cover }} style={{ height: 200, borderRadius: 28, marginTop: 4 }} contentFit="cover" transition={300} />
      ) : null}

      <View className="mt-4 flex-row items-center gap-2">
        <Text className="text-2xl">{cat.emoji}</Text>
        <Text className="text-sm font-medium text-bark-600 dark:text-linen-400">{cat.label}</Text>
        <Badge label={STATUS_LABELS[fermentation.status]} tone={fermentation.status === 'reussie' ? 'success' : active ? 'warning' : 'neutral'} />
        {fermentation.is_public ? <Ionicons name="globe-outline" size={16} color={colors.muted} /> : null}
      </View>
      <Text className="mt-2 text-3xl font-bold text-bark-900 dark:text-linen-50">{fermentation.title}</Text>

      {active ? (
        <View className="mt-4">
          <View className="mb-2 flex-row justify-between">
            <Text className="text-sm font-semibold text-moss-700 dark:text-moss-300">Jour {day}</Text>
            {fermentation.expected_end_at ? (
              <Text className="text-sm text-bark-600 dark:text-linen-400">Fin prévue le {formatDate(fermentation.expected_end_at)}</Text>
            ) : null}
          </View>
          <ProgressBar value={progress(fermentation.started_at, fermentation.expected_end_at)} />
        </View>
      ) : null}

      <View className="mt-5 flex-row gap-3">
        <StatTile label="Température" value={lastMeasure?.temperature_c != null ? `${lastMeasure.temperature_c}°` : '—'} hint={`Idéal ${cat.tempRange[0]}–${cat.tempRange[1]} °C`} />
        <StatTile label="pH" value={lastMeasure?.ph != null ? String(lastMeasure.ph) : '—'} />
        <StatTile label="Entrées" value={String(entries.length)} />
      </View>

      {fermentation.ingredients.length ? (
        <>
          <SectionHeader title="Ingrédients" />
          <View className="rounded-3xl border border-linen-300 bg-white p-4 dark:border-bark-700 dark:bg-bark-800">
            {fermentation.ingredients.map((ing, i) => (
              <View key={i} className={`flex-row justify-between py-2 ${i ? 'border-t border-linen-200 dark:border-bark-700' : ''}`}>
                <Text className="text-base text-bark-800 dark:text-linen-100">{ing.name}</Text>
                <Text className="text-base text-bark-600 dark:text-linen-400">{ing.quantity}</Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      {fermentation.notes ? (
        <>
          <SectionHeader title="Notes" />
          <Text className="text-base leading-6 text-bark-800 dark:text-linen-100">{fermentation.notes}</Text>
        </>
      ) : null}

      {fermentation.is_public ? (
        <Button
          title="Voir dans la communauté"
          icon="people-outline"
          variant="secondary"
          className="mt-5"
          onPress={() => router.push(`/community/${fermentation.id}`)}
        />
      ) : null}

      <SectionHeader title="Journal" />
      <Timeline startedAt={fermentation.started_at} entries={entries} analyses={detail?.analyses ?? []} />
    </Screen>
  );
}
