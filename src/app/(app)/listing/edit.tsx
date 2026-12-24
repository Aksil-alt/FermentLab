import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/misc';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { useTheme } from '@/hooks/use-theme';
import { showAlert } from '@/lib/alert';
import { deleteListing, getListing, LISTING_CATEGORIES, LISTING_STATUS, parsePrice, saveListing } from '@/lib/market';
import { pickImage, uploadImage } from '@/lib/storage';
import { BUCKETS, publicUrl } from '@/lib/supabase';
import { useAuthStore, useIsPremium } from '@/stores/auth-store';
import type { ListingCategory, ListingStatus } from '@/types';

export default function EditListing() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors } = useTheme();
  const userId = useAuthStore((s) => s.session?.user.id);
  const isPremium = useIsPremium();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ListingCategory>('starter');
  const [forSale, setForSale] = useState(false);
  const [price, setPrice] = useState('');
  const [place, setPlace] = useState('');
  const [status, setStatus] = useState<ListingStatus>('active');
  const [photoPaths, setPhotoPaths] = useState<string[]>([]);
  const [newPhoto, setNewPhoto] = useState<{ uri: string; mimeType?: string | null } | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    getListing(id)
      .then((l) => {
        if (!l) return setLoadError('Annonce introuvable');
        setTitle(l.title);
        setDescription(l.description ?? '');
        setCategory(l.category);
        setForSale(!l.is_exchange);
        setPrice(l.is_exchange ? '' : (l.price_cents / 100).toFixed(2).replace('.', ','));
        setPlace(l.ships_from ?? '');
        setStatus(l.status);
        setPhotoPaths(l.photo_paths);
      })
      .catch((e) => setLoadError((e as Error).message))
      .finally(() => setLoading(false));
  }, [id]);

  async function addPhoto() {
    const asset = await pickImage('library');
    if (asset) setNewPhoto({ uri: asset.uri, mimeType: asset.mimeType });
  }

  async function save() {
    if (!userId) return;
    const cents = forSale ? parsePrice(price) : 0;
    if (title.trim().length < 3) return setError('Le titre doit faire au moins 3 caractères.');
    if (cents === null || (forSale && cents === 0)) return setError('Indiquez un prix valide, par exemple 12,50.');
    setError(null);
    setSaving(true);
    try {
      const photos = newPhoto
        ? [await uploadImage({ ...newPhoto, userId, folder: 'listings', bucket: BUCKETS.listingPhotos })]
        : photoPaths;
      const savedId = await saveListing(id ?? null, userId, {
        title: title.trim(),
        description: description.trim() || null,
        category,
        is_exchange: !forSale,
        price_cents: cents,
        ships_from: place.trim() || null,
        photo_paths: photos,
        status,
      });
      if (id) router.back();
      else router.replace(`/listing/${savedId}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete() {
    showAlert('Supprimer l’annonce ?', undefined, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteListing(id!);
            router.replace('/community');
          } catch (e) {
            showAlert('Erreur', (e as Error).message);
          }
        },
      },
    ]);
  }

  if (loading || loadError) {
    return (
      <Screen noTopInset className="pt-10">
        <EmptyState icon={loading ? 'hourglass-outline' : 'alert-circle-outline'} title={loadError ?? 'Chargement…'} body={loadError ? 'Revenez en arrière puis réessayez.' : 'Un instant.'} />
      </Screen>
    );
  }

  const photo = newPhoto?.uri ?? publicUrl(BUCKETS.listingPhotos, photoPaths[0]);

  return (
    <Screen
      noTopInset
      className="pt-2"
      footer={
        <View>
          {error ? <Text className="mb-2 text-sm text-clay-600 dark:text-clay-300">{error}</Text> : null}
          <Button title={id ? 'Enregistrer' : 'Publier l’annonce'} icon="checkmark" onPress={save} loading={saving} />
        </View>
      }
    >
      <Stack.Screen options={{ title: id ? 'Modifier l’annonce' : 'Nouvelle annonce' }} />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choisir une photo"
        onPress={addPhoto}
        className="mb-5 h-44 items-center justify-center overflow-hidden rounded-3xl border border-dashed border-linen-400 bg-white dark:border-bark-600 dark:bg-bark-800"
      >
        {photo ? (
          <Image source={{ uri: photo }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
        ) : (
          <>
            <Ionicons name="camera-outline" size={28} color={colors.muted} />
            <Text className="mt-2 text-sm text-bark-600 dark:text-linen-400">Ajouter une photo</Text>
          </>
        )}
      </Pressable>

      <TextField label="Titre" value={title} onChangeText={setTitle} maxLength={120} placeholder="Ex. SCOBY de kombucha en bonne santé" />

      <Text className="mb-2 text-sm font-medium text-bark-700 dark:text-linen-200">Catégorie</Text>
      <View className="mb-3 flex-row flex-wrap">
        {(Object.keys(LISTING_CATEGORIES) as ListingCategory[]).map((c) => (
          <Chip key={c} label={LISTING_CATEGORIES[c].label} emoji={LISTING_CATEGORIES[c].emoji} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </View>

      <Text className="mb-2 text-sm font-medium text-bark-700 dark:text-linen-200">Type d’annonce</Text>
      <View className="mb-3 flex-row flex-wrap">
        <Chip label="Don ou échange" emoji="🤝" selected={!forSale} onPress={() => setForSale(false)} />
        <Chip label={isPremium ? 'Vente' : 'Vente ★ Premium'} emoji="💶" selected={forSale} onPress={() => (isPremium ? setForSale(true) : router.push('/premium'))} />
      </View>
      {forSale ? <TextField label="Prix" value={price} onChangeText={setPrice} keyboardType="decimal-pad" suffix="€" placeholder="12,50" /> : null}

      <TextField label="Ville" value={place} onChangeText={setPlace} maxLength={80} placeholder="Ex. Villejuif" hint="Une ville suffit, ne donnez pas votre adresse." />
      <TextField label="Description" value={description} onChangeText={setDescription} multiline maxLength={4000} placeholder="État, quantité, modalités de remise…" />

      {id ? (
        <>
          <Text className="mb-2 text-sm font-medium text-bark-700 dark:text-linen-200">État de l’annonce</Text>
          <View className="mb-3 flex-row flex-wrap">
            {(['active', 'epuisee', 'archivee'] as const).map((s) => (
              <Chip key={s} label={LISTING_STATUS[s]} selected={status === s} onPress={() => setStatus(s)} />
            ))}
          </View>
          <Button title="Supprimer l’annonce" variant="danger" icon="trash-outline" onPress={confirmDelete} />
        </>
      ) : null}
    </Screen>
  );
}
