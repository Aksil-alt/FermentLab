// Abonnement Premium via Stripe (Checkout + portail client).
// Le paiement se fait sur la page sécurisée de Stripe ; l'activation du Premium
// est faite par le serveur (webhook), jamais par l'application.

import { FunctionsHttpError } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { supabase } from './supabase';

export type Plan = 'monthly' | 'yearly';

export interface Subscription {
  status: string | null;
  plan: Plan | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
}

/** Adresse où revenir après Stripe (web : l'onglet de l'appli ; mobile : deep link). */
const returnUrl = () => Linking.createURL('/premium');

async function invoke(fn: string, body: Record<string, unknown>): Promise<string> {
  const { data, error } = await supabase.functions.invoke<{ url: string }>(fn, { body });
  if (error) {
    if (error instanceof FunctionsHttpError) {
      const payload = await error.context.json().catch(() => ({}));
      throw new Error(payload.message ?? payload.error ?? 'Paiement indisponible pour le moment.');
    }
    throw new Error('Paiement indisponible, vérifiez votre connexion.');
  }
  if (!data?.url) throw new Error('Paiement indisponible pour le moment.');
  return data.url;
}

/**
 * Ouvre une page Stripe. Mobile : navigateur intégré qui se referme au retour.
 * Web : nouvel onglet (Stripe refuse de s'afficher dans un cadre).
 * Retourne quand l'utilisateur est revenu (mobile) ou immédiatement (web).
 */
async function openStripePage(url: string) {
  if (Platform.OS === 'web') {
    window.open(url, '_blank', 'noopener');
    return;
  }
  await WebBrowser.openAuthSessionAsync(url, returnUrl());
}

export async function startCheckout(plan: Plan) {
  const url = await invoke('create-checkout', { plan, returnUrl: returnUrl() });
  await openStripePage(url);
}

export async function openCustomerPortal() {
  const url = await invoke('customer-portal', { returnUrl: returnUrl() });
  await openStripePage(url);
}

export async function getMySubscription(): Promise<Subscription | null> {
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) return null;
  const { data } = await supabase
    .from('subscriptions')
    .select('status, plan, current_period_end, cancel_at_period_end')
    .eq('user_id', userId)
    .maybeSingle();
  return (data as Subscription | null) ?? null;
}
