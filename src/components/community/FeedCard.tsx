import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Avatar } from '@/components/ui/misc';
import { useSignedUrl } from '@/hooks/use-signed-url';
import { useTheme } from '@/hooks/use-theme';
import { authorName } from '@/lib/community';
import { daysBetween } from '@/lib/dates';
import { CATEGORIES, STATUS_LABELS } from '@/lib/ferment-catalog';
import { BUCKETS, publicUrl } from '@/lib/supabase';
import type { FeedItem } from '@/types';

/** Carte du fil. Le corps et le cœur sont deux boutons séparés (pas de bouton imbriqué sur le web). */
export function FeedCard({ item, onLike }: { item: FeedItem; onLike: () => void }) {
  const { colors } = useTheme();
  const cover = useSignedUrl(item.cover_photo_path);
  const cat = CATEGORIES[item.category];
  const name = authorName(item);

  return (
    <View className="mb-4 overflow-hidden rounded-3xl border border-linen-300 bg-white dark:border-bark-700 dark:bg-bark-800">
      <Pressable accessibilityRole="button" onPress={() => router.push(`/community/${item.id}`)} className="active:opacity-80">
        <View className="flex-row items-center gap-3 p-4">
          <Avatar uri={publicUrl(BUCKETS.avatars, item.avatar_path)} name={name} size={36} />
          <Text className="flex-1 text-sm font-semibold text-bark-800 dark:text-linen-100">{name}</Text>
        </View>
        {cover ? (
          <Image source={{ uri: cover }} style={{ height: 200 }} contentFit="cover" transition={200} />
        ) : (
          <View className="h-32 items-center justify-center bg-linen-200 dark:bg-bark-700">
            <Text style={{ fontSize: 52 }}>{cat.emoji}</Text>
          </View>
        )}
        <View className="px-4 pt-3">
          <Text className="text-lg font-semibold text-bark-900 dark:text-linen-50">{item.title}</Text>
          <Text className="mt-0.5 text-sm text-bark-600 dark:text-linen-400">
            {cat.label} · {item.status === 'en_cours' ? `Jour ${daysBetween(item.started_at) + 1}` : STATUS_LABELS[item.status]}
          </Text>
        </View>
      </Pressable>
      <View className="flex-row gap-5 px-4 py-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={item.liked_by_me ? 'Ne plus aimer' : 'Aimer'}
          hitSlop={8}
          onPress={onLike}
          className="flex-row items-center gap-1.5 active:opacity-60"
        >
          <Ionicons name={item.liked_by_me ? 'heart' : 'heart-outline'} size={20} color={item.liked_by_me ? colors.accent : colors.muted} />
          <Text className="text-sm text-bark-600 dark:text-linen-400">{item.like_count}</Text>
        </Pressable>
        <View className="flex-row items-center gap-1.5" accessibilityLabel={`${item.comment_count} commentaires`}>
          <Ionicons name="chatbubble-outline" size={18} color={colors.muted} />
          <Text className="text-sm text-bark-600 dark:text-linen-400">{item.comment_count}</Text>
        </View>
      </View>
    </View>
  );
}
