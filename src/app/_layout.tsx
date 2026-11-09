import '../../global.css';

import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';
import { useAuthStore } from '@/stores/auth-store';
import { useSettingsStore } from '@/stores/settings-store';

export default function RootLayout() {
  const { setColorScheme } = useColorScheme();
  const { colors, isDark } = useTheme();
  const theme = useSettingsStore((s) => s.theme);
  const hasSeenOnboarding = useSettingsStore((s) => s.hasSeenOnboarding);
  const session = useAuthStore((s) => s.session);
  const initialized = useAuthStore((s) => s.initialized);
  const init = useAuthStore((s) => s.init);

  useEffect(() => init(), [init]);

  useEffect(() => {
    setColorScheme(theme);
  }, [theme, setColorScheme]);

  // Ouvre la bonne fermentation quand on touche une notification de rappel.
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const url = response.notification.request.content.data?.url;
      if (typeof url === 'string') router.push(url as never);
    });
    return () => sub.remove();
  }, []);

  if (!initialized) return null;

  // Where to send the user when they land on a screen they can't see yet.
  const fallback = !hasSeenOnboarding ? '/onboarding' : session ? '/' : '/sign-in';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaProvider>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Protected guard={!hasSeenOnboarding} redirectTo={fallback}>
            <Stack.Screen name="onboarding" />
          </Stack.Protected>

          <Stack.Protected guard={hasSeenOnboarding && !session} redirectTo={fallback}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>

          <Stack.Protected guard={hasSeenOnboarding && !!session} redirectTo={fallback}>
            <Stack.Screen name="(app)" />
          </Stack.Protected>

          <Stack.Screen name="auth/callback" />
        </Stack>
      </SafeAreaProvider>
    </View>
  );
}
