import Constants from 'expo-constants';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { authErrorMessage, signInWithGoogle } from '@/lib/auth';
import { showAlert } from '@/lib/alert';

/**
 * Expo Go ne peut pas recevoir le retour de Google (schéma fermentlab:// absent),
 * et le fournisseur Google n'est pas encore activé dans Supabase : on masque le bouton.
 */
const isGoogleAvailable = Constants.executionEnvironment !== 'storeClient';

/** Séparateur « ou » + bouton Google. N'affiche rien quand Google n'est pas disponible. */
export function GoogleButton() {
  const [loading, setLoading] = useState(false);
  if (!isGoogleAvailable) return null;

  return (
    <>
      <View className="my-6 flex-row items-center gap-3">
        <View className="h-px flex-1 bg-linen-300 dark:bg-bark-700" />
        <Text className="text-sm text-bark-600 dark:text-linen-400">ou</Text>
        <View className="h-px flex-1 bg-linen-300 dark:bg-bark-700" />
      </View>
      <Button
        title="Continuer avec Google"
        icon="logo-google"
        variant="secondary"
        loading={loading}
        onPress={async () => {
          setLoading(true);
          const { error } = await signInWithGoogle();
          setLoading(false);
          if (error) showAlert('Connexion Google', authErrorMessage(error) ?? error.message);
        }}
      />
    </>
  );
}
