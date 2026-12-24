import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge, Chip } from '@/components/ui/Chip';
import { Avatar, SectionHeader, StatTile } from '@/components/ui/misc';
import { Screen } from '@/components/ui/Screen';
import { useStats } from '@/hooks/use-stats';
import { useTheme } from '@/hooks/use-theme';
import { CATEGORIES, LEVEL_LABELS } from '@/lib/ferment-catalog';
import { BUCKETS, publicUrl } from '@/lib/supabase';
import { useAuthStore, useIsAdmin, useIsPremium } from '@/stores/auth-store';
import { useFermentationStore } from '@/stores/fermentation-store';
import { type ThemePreference, useSettingsStore } from '@/stores/settings-store';
import { deleteAccount } from '@/lib/account';
import { showAlert } from '@/lib/alert';

const THEMES: { key: ThemePreference; label: string; emoji: string }[] = [
  { key: 'system', label: 'Auto', emoji: '📱' },
  { key: 'light', label: 'Clair', emoji: '☀️' },
  { key: 'dark', label: 'Sombre', emoji: '🌙' },
];

function Row({ icon, label, onPress }: { icon: ComponentProps<typeof Ionicons>['name']; label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} className="flex-row items-center py-3.5 active:opacity-60">
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text className="ml-3 flex-1 text-base text-bark-800 dark:text-linen-100">{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

export default function Profile() {
  const profile = useAuthStore((s) => s.profile);
  const session = useAuthStore((s) => s.session);
  const signOut = useAuthStore((s) => s.signOut);
  const resetFermentations = useFermentationStore((s) => s.reset);
  const isPremium = useIsPremium();
  const isAdmin = useIsAdmin();
  const stats = useStats();
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  const [deleting, setDeleting] = useState(false);

  async function removeAccount() {
    if (!session) return;
    setDeleting(true);
    try {
      await deleteAccount(session.user.id);
      resetFermentations();
      await signOut();
    } catch (e) {
      showAlert('Erreur', (e as Error).message);
    } finally {
      setDeleting(false);
    }
  }

  const displayName = profile?.display_name ?? profile?.username ?? 'Fermenteur';

  return (
    <Screen className="pt-3">
      <View className="items-center pt-4">
        <Avatar uri={publicUrl(BUCKETS.avatars, profile?.avatar_path)} name={displayName} size={96} />
        <Text className="mt-4 text-2xl font-bold text-bark-900 dark:text-linen-50">{displayName}</Text>
        {profile?.username ? <Text className="text-sm text-bark-600 dark:text-linen-400">@{profile.username}</Text> : null}
        <View className="mt-3 flex-row gap-2">
          <Badge label={LEVEL_LABELS[profile?.level ?? 'debutant']} tone="success" />
          {isPremium ? <Badge label="★ Premium" tone="premium" /> : null}
          {isAdmin ? <Badge label="Admin" tone="danger" /> : null}
        </View>
        {profile?.bio ? <Text className="mt-3 text-center text-base text-bark-700 dark:text-linen-200">{profile.bio}</Text> : null}
      </View>

      <View className="mt-6 flex-row gap-3">
        <StatTile label="Fermentations" value={String(stats.total)} />
        <StatTile label="Spécialité" value={stats.topCategory ? CATEGORIES[stats.topCategory].emoji : '—'} hint={stats.topCategory ? CATEGORIES[stats.topCategory].label : undefined} />
      </View>

      {!isPremium ? (
        <Card onPress={() => router.push('/premium')} className="mt-5 border-clay-300 bg-[#FBEFE6] dark:border-clay-600 dark:bg-[#33241A]">
          <View className="flex-row items-center">
            <Text className="text-3xl">✨</Text>
            <View className="ml-3 flex-1">
              <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">FermentLab Premium</Text>
              <Text className="text-sm text-bark-600 dark:text-linen-300">Analyses IA illimitées, recettes exclusives, marketplace.</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#B8693F" />
          </View>
        </Card>
      ) : null}

      <SectionHeader title="Apparence" />
      <View className="flex-row flex-wrap">
        {THEMES.map((t) => (
          <Chip key={t.key} label={t.label} emoji={t.emoji} selected={theme === t.key} onPress={() => setTheme(t.key)} />
        ))}
      </View>

      <SectionHeader title="Compte" />
      <Card className="py-1">
        <Row icon="person-outline" label="Modifier mon profil" onPress={() => router.push('/profile/edit')} />
        <View className="h-px bg-linen-200 dark:bg-bark-700" />
        <Row icon="star-outline" label={isPremium ? 'Gérer mon abonnement' : 'Passer à Premium'} onPress={() => router.push('/premium')} />
        <View className="h-px bg-linen-200 dark:bg-bark-700" />
        <Row icon="chatbubbles-outline" label="Mes messages" onPress={() => router.push('/messages')} />
        <View className="h-px bg-linen-200 dark:bg-bark-700" />
        <Row icon="shield-checkmark-outline" label="Conseils de sécurité" onPress={() => router.push('/safety')} />
      </Card>

      {isAdmin ? (
        <>
          <SectionHeader title="Administration" />
          <Card className="py-1">
            <Row icon="speedometer-outline" label="Tableau de bord admin" onPress={() => router.push('/admin')} />
          </Card>
        </>
      ) : null}

      <Text className="mb-4 mt-6 text-center text-xs text-bark-600 dark:text-linen-400">{session?.user.email}</Text>
      <Button
        title="Se déconnecter"
        variant="danger"
        icon="log-out-outline"
        onPress={() =>
          showAlert('Se déconnecter ?', undefined, [
            { text: 'Annuler', style: 'cancel' },
            {
              text: 'Se déconnecter',
              style: 'destructive',
              onPress: async () => {
                resetFermentations();
                await signOut();
              },
            },
          ])
        }
      />
      <Button
        title="Supprimer mon compte"
        variant="ghost"
        size="sm"
        className="mt-3"
        loading={deleting}
        onPress={() =>
          showAlert('Supprimer votre compte ?', 'Profil, fermentations, photos, recettes, annonces et messages seront effacés. C’est définitif.', [
            { text: 'Annuler', style: 'cancel' },
            { text: 'Supprimer définitivement', style: 'destructive', onPress: removeAccount },
          ])
        }
      />
    </Screen>
  );
}
