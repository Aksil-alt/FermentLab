import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { supabase } from './supabase';

WebBrowser.maybeCompleteAuthSession();

/** Traduit les erreurs Supabase Auth les plus courantes. */
export function authErrorMessage(error: { message?: string; code?: string } | null | undefined) {
  if (!error) return null;
  const msg = error.message ?? '';
  if (msg.includes('Invalid login credentials')) return 'Email ou mot de passe incorrect.';
  if (msg.includes('Email not confirmed')) return 'Confirmez votre adresse via l’email reçu.';
  if (msg.includes('User already registered')) return 'Un compte existe déjà avec cet email.';
  if (msg.includes('Password should be')) return 'Le mot de passe doit contenir au moins 8 caractères.';
  if (msg.includes('rate limit')) return 'Trop de tentatives, réessayez dans quelques minutes.';
  if (msg.includes('Network') || msg.includes('fetch')) return 'Connexion impossible. Vérifiez votre réseau.';
  return 'Une erreur est survenue. Réessayez.';
}

export async function signInWithEmail(email: string, password: string) {
  return supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
}

export async function signUpWithEmail(email: string, password: string, displayName: string) {
  return supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: { full_name: displayName.trim() },
      emailRedirectTo: Linking.createURL('/'),
    },
  });
}

/**
 * Connexion Google via le provider OAuth de Supabase (flux PKCE) :
 * ouvre une session navigateur, puis échange le code contre une session.
 * Nécessite un development build (le schéma fermentlab:// n'existe pas dans Expo Go)
 * et l'URL de redirection ajoutée dans Supabase > Auth > URL Configuration.
 */
export async function signInWithGoogle() {
  const redirectTo = Linking.createURL('/auth/callback');

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error || !data.url) return { error: error ?? new Error('URL OAuth manquante') };

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') return { error: null, cancelled: true };

  const { queryParams } = Linking.parse(result.url);
  const code = typeof queryParams?.code === 'string' ? queryParams.code : null;
  if (!code) return { error: new Error(String(queryParams?.error_description ?? 'Connexion Google annulée')) };

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  return { error: exchangeError };
}

export async function sendPasswordReset(email: string) {
  return supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: Linking.createURL('/'),
  });
}
