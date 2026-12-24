import { Image } from 'expo-image';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Chip';
import { Avatar, EmptyState } from '@/components/ui/misc';
import { Screen } from '@/components/ui/Screen';
import { showAlert } from '@/lib/alert';
import { authorName } from '@/lib/community';
import { formatDate } from '@/lib/dates';
import { formatPrice, getListing, LISTING_CATEGORIES, LISTING_STATUS } from '@/lib/market';
import { startConversation } from '@/lib/messages';
import { BUCKETS, publicUrl } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth-store';
import type { Listing } from '@/types';

export default function ListingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const userId = useAuthStore((s) => s.session?.user.id);
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [contacting, setContacting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      getListing(id)
        .then((l) => {
          setListing(l);
          setError(null);
        })
        .catch((e) => setError((e as Error).message))
        .finally(() => setLoading(false));
    }, [id]),
  );

  if (!listing) {
    return (
      <Screen noTopInset className="pt-10">
        <EmptyState
          icon={loading ? 'hourglass-outline' : 'alert-circle-outline'}
          title={loading ? 'Chargement…' : (error ?? 'Annonce introuvable')}
          body={loading ? 'Un instant.' : 'Elle a peut-être été retirée.'}
        />
      </Screen>
    );
  }

  const mine = listing.seller_id === userId;
  const photo = publicUrl(BUCKETS.listingPhotos, listing.photo_paths[0]);

  async function contact() {
    setContacting(true);
    try {
      router.push(`/messages/${await startConversation(listing!.seller_id, listing!.id)}`);
    } catch (e) {
      showAlert('Oups', (e as Error).message);
    } finally {
      setContacting(false);
    }
  }

  return (
    <Screen
      noTopInset
      footer={
        mine ? (
          <Button title="Modifier l’annonce" icon="create-outline" onPress={() => router.push({ pathname: '/listing/edit', params: { id: listing.id } })} />
        ) : (
          <Button title="Contacter" icon="chatbubble-outline" onPress={contact} loading={contacting} />
        )
      }
    >
      {photo ? (
        <Image source={{ uri: photo }} style={{ height: 240, borderRadius: 28 }} contentFit="cover" transition={200} />
      ) : (
        <View className="h-40 items-center justify-center rounded-[28px] bg-linen-200 dark:bg-bark-800">
          <Text style={{ fontSize: 64 }}>{LISTING_CATEGORIES[listing.category].emoji}</Text>
        </View>
      )}
      <View className="mt-4 flex-row flex-wrap gap-2">
        <Badge label={LISTING_CATEGORIES[listing.category].label} />
        {mine ? <Badge label={LISTING_STATUS[listing.status]} tone={listing.status === 'active' ? 'success' : 'warning'} /> : null}
      </View>
      <Text className="mt-2 text-3xl font-bold text-bark-900 dark:text-linen-50">{listing.title}</Text>
      <Text className="mt-1 text-xl font-semibold text-moss-700 dark:text-moss-300">{formatPrice(listing)}</Text>
      <Text className="mt-1 text-sm text-bark-600 dark:text-linen-400">
        {listing.ships_from ? `📍 ${listing.ships_from} · ` : ''}Publiée le {formatDate(listing.created_at)}
      </Text>
      {listing.description ? <Text className="mt-4 text-base leading-6 text-bark-800 dark:text-linen-100">{listing.description}</Text> : null}
      <Card className="mt-6 flex-row items-center gap-3">
        <Avatar uri={publicUrl(BUCKETS.avatars, listing.seller?.avatar_path)} name={authorName(listing.seller)} size={44} />
        <Text className="flex-1 text-base font-semibold text-bark-900 dark:text-linen-50">{authorName(listing.seller)}</Text>
      </Card>
      <Text className="mt-4 text-xs leading-5 text-bark-600 dark:text-linen-400">
        FermentLab met en relation : le paiement et la remise se règlent directement entre vous.
      </Text>
    </Screen>
  );
}
