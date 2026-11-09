import { Link } from 'expo-router';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { GoogleButton } from '@/components/auth/GoogleButton';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { authErrorMessage, sendPasswordReset, signInWithEmail } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/supabase';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email || !password) return setError('Renseignez votre email et votre mot de passe.');
    setLoading(true);
    setError(null);
    const { error } = await signInWithEmail(email, password);
    setLoading(false);
    if (error) setError(authErrorMessage(error));
  }

  async function forgot() {
    if (!email) return setError('Saisissez d’abord votre email.');
    const { error } = await sendPasswordReset(email);
    Alert.alert(
      'Mot de passe oublié',
      error ? authErrorMessage(error) ?? '' : 'Si un compte existe, un email de réinitialisation vient d’être envoyé.',
    );
  }

  return (
    <Screen className="pt-12">
      <Text className="text-4xl">🫙</Text>
      <Text className="mt-4 text-3xl font-bold text-bark-900 dark:text-linen-50">Bon retour !</Text>
      <Text className="mb-8 mt-2 text-base text-bark-600 dark:text-linen-400">
        Vos bocaux vous attendent. Connectez-vous pour reprendre le suivi.
      </Text>

      {!isSupabaseConfigured ? (
        <View className="mb-6 rounded-2xl bg-[#FBF3E1] p-4 dark:bg-[#3A2F14]">
          <Text className="text-sm text-[#7A5A12] dark:text-[#F3D99A]">
            Supabase n’est pas encore configuré : renseignez .env.local (voir README) pour activer la connexion.
          </Text>
        </View>
      ) : null}

      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="vous@exemple.fr"
      />
      <TextField
        label="Mot de passe"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        placeholder="••••••••"
        error={error}
        onSubmitEditing={submit}
      />

      <Button title="Se connecter" onPress={submit} loading={loading} />
      <Button title="Mot de passe oublié ?" variant="ghost" size="sm" onPress={forgot} className="mt-2" />

      <View className="my-6 flex-row items-center gap-3">
        <View className="h-px flex-1 bg-linen-300 dark:bg-bark-700" />
        <Text className="text-sm text-bark-600 dark:text-linen-400">ou</Text>
        <View className="h-px flex-1 bg-linen-300 dark:bg-bark-700" />
      </View>

      <GoogleButton />

      <View className="mt-8 flex-row justify-center">
        <Text className="text-base text-bark-600 dark:text-linen-400">Pas encore de compte ? </Text>
        <Link href="/sign-up" className="text-base font-semibold text-moss-700 dark:text-moss-300">
          Créer un compte
        </Link>
      </View>
    </Screen>
  );
}
