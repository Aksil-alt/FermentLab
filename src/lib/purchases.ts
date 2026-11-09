// Intégration RevenueCat (abonnement Premium).
// react-native-purchases contient du code natif : il faut un development build
// (`npx expo run:android` ou `eas build --profile development`). Dans Expo Go
// et sur le web, toutes ces fonctions se dégradent proprement (premium = false).

import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const PREMIUM_ENTITLEMENT = 'premium';

const apiKey = Platform.select({
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
});

const isExpoGo = Constants.executionEnvironment === 'storeClient';
export const isPurchasesAvailable = Boolean(apiKey) && Platform.OS !== 'web' && !isExpoGo;

type PurchasesModule = typeof import('react-native-purchases').default;
let purchases: PurchasesModule | null = null;
let configured = false;

async function getPurchases(): Promise<PurchasesModule | null> {
  if (!isPurchasesAvailable) return null;
  if (!purchases) {
    purchases = (await import('react-native-purchases')).default;
  }
  return purchases;
}

/** À appeler une fois la session connue : lie l'achat à l'utilisateur Supabase. */
export async function configurePurchases(userId: string) {
  const Purchases = await getPurchases();
  if (!Purchases) return;
  if (!configured) {
    Purchases.configure({ apiKey: apiKey!, appUserID: userId });
    configured = true;
  } else {
    await Purchases.logIn(userId);
  }
}

export async function logOutPurchases() {
  const Purchases = await getPurchases();
  if (Purchases && configured) await Purchases.logOut().catch(() => undefined);
}

export async function hasPremiumEntitlement(): Promise<boolean> {
  const Purchases = await getPurchases();
  if (!Purchases || !configured) return false;
  const info = await Purchases.getCustomerInfo();
  return Boolean(info.entitlements.active[PREMIUM_ENTITLEMENT]);
}

/** Offres affichées sur l'écran Premium (configurées dans le dashboard RevenueCat). */
export async function getPremiumPackages() {
  const Purchases = await getPurchases();
  if (!Purchases || !configured) return [];
  const offerings = await Purchases.getOfferings();
  return offerings.current?.availablePackages ?? [];
}

export async function purchasePackage(
  pkg: Awaited<ReturnType<typeof getPremiumPackages>>[number],
): Promise<boolean> {
  const Purchases = await getPurchases();
  if (!Purchases) return false;
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return Boolean(customerInfo.entitlements.active[PREMIUM_ENTITLEMENT]);
  } catch (e: unknown) {
    if ((e as { userCancelled?: boolean }).userCancelled) return false;
    throw e;
  }
}

export async function restorePurchases(): Promise<boolean> {
  const Purchases = await getPurchases();
  if (!Purchases) return false;
  const info = await Purchases.restorePurchases();
  return Boolean(info.entitlements.active[PREMIUM_ENTITLEMENT]);
}
