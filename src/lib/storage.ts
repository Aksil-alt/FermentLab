import * as Crypto from 'expo-crypto';
import * as ImagePicker from 'expo-image-picker';

import { BUCKETS, supabase } from './supabase';

export type PickSource = 'camera' | 'library';

/** Ouvre l'appareil photo ou la galerie. Retourne null si annulé ou refusé. */
export async function pickImage(source: PickSource): Promise<ImagePicker.ImagePickerAsset | null> {
  const permission =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return null;

  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    quality: 0.7,
    allowsEditing: true,
    aspect: [4, 3],
  };
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);

  return result.canceled ? null : result.assets[0];
}

/**
 * Envoie une image dans Storage sous <userId>/<dossier>/<uuid>.jpg
 * (convention imposée par les policies RLS). Retourne le chemin.
 */
export async function uploadImage(params: {
  uri: string;
  userId: string;
  folder: string;
  bucket?: string;
  mimeType?: string | null;
}) {
  const { uri, userId, folder, bucket = BUCKETS.fermentationPhotos, mimeType } = params;
  const ext = mimeType === 'image/png' ? 'png' : 'jpg';
  const path = `${userId}/${folder}/${Crypto.randomUUID()}.${ext}`;

  const body = await (await fetch(uri)).arrayBuffer();
  const { error } = await supabase.storage.from(bucket).upload(path, body, {
    contentType: mimeType ?? 'image/jpeg',
    upsert: false,
  });
  if (error) throw error;
  return path;
}

/** URL signée (1 h) pour afficher une photo du bucket privé. */
export async function signedPhotoUrl(path: string | null | undefined) {
  if (!path) return null;
  const { data } = await supabase.storage.from(BUCKETS.fermentationPhotos).createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}
