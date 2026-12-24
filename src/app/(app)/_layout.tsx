import { Stack } from 'expo-router';

import { useTheme } from '@/hooks/use-theme';
import { useIsAdmin } from '@/stores/auth-store';

export default function AppLayout() {
  const { colors } = useTheme();
  const isAdmin = useIsAdmin();

  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.text, fontWeight: '600' },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="fermentation/new" options={{ title: 'Nouvelle fermentation', presentation: 'modal' }} />
      <Stack.Screen name="fermentation/[id]/index" options={{ title: '' }} />
      <Stack.Screen name="fermentation/[id]/entry" options={{ title: 'Ajouter au journal', presentation: 'modal' }} />
      <Stack.Screen name="recipe/[id]" options={{ title: '' }} />
      <Stack.Screen name="recipe/edit" options={{ title: '' }} />
      <Stack.Screen name="community/[id]" options={{ title: '' }} />
      <Stack.Screen name="listing/[id]" options={{ title: 'Annonce' }} />
      <Stack.Screen name="listing/edit" options={{ title: '' }} />
      <Stack.Screen name="messages/index" options={{ title: 'Messages' }} />
      <Stack.Screen name="messages/[id]" options={{ title: '' }} />
      <Stack.Screen name="profile/edit" options={{ title: 'Mon profil' }} />
      <Stack.Screen name="premium" options={{ title: '', presentation: 'modal' }} />
      <Stack.Screen name="safety" options={{ title: 'Sécurité' }} />

      {/* Panneau admin : invisible et inaccessible pour les autres comptes (et protégé côté base). */}
      <Stack.Protected guard={isAdmin} redirectTo="/">
        <Stack.Screen name="admin/index" options={{ title: 'Administration' }} />
        <Stack.Screen name="admin/recipes" options={{ title: 'Recettes' }} />
        <Stack.Screen name="admin/recipe/[id]" options={{ title: '' }} />
        <Stack.Screen name="admin/users" options={{ title: 'Utilisateurs' }} />
      </Stack.Protected>
    </Stack>
  );
}
