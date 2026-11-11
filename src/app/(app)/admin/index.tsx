import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { type ComponentProps, useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { SectionHeader, StatTile } from '@/components/ui/misc';
import { useTheme } from '@/hooks/use-theme';
import { getAdminStats } from '@/lib/admin';
import type { AdminStats } from '@/types';

function NavRow({
  icon,
  title,
  body,
  onPress,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  body: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Card onPress={onPress} className="mb-3 flex-row items-center gap-4">
      <View className="h-11 w-11 items-center justify-center rounded-2xl bg-moss-100 dark:bg-moss-900">
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <View className="flex-1">
        <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">{title}</Text>
        <Text className="text-sm text-bark-600 dark:text-linen-400">{body}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Card>
  );
}

export default function AdminHome() {
  const { colors } = useTheme();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setStats(await getAdminStats());
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const n = (v?: number) => (v === undefined ? '—' : String(v));

  return (
    <ScrollView
      className="flex-1 bg-linen-50 dark:bg-bark-950"
      contentContainerClassName="px-5 pb-12 pt-2"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          tintColor={colors.primary}
          onRefresh={async () => {
            setRefreshing(true);
            await load();
            setRefreshing(false);
          }}
        />
      }
    >
      {error ? (
        <Card className="mb-4 border-clay-300 bg-[#FBEAE6] dark:border-clay-600 dark:bg-[#3D1D17]">
          <Text className="text-sm text-bark-800 dark:text-linen-100">{error}</Text>
        </Card>
      ) : null}

      <SectionHeader title="Utilisateurs" />
      <View className="flex-row gap-3">
        <StatTile label="Inscrits" value={n(stats?.users)} hint={stats ? `+${stats.users_7d} cette semaine` : undefined} />
        <StatTile label="Premium" value={n(stats?.premium)} hint={stats ? `${stats.admins} admin(s)` : undefined} />
      </View>

      <SectionHeader title="Activité" />
      <View className="flex-row gap-3">
        <StatTile label="Fermentations" value={n(stats?.fermentations)} hint={stats ? `${stats.fermentations_active} en cours` : undefined} />
        <StatTile label="Publiques" value={n(stats?.fermentations_public)} />
      </View>
      <View className="mt-3 flex-row gap-3">
        <StatTile label="Entrées 7 j" value={n(stats?.entries_7d)} />
        <StatTile label="Analyses IA" value={n(stats?.analyses_month)} hint="ce mois-ci" />
      </View>

      <SectionHeader title="Contenu" />
      <View className="flex-row gap-3">
        <StatTile label="Recettes" value={n(stats?.recipes)} hint={stats ? `${stats.recipes_premium} Premium` : undefined} />
        <StatTile label="Communauté" value={n(stats?.recipes_community)} hint="recettes d’utilisateurs" />
      </View>

      <SectionHeader title="Gérer" />
      <NavRow icon="book-outline" title="Recettes" body="Créer, modifier, passer en Premium, masquer" onPress={() => router.push('/admin/recipes')} />
      <NavRow icon="people-outline" title="Utilisateurs" body="Rechercher, donner Premium, nommer des admins" onPress={() => router.push('/admin/users')} />
    </ScrollView>
  );
}
