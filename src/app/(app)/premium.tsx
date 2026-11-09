import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { useTheme } from '@/hooks/use-theme';
import {
  getPremiumPackages,
  isPurchasesAvailable,
  purchasePackage,
  restorePurchases,
} from '@/lib/purchases';
import { useAuthStore, useIsPremium } from '@/stores/auth-store';

type Pkg = Awaited<ReturnType<typeof getPremiumPackages>>[number];

const PERKS = [
  { icon: 'sparkles', title: 'Analyse IA illimitée', body: 'Détection de moisissures et conseils sur chaque photo.' },
  { icon: 'book', title: 'Recettes exclusives', body: 'Tempeh, fromages affinés, miso… par des experts.' },
  { icon: 'stats-chart', title: 'Statistiques avancées', body: 'Réussite par type, tendances et températures.' },
  { icon: 'storefront', title: 'Vendre sur la marketplace', body: 'Proposez vos starters, kits et bocaux.' },
] as const;

export default function Premium() {
  const { colors } = useTheme();
  const isPremium = useIsPremium();
  const loadProfile = useAuthStore((s) => s.loadProfile);
  const [packages, setPackages] = useState<Pkg[]>([]);
  const [selected, setSelected] = useState<Pkg | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getPremiumPackages()
      .then((p) => {
        setPackages(p);
        setSelected(p.find((x) => x.packageType === 'ANNUAL') ?? p[0] ?? null);
      })
      .catch(() => setPackages([]));
  }, []);

  async function buy() {
    if (!selected) return;
    setBusy(true);
    try {
      const ok = await purchasePackage(selected);
      if (ok) {
        // Le webhook RevenueCat met à jour le profil côté serveur ; on recharge.
        setTimeout(loadProfile, 2000);
        Alert.alert('Bienvenue dans Premium 🎉', 'Merci pour votre soutien !');
        router.back();
      }
    } catch {
      Alert.alert('Paiement', 'L’achat n’a pas pu aboutir.');
    } finally {
      setBusy(false);
    }
  }

  async function restore() {
    setBusy(true);
    const ok = await restorePurchases().catch(() => false);
    setBusy(false);
    if (ok) setTimeout(loadProfile, 2000);
    Alert.alert('Restauration', ok ? 'Votre abonnement a été restauré.' : 'Aucun abonnement trouvé.');
  }

  return (
    <Screen
      noTopInset
      className="pt-2"
      footer={
        isPremium ? (
          <Button title="Vous êtes Premium ✨" variant="secondary" disabled />
        ) : (
          <View>
            <Button
              title={isPurchasesAvailable ? 'Continuer' : 'Bientôt disponible'}
              icon="star"
              onPress={buy}
              loading={busy}
              disabled={!isPurchasesAvailable || !selected}
            />
            <Button title="Restaurer un achat" variant="ghost" size="sm" className="mt-1" onPress={restore} disabled={!isPurchasesAvailable} />
          </View>
        )
      }
    >
      <View className="items-center pt-2">
        <Text style={{ fontSize: 56 }}>✨</Text>
        <Text className="mt-3 text-3xl font-bold text-bark-900 dark:text-linen-50">FermentLab Premium</Text>
        <Text className="mt-2 text-center text-base text-bark-600 dark:text-linen-300">
          L’outil complet des fermenteurs passionnés.
        </Text>
      </View>

      <View className="mt-8 gap-5">
        {PERKS.map((p) => (
          <View key={p.title} className="flex-row items-start">
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-moss-100 dark:bg-moss-900">
              <Ionicons name={p.icon} size={20} color={colors.primary} />
            </View>
            <View className="ml-4 flex-1">
              <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">{p.title}</Text>
              <Text className="mt-0.5 text-sm text-bark-600 dark:text-linen-400">{p.body}</Text>
            </View>
          </View>
        ))}
      </View>

      {!isPremium && packages.length ? (
        <View className="mt-8 gap-3">
          {packages.map((pkg) => {
            const active = selected?.identifier === pkg.identifier;
            return (
              <Pressable
                key={pkg.identifier}
                onPress={() => setSelected(pkg)}
                className={`flex-row items-center rounded-3xl border-2 p-4 ${
                  active ? 'border-moss-600 bg-moss-50 dark:border-moss-300 dark:bg-moss-900/40' : 'border-linen-300 bg-white dark:border-bark-700 dark:bg-bark-800'
                }`}
              >
                <View className="flex-1">
                  <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">{pkg.product.title}</Text>
                  <Text className="text-sm text-bark-600 dark:text-linen-400">{pkg.product.priceString}</Text>
                </View>
                <Ionicons name={active ? 'radio-button-on' : 'radio-button-off'} size={22} color={colors.primary} />
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {!isPurchasesAvailable && !isPremium ? (
        <Text className="mt-8 text-center text-xs text-bark-600 dark:text-linen-400">
          Les abonnements seront activés dans la version publiée de l’application.
        </Text>
      ) : null}
    </Screen>
  );
}
