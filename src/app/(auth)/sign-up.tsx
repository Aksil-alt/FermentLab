import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { GoogleButton } from '@/components/auth/GoogleButton';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { authErrorMessage, signUpWithEmail } from '@/lib/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUp() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [loading, setLoading] = useState(false);

  async function submit() {
    const next = {
      name: name.trim().length < 2 ? 'Indiquez votre prénom ou un surnom.' : null,
      email: EMAIL_RE.test(email.trim()) ? null : 'Adresse email invalide.',
      password: password.length < 8 ? '8 caractères minimum.' : null,
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setLoading(true);
    const { data, error } = await signUpWithEmail(email, password, name);
    setLoading(false);

    if (error) return setErrors({ password: authErrorMessage(error) });
    if (!data.session) {
      // Confirmation d'email activée (comportement par défaut de Supabase).
      Alert.alert('Vérifiez vos emails 📬', 'Cliquez sur le lien de confirmation, puis connectez-vous.');
      router.replace('/sign-in');
    }
  }

  return (
    <Screen className="pt-12">
      <Text className="text-4xl">🌱</Text>
      <Text className="mt-4 text-3xl font-bold text-bark-900 dark:text-linen-50">Rejoindre FermentLab</Text>
      <Text className="mb-8 mt-2 text-base text-bark-600 dark:text-linen-400">
        Créez votre compte gratuit et lancez votre première fermentation.
      </Text>

      <TextField label="Prénom ou surnom" value={name} onChangeText={setName} autoComplete="name" error={errors.name} />
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        error={errors.email}
      />
      <TextField
        label="Mot de passe"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="new-password"
        hint="8 caractères minimum"
        error={errors.password}
        onSubmitEditing={submit}
      />

      <Button title="Créer mon compte" onPress={submit} loading={loading} />

      <View className="my-6 flex-row items-center gap-3">
        <View className="h-px flex-1 bg-linen-300 dark:bg-bark-700" />
        <Text className="text-sm text-bark-600 dark:text-linen-400">ou</Text>
        <View className="h-px flex-1 bg-linen-300 dark:bg-bark-700" />
      </View>

      <GoogleButton />

      <View className="mt-8 flex-row justify-center">
        <Text className="text-base text-bark-600 dark:text-linen-400">Déjà inscrit ? </Text>
        <Link href="/sign-in" className="text-base font-semibold text-moss-700 dark:text-moss-300">
          Se connecter
        </Link>
      </View>
    </Screen>
  );
}
