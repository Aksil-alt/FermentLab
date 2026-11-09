import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Chip';
import { ProgressBar } from '@/components/ui/misc';
import { useSignedUrl } from '@/hooks/use-signed-url';
import { daysBetween, formatDayCount, progress } from '@/lib/dates';
import { CATEGORIES, STATUS_LABELS } from '@/lib/ferment-catalog';
import type { Fermentation } from '@/types';

export function FermentationCard({ fermentation }: { fermentation: Fermentation }) {
  const cat = CATEGORIES[fermentation.category];
  const cover = useSignedUrl(fermentation.cover_photo_path);
  const day = daysBetween(fermentation.started_at) + 1;
  const remaining = fermentation.expected_end_at ? daysBetween(new Date(), fermentation.expected_end_at) : null;
  const active = fermentation.status === 'en_cours';

  return (
    <Card onPress={() => router.push(`/fermentation/${fermentation.id}`)} className="mb-3">
      <View className="flex-row items-center gap-4">
        {cover ? (
          <Image source={{ uri: cover }} style={{ width: 64, height: 64, borderRadius: 18 }} contentFit="cover" transition={200} />
        ) : (
          <View className="h-16 w-16 items-center justify-center rounded-[18px] bg-linen-200 dark:bg-bark-700">
            <Text className="text-3xl">{cat.emoji}</Text>
          </View>
        )}
        <View className="flex-1">
          <Text numberOfLines={1} className="text-base font-semibold text-bark-900 dark:text-linen-50">
            {fermentation.title}
          </Text>
          <Text className="mt-0.5 text-sm text-bark-600 dark:text-linen-400">
            {cat.label} · {active ? `Jour ${day}` : STATUS_LABELS[fermentation.status]}
          </Text>
          {active ? (
            <View className="mt-2.5">
              <ProgressBar value={progress(fermentation.started_at, fermentation.expected_end_at)} />
              {remaining !== null ? (
                <Text className="mt-1.5 text-xs text-bark-600 dark:text-linen-400">
                  {remaining > 0 ? `Encore ${formatDayCount(remaining)} environ` : 'Prête à vérifier'}
                </Text>
              ) : null}
            </View>
          ) : (
            <View className="mt-2">
              <Badge label={STATUS_LABELS[fermentation.status]} tone={fermentation.status === 'reussie' ? 'success' : 'neutral'} />
            </View>
          )}
        </View>
      </View>
    </Card>
  );
}
