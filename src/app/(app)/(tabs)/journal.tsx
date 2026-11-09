import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { FermentationCard } from '@/components/fermentation/FermentationCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState, FadeIn, SectionHeader, StatTile } from '@/components/ui/misc';
import { Screen } from '@/components/ui/Screen';
import { useStats } from '@/hooks/use-stats';
import { CATEGORIES, STATUS_LABELS } from '@/lib/ferment-catalog';
import { useIsPremium } from '@/stores/auth-store';
import { useFermentationStore } from '@/stores/fermentation-store';
import type { FermentCategory, FermentationStatus } from '@/types';

export default function Journal() {
  const { items, fetchMine } = useFermentationStore();
  const stats = useStats();
  const isPremium = useIsPremium();
  const [status, setStatus] = useState<FermentationStatus | null>(null);

  useEffect(() => {
    if (!items.length) fetchMine();
  }, [items.length, fetchMine]);

  const filtered = status ? items.filter((f) => f.status === status) : items;

  // Statistiques avancées (premium) : réussite par catégorie.
  const byCategory = useMemo(() => {
    const map = new Map<FermentCategory, { total: number; ok: number }>();
    items.forEach((f) => {
      const v = map.get(f.category) ?? { total: 0, ok: 0 };
      v.total += 1;
      if (f.status === 'reussie') v.ok += 1;
      map.set(f.category, v);
    });
    return [...map.entries()].sort((a, b) => b[1].total - a[1].total);
  }, [items]);

  return (
    <Screen className="pt-3">
      <Text className="text-3xl font-bold text-bark-900 dark:text-linen-50">Journal</Text>
      <Text className="mt-1 text-sm text-bark-600 dark:text-linen-400">Votre historique et vos statistiques.</Text>

      <View className="mt-5 flex-row gap-3">
        <StatTile label="Total" value={String(stats.total)} />
        <StatTile label="Réussies" value={String(stats.succeeded)} />
        <StatTile label="Taux" value={stats.success_rate === null ? '—' : `${stats.success_rate} %`} />
      </View>

      <SectionHeader title="Par type" />
      {isPremium ? (
        <Card>
          {byCategory.length ? (
            byCategory.map(([cat, v], i) => (
              <View key={cat} className={`py-2.5 ${i ? 'border-t border-linen-200 dark:border-bark-700' : ''}`}>
                <View className="mb-1.5 flex-row justify-between">
                  <Text className="text-base text-bark-800 dark:text-linen-100">
                    {CATEGORIES[cat].emoji} {CATEGORIES[cat].label}
                  </Text>
                  <Text className="text-sm text-bark-600 dark:text-linen-400">
                    {v.ok}/{v.total} réussies
                  </Text>
                </View>
                <View className="h-2 overflow-hidden rounded-full bg-linen-200 dark:bg-bark-700">
                  <View className="h-full rounded-full bg-moss-500" style={{ width: `${(v.ok / v.total) * 100}%` }} />
                </View>
              </View>
            ))
          ) : (
            <Text className="text-sm text-bark-600 dark:text-linen-400">Pas encore de données.</Text>
          )}
        </Card>
      ) : (
        <Card className="items-center">
          <Text className="text-center text-sm text-bark-700 dark:text-linen-200">
            📊 Réussite par type, températures moyennes et tendances : les statistiques avancées sont incluses dans Premium.
          </Text>
          <Button title="Découvrir Premium" variant="secondary" size="sm" icon="star" className="mt-3" onPress={() => router.push('/premium')} />
        </Card>
      )}

      <SectionHeader title="Historique" />
      <View className="mb-2 flex-row flex-wrap">
        <Chip label="Toutes" selected={!status} onPress={() => setStatus(null)} />
        {(Object.keys(STATUS_LABELS) as FermentationStatus[]).map((s) => (
          <Chip key={s} label={STATUS_LABELS[s]} selected={status === s} onPress={() => setStatus(s)} />
        ))}
      </View>

      {filtered.length ? (
        filtered.map((f, i) => (
          <FadeIn key={f.id} index={i}>
            <FermentationCard fermentation={f} />
          </FadeIn>
        ))
      ) : (
        <EmptyState icon="journal-outline" title="Rien ici pour l’instant" body="Vos fermentations apparaîtront ici." />
      )}
    </Screen>
  );
}
