import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Timeline } from '@/components/fermentation/Timeline';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Chip';
import { Avatar, EmptyState, SectionHeader } from '@/components/ui/misc';
import { Screen } from '@/components/ui/Screen';
import { useSignedUrl } from '@/hooks/use-signed-url';
import { useTheme } from '@/hooks/use-theme';
import { showAlert } from '@/lib/alert';
import { addComment, authorName, deleteComment, getFeedItem, listComments, setLiked } from '@/lib/community';
import { formatDateTime } from '@/lib/dates';
import { CATEGORIES, LEVEL_LABELS, STATUS_LABELS } from '@/lib/ferment-catalog';
import { startConversation } from '@/lib/messages';
import { BUCKETS, publicUrl, supabase } from '@/lib/supabase';
import { useAuthStore, useIsAdmin } from '@/stores/auth-store';
import type { Comment, FeedItem, FermentationEntry } from '@/types';

export default function CommunityFermentation() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const userId = useAuthStore((s) => s.session?.user.id);
  const isAdmin = useIsAdmin();
  const [item, setItem] = useState<FeedItem | null>(null);
  const [entries, setEntries] = useState<FermentationEntry[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cover = useSignedUrl(item?.cover_photo_path);

  const load = useCallback(async () => {
    try {
      const [feedItem, commentList, journal] = await Promise.all([
        getFeedItem(id),
        listComments(id),
        supabase.from('fermentation_entries').select('*').eq('fermentation_id', id).order('logged_at', { ascending: false }),
      ]);
      if (journal.error) throw new Error('Impossible de charger le journal.');
      setItem(feedItem);
      setComments(commentList);
      setEntries(journal.data as FermentationEntry[]);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (!item || !userId) {
    return (
      <Screen noTopInset className="pt-10">
        <EmptyState
          icon={loading ? 'hourglass-outline' : 'alert-circle-outline'}
          title={loading ? 'Chargement…' : (error ?? 'Fermentation introuvable')}
          body={loading ? 'Un instant.' : 'Elle a peut-être été rendue privée.'}
        />
      </Screen>
    );
  }

  const cat = CATEGORIES[item.category];
  const mine = item.user_id === userId;

  async function run(action: () => Promise<unknown>) {
    try {
      await action();
    } catch (e) {
      showAlert('Oups', (e as Error).message);
    }
  }

  const toggleLike = () =>
    run(async () => {
      await setLiked(item!.id, userId!, !item!.liked_by_me);
      await load();
    });

  async function send() {
    const body = draft.trim();
    if (!body) return;
    setSending(true);
    await run(async () => {
      await addComment(item!.id, userId!, body);
      setDraft('');
      await load();
    });
    setSending(false);
  }

  function confirmDelete(comment: Comment) {
    showAlert('Supprimer ce commentaire ?', undefined, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () =>
          run(async () => {
            await deleteComment(comment.id);
            await load();
          }),
      },
    ]);
  }

  return (
    <Screen
      noTopInset
      footer={
        <View className="flex-row items-end gap-2">
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Écrire un commentaire…"
            accessibilityLabel="Votre commentaire"
            placeholderTextColor={colors.muted}
            multiline
            maxLength={1000}
            className="max-h-28 flex-1 rounded-2xl border border-linen-300 bg-white px-4 py-2.5 text-base text-bark-900 dark:border-bark-700 dark:bg-bark-800 dark:text-linen-50"
          />
          <Button title="Envoyer" size="sm" onPress={send} loading={sending} disabled={!draft.trim()} />
        </View>
      }
    >
      {cover ? (
        <Image source={{ uri: cover }} style={{ height: 220, borderRadius: 28 }} contentFit="cover" transition={200} />
      ) : (
        <View className="h-36 items-center justify-center rounded-[28px] bg-linen-200 dark:bg-bark-800">
          <Text style={{ fontSize: 64 }}>{cat.emoji}</Text>
        </View>
      )}

      <View className="mt-4 flex-row flex-wrap gap-2">
        <Badge label={cat.label} />
        <Badge label={STATUS_LABELS[item.status]} tone={item.status === 'reussie' ? 'success' : 'neutral'} />
      </View>
      <Text className="mt-2 text-3xl font-bold text-bark-900 dark:text-linen-50">{item.title}</Text>

      <Card className="mt-4 flex-row items-center gap-3">
        <Avatar uri={publicUrl(BUCKETS.avatars, item.avatar_path)} name={authorName(item)} size={44} />
        <View className="flex-1">
          <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">{authorName(item)}</Text>
          <Text className="text-sm text-bark-600 dark:text-linen-400">{LEVEL_LABELS[item.level]}</Text>
        </View>
        {mine ? null : (
          <Button
            title="Écrire"
            icon="chatbubble-outline"
            size="sm"
            variant="secondary"
            onPress={() => run(async () => router.push(`/messages/${await startConversation(item.user_id)}`))}
          />
        )}
      </Card>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: item.liked_by_me }}
        onPress={toggleLike}
        className="mt-4 flex-row items-center gap-2 self-start py-1 active:opacity-60"
      >
        <Ionicons name={item.liked_by_me ? 'heart' : 'heart-outline'} size={24} color={item.liked_by_me ? colors.accent : colors.muted} />
        <Text className="text-base text-bark-700 dark:text-linen-200">{item.like_count} j’aime</Text>
      </Pressable>

      <SectionHeader title="Journal" />
      <Timeline startedAt={item.started_at} entries={entries} analyses={[]} />

      <SectionHeader title={`Commentaires (${comments.length})`} />
      {comments.map((c) => (
        <View key={c.id} className="mb-4 flex-row gap-3">
          <Avatar uri={publicUrl(BUCKETS.avatars, c.author?.avatar_path)} name={authorName(c.author)} size={32} />
          <View className="flex-1">
            <Text className="text-xs text-bark-600 dark:text-linen-400">
              {authorName(c.author)} · {formatDateTime(c.created_at)}
            </Text>
            <Text className="mt-0.5 text-base text-bark-800 dark:text-linen-100">{c.body}</Text>
          </View>
          {c.user_id === userId || mine || isAdmin ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Supprimer le commentaire" hitSlop={8} onPress={() => confirmDelete(c)}>
              <Ionicons name="trash-outline" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
      ))}
      {comments.length ? null : (
        <Text className="text-sm text-bark-600 dark:text-linen-400">Aucun commentaire. Lancez la discussion !</Text>
      )}
    </Screen>
  );
}
