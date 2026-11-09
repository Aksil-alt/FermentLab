import { useState } from 'react';
import { Alert } from 'react-native';

import { Button } from '@/components/ui/Button';
import { authErrorMessage, signInWithGoogle } from '@/lib/auth';

export function GoogleButton() {
  const [loading, setLoading] = useState(false);

  return (
    <Button
      title="Continuer avec Google"
      icon="logo-google"
      variant="secondary"
      loading={loading}
      onPress={async () => {
        setLoading(true);
        const { error } = await signInWithGoogle();
        setLoading(false);
        if (error) Alert.alert('Connexion Google', authErrorMessage(error) ?? error.message);
      }}
    />
  );
}
