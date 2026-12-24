import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Chip';
import { formatPrice, LISTING_CATEGORIES, LISTING_STATUS } from '@/lib/market';
import { BUCKETS, publicUrl } from '@/lib/supabase';
import type { Listing } from '@/types';

export function ListingCard({ listing, showStatus }: { listing: Listing; showStatus?: boolean }) {
  const photo = publicUrl(BUCKETS.listingPhotos, listing.photo_paths[0]);
  return (
    <Card onPress={() => router.push(`/listing/${listing.id}`)} className="mb-3 flex-row items-center gap-4">
      {photo ? (
        <Image source={{ uri: photo }} style={{ width: 72, height: 72, borderRadius: 18 }} contentFit="cover" />
      ) : (
        <View className="h-[72px] w-[72px] items-center justify-center rounded-[18px] bg-linen-200 dark:bg-bark-700">
          <Text className="text-3xl">{LISTING_CATEGORIES[listing.category].emoji}</Text>
        </View>
      )}
      <View className="flex-1">
        <Text numberOfLines={2} className="text-base font-semibold text-bark-900 dark:text-linen-50">
          {listing.title}
        </Text>
        {listing.ships_from ? <Text className="mt-0.5 text-sm text-bark-600 dark:text-linen-400">📍 {listing.ships_from}</Text> : null}
        <View className="mt-2 flex-row flex-wrap gap-2">
          <Badge label={formatPrice(listing)} tone={listing.is_exchange ? 'success' : 'neutral'} />
          {showStatus ? <Badge label={LISTING_STATUS[listing.status]} tone={listing.status === 'active' ? 'success' : 'warning'} /> : null}
        </View>
      </View>
    </Card>
  );
}
