import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import type { ComponentProps } from 'react';
import { Text, View } from 'react-native';

import { FadeIn } from '@/components/ui/misc';
import { useSignedUrl } from '@/hooks/use-signed-url';
import { daysBetween, formatDateTime } from '@/lib/dates';
import type { FermentationEntry, PhotoAnalysis } from '@/types';

import { AnalysisCard } from './AnalysisCard';

const ICONS: Record<FermentationEntry['kind'], ComponentProps<typeof Ionicons>['name']> = {
  note: 'create-outline',
  mesure: 'thermometer-outline',
  photo: 'camera-outline',
  etape: 'flag-outline',
};

function EntryPhoto({ path }: { path: string }) {
  const url = useSignedUrl(path);
  if (!url) return <View className="mt-3 h-48 rounded-2xl bg-linen-200 dark:bg-bark-700" />;
  return <Image source={{ uri: url }} style={{ height: 192, borderRadius: 16, marginTop: 12 }} contentFit="cover" transition={250} />;
}

interface TimelineProps {
  startedAt: string;
  entries: FermentationEntry[];
  analyses: PhotoAnalysis[];
}

/** Timeline verticale : chaque entrée du journal, avec ses analyses IA rattachées. */
export function Timeline({ startedAt, entries, analyses }: TimelineProps) {
  return (
    <View>
      {entries.map((entry, i) => {
        const day = daysBetween(startedAt, entry.logged_at) + 1;
        const entryAnalyses = analyses.filter((a) => a.entry_id === entry.id);
        const isLast = i === entries.length - 1;

        return (
          <FadeIn key={entry.id} index={i}>
            <View className="flex-row">
              <View className="mr-4 items-center">
                <View className="h-10 w-10 items-center justify-center rounded-full bg-moss-100 dark:bg-moss-900">
                  <Ionicons name={ICONS[entry.kind]} size={18} color="#62813F" />
                </View>
                {!isLast ? <View className="w-0.5 flex-1 bg-linen-300 dark:bg-bark-700" /> : null}
              </View>

              <View className="flex-1 pb-6">
                <Text className="text-xs font-semibold uppercase tracking-wide text-moss-700 dark:text-moss-300">
                  Jour {day} · {formatDateTime(entry.logged_at)}
                </Text>

                {entry.temperature_c !== null || entry.ph !== null ? (
                  <View className="mt-2 flex-row gap-2">
                    {entry.temperature_c !== null ? (
                      <Text className="rounded-full bg-linen-200 px-3 py-1 text-sm text-bark-800 dark:bg-bark-700 dark:text-linen-100">
                        🌡️ {entry.temperature_c} °C
                      </Text>
                    ) : null}
                    {entry.ph !== null ? (
                      <Text className="rounded-full bg-linen-200 px-3 py-1 text-sm text-bark-800 dark:bg-bark-700 dark:text-linen-100">
                        pH {entry.ph}
                      </Text>
                    ) : null}
                  </View>
                ) : null}

                {entry.observation ? (
                  <Text className="mt-2 text-base leading-6 text-bark-800 dark:text-linen-100">{entry.observation}</Text>
                ) : null}

                {entry.photo_path ? <EntryPhoto path={entry.photo_path} /> : null}

                {entryAnalyses.map((a) => (
                  <View key={a.id} className="mt-3">
                    <AnalysisCard analysis={a} />
                  </View>
                ))}
              </View>
            </View>
          </FadeIn>
        );
      })}

      {/* Point de départ */}
      <View className="flex-row items-center">
        <View className="mr-4 h-10 w-10 items-center justify-center rounded-full bg-clay-400">
          <Ionicons name="leaf" size={18} color="#fff" />
        </View>
        <Text className="text-sm font-medium text-bark-700 dark:text-linen-300">
          Début de la fermentation · {formatDateTime(startedAt)}
        </Text>
      </View>
    </View>
  );
}
