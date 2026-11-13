import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { FREE_AI_ANALYSES_PER_MONTH, PREMIUM_PERKS, PREMIUM_PLANS } from '@/content/premium';
import { useTheme } from '@/hooks/use-theme';
import { showAlert } from '@/lib/alert';
import { getMySubscription, openCustomerPortal, type Plan, startCheckout, type Subscription } from '@/lib/billing';
import { formatDate } from '@/lib/dates';
import { useAuthStore, useIsPremium } from '@/stores/auth-store';

/** Stripe est en mode test tant que la clé est une clé de test (affiché pour éviter toute confusion). */
const TEST_MODE = true;

export default function Premium() {
  const { colors } = useTheme();
  const { checkout } = useLocalSearchParams<{ checkout?: string }>();
  const isPremium = useIsPremium();
  const profile = useAuthStore((s) => s.profile);
  const loadProfile = useAuthStore((s) => s.loadProfile);
  const [plan, setPlan] = useState<Plan>('yearly');
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const poll = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    await loadProfile();
    setSubscription(await getMySubscription());
  }, [loadProfile]);

  /** Après un paiement, le serveur active Premium en quelques secondes : on vérifie régulièrement. */
  const waitForActivation = useCallback(() => {
    setWaiting(true);
    if (poll.current) clearInterval(poll.current);
    let tries = 0;
    poll.current = setInterval(async () => {
      tries += 1;
      await refresh();
      if (useAuthStore.getState().profile?.is_premium || tries >= 40) {
        if (poll.current) clearInterval(poll.current);
        setWaiting(false);
      }
    }, 3000);
  }, [refresh]);

  useEffect(() => () => {
    if (poll.current) clearInterval(poll.current);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  // Retour depuis Stripe (paramètre ajouté par checkout-return) ou retour sur l'onglet / l'appli.
  useEffect(() => {
    if (checkout === 'success') waitForActivation();
  }, [checkout, waitForActivation]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  async function subscribe() {
    setBusy(true);
    try {
      await startCheckout(plan);
      if (Platform.OS === 'web') {
        showAlert(
          'Paiement ouvert dans un nouvel onglet',
          'Terminez le paiement dans l’onglet Stripe. Premium s’activera ici automatiquement.',
        );
      }
      waitForActivation();
    } catch (e) {
      showAlert('Paiement', (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function manage() {
    setBusy(true);
    try {
      await openCustomerPortal();
      refresh();
    } catch (e) {
      showAlert('Abonnement', (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const activeSub = subscription && ['active', 'trialing', 'past_due'].includes(subscription.status ?? '');
  const giftedPremium = isPremium && !activeSub && !profile?.premium_expires_at;

  const footer = isPremium ? (
    activeSub ? (
      <Button title="Gérer mon abonnement" icon="settings-outline" variant="secondary" onPress={manage} loading={busy} />
    ) : (
      <Button title="Vous êtes Premium ✨" variant="secondary" disabled />
    )
  ) : waiting ? (
    <Button title="Activation en cours…" loading disabled />
  ) : (
    <Button title="S’abonner" icon="star" onPress={subscribe} loading={busy} />
  );

  return (
    <Screen noTopInset className="pt-2" footer={footer}>
      <View className="items-center pt-2">
        <Text style={{ fontSize: 56 }}>✨</Text>
        <Text className="mt-3 text-3xl font-bold text-bark-900 dark:text-linen-50">FermentLab Premium</Text>
        <Text className="mt-2 text-center text-base text-bark-600 dark:text-linen-300">
          L’outil complet des fermenteurs passionnés.
        </Text>
      </View>

      {isPremium ? (
        <Card className="mt-6 border-moss-200 bg-moss-50 dark:border-moss-800 dark:bg-moss-900/40">
          <View className="flex-row items-center gap-2">
            <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
            <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">Premium est actif</Text>
          </View>
          <Text className="mt-2 text-sm leading-5 text-bark-700 dark:text-linen-200">
            {giftedPremium
              ? 'Premium vous a été offert, sans date de fin.'
              : activeSub && subscription?.current_period_end
                ? subscription.cancel_at_period_end
                  ? `Abonnement ${subscription.plan === 'yearly' ? 'annuel' : 'mensuel'} résilié : il reste actif jusqu’au ${formatDate(subscription.current_period_end)}.`
                  : `Abonnement ${subscription.plan === 'yearly' ? 'annuel' : 'mensuel'}, prochain renouvellement le ${formatDate(subscription.current_period_end)}.`
                : 'Merci pour votre soutien !'}
          </Text>
        </Card>
      ) : null}

      {waiting && !isPremium ? (
        <Card className="mt-6">
          <Text className="text-sm leading-5 text-bark-700 dark:text-linen-200">
            ⏳ En attente de la confirmation du paiement. Cela prend quelques secondes après la validation sur Stripe.
          </Text>
        </Card>
      ) : null}

      <View className="mt-8 gap-5">
        {PREMIUM_PERKS.map((p) => (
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

      {!isPremium ? (
        <>
          <View className="mt-8 gap-3">
            {PREMIUM_PLANS.map((p) => {
              const active = plan === p.key;
              return (
                <Pressable
                  key={p.key}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  onPress={() => setPlan(p.key)}
                  className={`flex-row items-center rounded-3xl border-2 p-4 ${
                    active
                      ? 'border-moss-600 bg-moss-50 dark:border-moss-300 dark:bg-moss-900/40'
                      : 'border-linen-300 bg-white dark:border-bark-700 dark:bg-bark-800'
                  }`}
                >
                  <View className="flex-1">
                    <View className="flex-row items-center gap-2">
                      <Text className="text-base font-semibold text-bark-900 dark:text-linen-50">{p.title}</Text>
                      {p.badge ? (
                        <Text className="overflow-hidden rounded-full bg-clay-400 px-2 py-0.5 text-[11px] font-bold text-white">{p.badge}</Text>
                      ) : null}
                    </View>
                    <Text className="mt-0.5 text-sm text-bark-600 dark:text-linen-400">{p.hint}</Text>
                  </View>
                  <View className="mr-3 items-end">
                    <Text className="text-lg font-bold text-bark-900 dark:text-linen-50">{p.price}</Text>
                    <Text className="text-xs text-bark-600 dark:text-linen-400">{p.period}</Text>
                  </View>
                  <Ionicons name={active ? 'radio-button-on' : 'radio-button-off'} size={22} color={colors.primary} />
                </Pressable>
              );
            })}
          </View>

          <Text className="mt-6 text-center text-sm text-bark-600 dark:text-linen-400">
            Version gratuite : recettes de base et {FREE_AI_ANALYSES_PER_MONTH} analyses photo par mois.
          </Text>
          <Text className="mt-2 text-center text-xs text-bark-600 dark:text-linen-400">
            Paiement sécurisé par Stripe. Résiliable à tout moment depuis cet écran.
          </Text>
          {TEST_MODE ? (
            <Text className="mt-3 rounded-2xl bg-[#FBF3E1] px-4 py-3 text-center text-xs text-[#7A5A12] dark:bg-[#3A2F14] dark:text-[#F3D99A]">
              Mode test : aucun vrai paiement. Carte de test 4242 4242 4242 4242, date future, CVC au choix.
            </Text>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}
