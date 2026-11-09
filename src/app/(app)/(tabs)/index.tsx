import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FermentationCard } from '@/components/fermentation/FermentationCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Avatar, EmptyState, FadeIn, SectionHeader, StatTile } from '@/components/ui/misc';
import { useStats } from '@/hooks/use-stats';
import { useTheme } from '@/hooks/use-theme';
import { daysBetween } from '@/lib/dates';
import { BUCKETS, publicUrl } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth-store';
import { useFermentationStore } from '@/stores/fermentation-store';

function greeting() {
  const h = new Date().getHours();
  if (h < 6) return 'Bonne nuit';
  if (h < 18) return 'Bonjour';
  return 'Bonsoir';
}

export default function Dashboard() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const profile = useAuthStore((s) => s.profile);
  const { items, loading, fetchMine } = useFermentationStore();
  const stats = useStats();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchMine();
  }, [fetchMine]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchMine();
    setRefreshing(false);
  }, [fetchMine]);

  const active = items.filter((f) => f.status === 'en_cours');
  const dueSoon = active.filter((f) => f.expected_end_at && daysBetween(new Date(), f.expected_end_at) <= 1);
  const recent = items.filter((f) => f.status !== 'en_cours').slice(0, 3);
  const name = profile?.display_name?.split(' ')[0] ?? profile?.username ?? '';

  return (
    <View className="flex-1 bg-linen-50 dark:bg-bark-950">
      <ScrollView
        contentContainerClassName="px-5 pb-32"
        contentContainerStyle={{ paddingTop: insets.top + 12 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* En-tête */}
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-sm text-bark-600 dark:text-linen-400">{greeting()}{name ? `, ${name}` : ''} 👋</Text>
            <Text className="mt-1 text-3xl font-bold text-bark-900 dark:text-linen-50">Vos bocaux</Text>
          </View>
          <Pressable onPress={() => router.push('/profile')} accessibilityLabel="Profil">
            <Avatar uri={publicUrl(BUCKETS.avatars, profile?.avatar_path)} name={profile?.display_name ?? profile?.username} size={44} />
          </Pressable>
        </View>

        {profile && !profile.onboarded ? (
          <FadeIn>
            <Card onPress={() => router.push('/profile/edit')} className="mt-5 flex-row items-center gap-3 border-moss-200 bg-moss-50 dark:border-moss-800 dark:bg-moss-900/40">
              <Ionicons name="sparkles-outline" size={22} color={colors.primary} />
              <Text className="flex-1 text-sm text-bark-800 dark:text-linen-100">
                Complétez votre profil (pseudo, niveau) pour des conseils adaptés.
              </Text>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Card>
          </FadeIn>
        ) : null}

        {/* Chiffres clés */}
        <View className="mt-6 flex-row gap-3">
          <StatTile label="En cours" value={String(stats.in_progress)} />
          <StatTile label="Réussite" value={stats.success_rate === null ? '—' : `${stats.success_rate} %`} />
          <StatTile label="Total" value={String(stats.total)} />
        </View>

        {dueSoon.length ? (
          <>
            <SectionHeader title="⏰ À vérifier" />
            {dueSoon.map((f, i) => (
              <FadeIn key={f.id} index={i}>
                <FermentationCard fermentation={f} />
              </FadeIn>
            ))}
          </>
        ) : null}

        <SectionHeader
          title="En cours"
          action={active.length ? <Text className="text-sm text-bark-600 dark:text-linen-400">{active.length}</Text> : null}
        />
        {active.length === 0 && !loading ? (
          <EmptyState
            icon="flask-outline"
            title="Aucune fermentation en cours"
            body="Lancez votre premier kombucha, kimchi ou levain et suivez-le jour après jour."
          >
            <Button title="Démarrer une fermentation" icon="add" onPress={() => router.push('/fermentation/new')} />
          </EmptyState>
        ) : (
          active
            .filter((f) => !dueSoon.includes(f))
            .map((f, i) => (
              <FadeIn key={f.id} index={i}>
                <FermentationCard fermentation={f} />
              </FadeIn>
            ))
        )}

        {recent.length ? (
          <>
            <SectionHeader
              title="Récemment terminées"
              action={<Button title="Tout voir" variant="ghost" size="sm" onPress={() => router.push('/journal')} />}
            />
            {recent.map((f, i) => (
              <FadeIn key={f.id} index={i}>
                <FermentationCard fermentation={f} />
              </FadeIn>
            ))}
          </>
        ) : null}
      </ScrollView>

      {/* Bouton flottant */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Nouvelle fermentation"
        onPress={() => router.push('/fermentation/new')}
        className="absolute bottom-6 right-5 h-16 w-16 items-center justify-center rounded-full bg-moss-600 shadow-lg active:scale-95 dark:bg-moss-300"
      >
        <Ionicons name="add" size={32} color={colors.background} />
      </Pressable>
    </View>
  );
}
