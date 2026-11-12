import { useCallback, useEffect, useState } from 'react';
import { FlatList, Text, TextInput, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Chip';
import { Avatar, EmptyState } from '@/components/ui/misc';
import { useTheme } from '@/hooks/use-theme';
import { listUsers, setUserPremium, setUserRole } from '@/lib/admin';
import { formatDate } from '@/lib/dates';
import { LEVEL_LABELS } from '@/lib/ferment-catalog';
import { useAuthStore } from '@/stores/auth-store';
import type { AdminUser } from '@/types';
import { showAlert } from '@/lib/alert';

export default function AdminUsers() {
  const { colors } = useTheme();
  const myId = useAuthStore((s) => s.session?.user.id);
  const loadProfile = useAuthStore((s) => s.loadProfile);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (q: string) => {
    setLoading(true);
    try {
      setUsers(await listUsers(q));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Recherche avec un léger délai pendant la frappe.
  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
  }, [search, load]);

  async function run(action: () => Promise<void>) {
    try {
      await action();
      await load(search);
      loadProfile();
    } catch (e) {
      showAlert('Erreur', (e as Error).message);
    }
  }

  function openActions(u: AdminUser) {
    const isMe = u.id === myId;
    const name = u.display_name ?? u.username ?? u.email;
    showAlert(name, u.email, [
      u.is_premium
        ? { text: 'Retirer Premium', style: 'destructive', onPress: () => run(() => setUserPremium(u.id, false)) }
        : { text: 'Offrir Premium', onPress: () => run(() => setUserPremium(u.id, true)) },
      ...(isMe
        ? []
        : [
            u.role === 'admin'
              ? { text: 'Retirer le rôle admin', style: 'destructive' as const, onPress: () => run(() => setUserRole(u.id, 'user')) }
              : {
                  text: 'Nommer admin',
                  onPress: () =>
                    showAlert('Nommer admin ?', `${name} pourra gérer les recettes et les utilisateurs.`, [
                      { text: 'Annuler', style: 'cancel' },
                      { text: 'Confirmer', onPress: () => run(() => setUserRole(u.id, 'admin')) },
                    ]),
                },
          ]),
      { text: 'Fermer', style: 'cancel' },
    ]);
  }

  return (
    <FlatList
      className="flex-1 bg-linen-50 dark:bg-bark-950"
      contentContainerClassName="px-5 pb-12 pt-2"
      data={users}
      keyExtractor={(u) => u.id}
      refreshing={loading}
      onRefresh={() => load(search)}
      ListHeaderComponent={
        <View>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher : email, pseudo, nom"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            className="mb-3 rounded-2xl border border-linen-300 bg-white px-4 py-3.5 text-base text-bark-900 dark:border-bark-700 dark:bg-bark-800 dark:text-linen-50"
          />
          <Text className="mb-3 text-xs text-bark-600 dark:text-linen-400">
            {error ?? `${users.length} utilisateur(s) · touchez une ligne pour agir`}
          </Text>
        </View>
      }
      renderItem={({ item: u }) => (
        <Card onPress={() => openActions(u)} className="mb-3">
          <View className="flex-row items-center gap-3">
            <Avatar name={u.display_name ?? u.username ?? u.email} size={40} />
            <View className="flex-1">
              <Text numberOfLines={1} className="text-base font-semibold text-bark-900 dark:text-linen-50">
                {u.display_name ?? u.username ?? 'Sans nom'}
                {u.id === myId ? '  (vous)' : ''}
              </Text>
              <Text numberOfLines={1} className="text-sm text-bark-600 dark:text-linen-400">
                {u.email}
              </Text>
            </View>
          </View>
          <View className="mt-3 flex-row flex-wrap gap-2">
            {u.role === 'admin' ? <Badge label="Admin" tone="danger" /> : null}
            {u.is_premium ? <Badge label="★ Premium" tone="premium" /> : null}
            <Badge label={LEVEL_LABELS[u.level]} />
            <Badge label={`${u.fermentation_count} fermentation(s)`} />
            <Badge label={`Inscrit le ${formatDate(u.created_at)}`} />
          </View>
        </Card>
      )}
      ListEmptyComponent={loading ? undefined : <EmptyState icon="people-outline" title="Aucun utilisateur" body="Aucun compte ne correspond à cette recherche." />}
    />
  );
}
