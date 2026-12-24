import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Avatar, EmptyState } from '@/components/ui/misc';
import { Screen } from '@/components/ui/Screen';
import { authorName } from '@/lib/community';
import { formatDateTime } from '@/lib/dates';
import { isUnread, listConversations } from '@/lib/messages';
import { BUCKETS, publicUrl } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth-store';
import type { Conversation } from '@/types';

export default function Messages() {
  const userId = useAuthStore((s) => s.session?.user.id);
  const [items, setItems] = useState<Conversation[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      listConversations()
        .then((list) => {
          setItems(list.filter((c) => c.messages.length)); // ouverte sans avoir écrit : rien à montrer
          setError(null);
        })
        .catch((e) => setError((e as Error).message));
    }, []),
  );

  return (
    <Screen noTopInset className="pt-2">
      {(items ?? []).map((c) => {
        const other = c.members.find((m) => m.user_id !== userId)?.profile ?? null;
        const unread = isUnread(c, userId);
        return (
          <Card key={c.id} onPress={() => router.push(`/messages/${c.id}`)} className="mb-3 flex-row items-center gap-3">
            <Avatar uri={publicUrl(BUCKETS.avatars, other?.avatar_path)} name={authorName(other)} size={44} />
            <View className="flex-1">
              <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">{authorName(other)}</Text>
              {c.listing ? <Text numberOfLines={1} className="text-xs text-moss-700 dark:text-moss-300">🤝 {c.listing.title}</Text> : null}
              <Text numberOfLines={1} className={`text-sm ${unread ? 'font-bold text-bark-900 dark:text-linen-50' : 'text-bark-600 dark:text-linen-400'}`}>
                {c.messages[0].body}
              </Text>
            </View>
            <View className="items-end gap-1.5">
              <Text className="text-xs text-bark-600 dark:text-linen-400">{formatDateTime(c.last_message_at)}</Text>
              {unread ? <View accessibilityLabel="Non lu" className="h-2.5 w-2.5 rounded-full bg-clay-500" /> : null}
            </View>
          </Card>
        );
      })}
      {error ? (
        <EmptyState icon="cloud-offline-outline" title={error} body="Vérifiez votre connexion puis revenez sur cet écran." />
      ) : items && !items.some((c) => c.messages.length) ? (
        <EmptyState icon="chatbubbles-outline" title="Aucun message" body="Contactez un membre depuis le fil ou une annonce." />
      ) : null}
    </Screen>
  );
}
