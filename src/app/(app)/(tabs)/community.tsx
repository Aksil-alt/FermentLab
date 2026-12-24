import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FeedCard } from '@/components/community/FeedCard';
import { ListingCard } from '@/components/community/ListingCard';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/misc';
import { useTheme } from '@/hooks/use-theme';
import { showAlert } from '@/lib/alert';
import { FEED_PAGE, listFeed, setLiked } from '@/lib/community';
import { listListings } from '@/lib/market';
import { isUnread, listConversations } from '@/lib/messages';
import { useAuthStore } from '@/stores/auth-store';
import type { FeedItem, Listing } from '@/types';

type Tab = 'feed' | 'listings' | 'mine';

export default function Community() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const userId = useAuthStore((s) => s.session?.user.id);
  const [tab, setTab] = useState<Tab>('feed');
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const request = useRef(0);

  const load = useCallback(async () => {
    const current = ++request.current; // une réponse arrivée après un changement d'onglet est ignorée
    setLoading(true);
    setError(null);
    try {
      if (tab === 'feed') {
        const items = await listFeed();
        if (current !== request.current) return;
        setFeed(items);
        setHasMore(items.length === FEED_PAGE);
      } else {
        const items = await listListings(tab === 'mine' ? userId : undefined);
        if (current === request.current) setListings(items);
      }
    } catch (e) {
      if (current === request.current) setError((e as Error).message);
    } finally {
      if (current === request.current) setLoading(false);
    }
  }, [tab, userId]);

  useFocusEffect(
    useCallback(() => {
      load();
      // Le compteur est secondaire : s'il échoue, l'écran reste utilisable.
      listConversations()
        .then((list) => setUnread(list.filter((c) => isUnread(c, userId)).length))
        .catch(() => undefined);
    }, [load, userId]),
  );

  async function loadMore() {
    if (tab !== 'feed' || !hasMore || loading || !feed.length) return;
    setLoading(true);
    try {
      const items = await listFeed(feed[feed.length - 1].created_at);
      setFeed((prev) => [...prev, ...items]);
      setHasMore(items.length === FEED_PAGE);
    } catch (e) {
      showAlert('Oups', (e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function toggleLike(item: FeedItem) {
    if (!userId) return;
    const liked = !item.liked_by_me;
    const apply = (value: boolean) =>
      setFeed((list) =>
        list.map((f) => (f.id === item.id ? { ...f, liked_by_me: value, like_count: f.like_count + (value ? 1 : -1) } : f)),
      );
    apply(liked);
    try {
      await setLiked(item.id, userId, liked);
    } catch (e) {
      apply(!liked);
      showAlert('Oups', (e as Error).message);
    }
  }

  const header = (
    <View>
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <Text className="text-3xl font-bold text-bark-900 dark:text-linen-50">Communauté</Text>
          <Text className="mb-4 mt-1 text-sm text-bark-600 dark:text-linen-400">Les bocaux des autres, et de quoi remplir le vôtre.</Text>
        </View>
        <Pressable
          onPress={() => router.push('/messages')}
          accessibilityRole="button"
          accessibilityLabel={unread ? `Messages, ${unread} non lus` : 'Messages'}
          className="mt-1 h-10 w-10 items-center justify-center rounded-full bg-linen-200 dark:bg-bark-800"
        >
          <Ionicons name="chatbubbles-outline" size={20} color={colors.primary} />
          {unread ? (
            <View className="absolute -right-1 -top-1 h-5 min-w-5 items-center justify-center rounded-full bg-clay-500 px-1">
              <Text className="text-xs font-bold text-white">{unread}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>
      <View className="mb-2 flex-row flex-wrap">
        <Chip label="Fil" emoji="🫙" selected={tab === 'feed'} onPress={() => setTab('feed')} />
        <Chip label="Annonces" emoji="🤝" selected={tab === 'listings'} onPress={() => setTab('listings')} />
        <Chip label="Mes annonces" selected={tab === 'mine'} onPress={() => setTab('mine')} />
      </View>
      {tab === 'feed' ? null : (
        <Button title="Publier une annonce" icon="add" size="sm" className="mb-4" onPress={() => router.push('/listing/edit')} />
      )}
    </View>
  );

  const empty = loading ? undefined : error ? (
    <EmptyState icon="cloud-offline-outline" title={error} body="Vérifiez votre connexion puis réessayez.">
      <Button title="Réessayer" size="sm" onPress={load} />
    </EmptyState>
  ) : tab === 'feed' ? (
    <EmptyState icon="people-outline" title="Le fil est encore vide" body="Partagez une de vos fermentations depuis son menu pour lancer la discussion." />
  ) : (
    <EmptyState icon="storefront-outline" title="Aucune annonce" body="Donnez un SCOBY, échangez des grains de kéfir : publiez la première." />
  );

  const list = {
    className: 'flex-1 bg-linen-50 dark:bg-bark-950',
    contentContainerClassName: 'px-5 pb-10',
    contentContainerStyle: { paddingTop: insets.top + 12 },
    ListHeaderComponent: header,
    ListEmptyComponent: empty,
    refreshing: loading,
    onRefresh: load,
  };

  return tab === 'feed' ? (
    <FlatList
      key="feed"
      {...list}
      data={error ? [] : feed}
      keyExtractor={(f) => f.id}
      onEndReached={loadMore}
      renderItem={({ item }) => <FeedCard item={item} onLike={() => toggleLike(item)} />}
    />
  ) : (
    <FlatList
      key="listings"
      {...list}
      data={error ? [] : listings}
      keyExtractor={(l) => l.id}
      renderItem={({ item }) => <ListingCard listing={item} showStatus={tab === 'mine'} />}
    />
  );
}
