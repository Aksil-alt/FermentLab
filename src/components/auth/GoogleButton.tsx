import Constants from 'expo-constants';
import { useState } from 'react';
import { Alert } from 'react-native';

import { Button } from '@/components/ui/Button';
import { authErrorMessage, signInWithGoogle } from '@/lib/auth';

/** Expo Go ne peut pas recevoir le retour de Google (schéma fermentlab:// absent). */
const isExpoGo = Constants.executionEnvironment === 'storeClient';

export function GoogleButton() {
  const [loading, setLoading] = useState(false);

  return (
    <Button
      title="Continuer avec Google"
      icon="logo-google"
      variant="secondary"
      loading={loading}
      onPress={async () => {
        if (isExpoGo) {
          Alert.alert(
            'Bientôt disponible',
            'La connexion Google fonctionnera dans la version installée de l’application. Pour l’instant, utilisez votre email.',
          );
          return;
        }
        setLoading(true);
        const { error } = await signInWithGoogle();
        setLoading(false);
        if (error) Alert.alert('Connexion Google', authErrorMessage(error) ?? error.message);
      }}
    />
  );
}
