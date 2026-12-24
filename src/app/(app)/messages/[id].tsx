import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/misc';
import { Screen } from '@/components/ui/Screen';
import { useTheme } from '@/hooks/use-theme';
import { showAlert } from '@/lib/alert';
import { authorName } from '@/lib/community';
import { formatDateTime } from '@/lib/dates';
import { getConversation, listMessages, markRead, onNewMessage, sendMessage } from '@/lib/messages';
import { useAuthStore } from '@/stores/auth-store';
import type { Conversation, Message } from '@/types';

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const userId = useAuthStore((s) => s.session?.user.id);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mon message arrive deux fois (réponse à l'envoi et temps réel) : on ne garde qu'un exemplaire.
  const merge = (incoming: Message[]) =>
    setMessages((prev) => {
      const known = new Set(prev.map((m) => m.id));
      return [...incoming.filter((m) => !known.has(m.id)), ...prev].sort((a, b) => b.created_at.localeCompare(a.created_at));
    });

  useEffect(() => {
    if (!userId) return;
    // Abonnement avant le chargement, pour ne rater aucun message entre les deux.
    const stop = onNewMessage(id, (m) => {
      merge([m]);
      markRead(id, userId);
    });
    Promise.all([getConversation(id), listMessages(id)])
      .then(([c, list]) => {
        setConversation(c);
        merge(list);
        setError(c ? null : 'Conversation introuvable');
        markRead(id, userId);
      })
      .catch((e) => setError((e as Error).message));
    return stop;
  }, [id, userId]);

  async function send() {
    const body = draft.trim();
    if (!body || !userId) return;
    setSending(true);
    try {
      merge([await sendMessage(id, userId, body)]);
      setDraft('');
    } catch (e) {
      showAlert('Oups', (e as Error).message);
    } finally {
      setSending(false);
    }
  }

  const other = conversation?.members.find((m) => m.user_id !== userId)?.profile;
  const listing = conversation?.listing;

  return (
    <Screen
      noTopInset
      scroll={false}
      footer={
        <View className="flex-row items-end gap-2">
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Votre message…"
            accessibilityLabel="Votre message"
            placeholderTextColor={colors.muted}
            multiline
            maxLength={2000}
            className="max-h-28 flex-1 rounded-2xl border border-linen-300 bg-white px-4 py-2.5 text-base text-bark-900 dark:border-bark-700 dark:bg-bark-800 dark:text-linen-50"
          />
          <Button title="Envoyer" size="sm" onPress={send} loading={sending} disabled={!draft.trim() || !conversation} />
        </View>
      }
    >
      <Stack.Screen options={{ title: conversation ? authorName(other) : '' }} />
      {listing ? (
        <Pressable accessibilityRole="button" onPress={() => router.push(`/listing/${listing.id}`)} className="mb-2 rounded-2xl bg-linen-200 px-4 py-3 active:opacity-80 dark:bg-bark-800">
          <Text numberOfLines={1} className="text-sm font-medium text-bark-800 dark:text-linen-100">🤝 {listing.title}</Text>
        </Pressable>
      ) : null}
      {error ? (
        <EmptyState icon="alert-circle-outline" title={error} body="Revenez en arrière puis réessayez." />
      ) : (
        <FlatList
          inverted
          data={messages}
          keyExtractor={(m) => m.id}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: m }) => {
            const mine = m.sender_id === userId;
            return (
              <View className={`mb-3 max-w-[80%] ${mine ? 'self-end' : 'self-start'}`}>
                <View className={`rounded-3xl px-4 py-2.5 ${mine ? 'bg-moss-600 dark:bg-moss-300' : 'bg-linen-200 dark:bg-bark-800'}`}>
                  <Text className={`text-base ${mine ? 'text-linen-50 dark:text-bark-900' : 'text-bark-900 dark:text-linen-50'}`}>{m.body}</Text>
                </View>
                <Text className={`mt-1 text-xs text-bark-600 dark:text-linen-400 ${mine ? 'text-right' : ''}`}>{formatDateTime(m.created_at)}</Text>
              </View>
            );
          }}
        />
      )}
    </Screen>
  );
}
