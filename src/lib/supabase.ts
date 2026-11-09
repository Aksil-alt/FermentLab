import 'expo-sqlite/localStorage/install';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Vrai quand les variables .env.local sont renseignées. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

if (!isSupabaseConfigured) {
  console.warn(
    '[FermentLab] Supabase n’est pas configuré : copiez .env.example en .env.local et renseignez vos clés.',
  );
}

export const supabase = createClient(
  supabaseUrl ?? 'https://placeholder.supabase.co',
  supabaseKey ?? 'placeholder',
  {
    auth: {
      storage: localStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
  },
);

// Rafraîchit le jeton uniquement quand l'app est au premier plan.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

export const BUCKETS = {
  avatars: 'avatars',
  fermentationPhotos: 'fermentation-photos',
  recipeImages: 'recipe-images',
  listingPhotos: 'listing-photos',
} as const;

/** URL publique pour les buckets publics (avatars, recettes, annonces). */
export function publicUrl(bucket: string, path: string | null | undefined) {
  if (!path) return null;
  if (path.startsWith('http')) return path; // ex. avatar Google
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
