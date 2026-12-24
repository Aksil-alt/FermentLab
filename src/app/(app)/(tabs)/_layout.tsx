import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        // Sur le web, la hauteur par défaut rogne les libellés.
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border, ...(Platform.OS === 'web' ? { height: 60 } : null) },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Accueil', tabBarIcon: ({ color, size }) => <Ionicons name="leaf-outline" size={size} color={color as string} /> }}
      />
      <Tabs.Screen
        name="recipes"
        options={{ title: 'Recettes', tabBarIcon: ({ color, size }) => <Ionicons name="book-outline" size={size} color={color as string} /> }}
      />
      <Tabs.Screen
        name="community"
        options={{ title: 'Communauté', tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" size={size} color={color as string} /> }}
      />
      <Tabs.Screen
        name="journal"
        options={{ title: 'Journal', tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart-outline" size={size} color={color as string} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profil', tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" size={size} color={color as string} /> }}
      />
    </Tabs>
  );
}
