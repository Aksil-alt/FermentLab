import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';

import { configurePurchases, logOutPurchases } from '@/lib/purchases';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/types';

interface AuthState {
  session: Session | null;
  profile: Profile | null;
  initialized: boolean;
  init: () => () => void;
  loadProfile: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<Profile, 'username' | 'display_name' | 'bio' | 'level' | 'avatar_path' | 'favorite_categories' | 'onboarded'>>) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  profile: null,
  initialized: false,

  /** Écoute la session Supabase. Retourne la fonction de désabonnement. */
  init: () => {
    supabase.auth.getSession().then(({ data }) => {
      set({ session: data.session, initialized: true });
      if (data.session) get().loadProfile();
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const previous = get().session?.user.id;
      set({ session, initialized: true });
      if (!session) {
        set({ profile: null });
      } else if (session.user.id !== previous) {
        // setTimeout : évite d'appeler Supabase à l'intérieur du callback (deadlock connu).
        setTimeout(() => get().loadProfile(), 0);
      }
    });

    return () => data.subscription.unsubscribe();
  },

  loadProfile: async () => {
    const user = get().session?.user;
    if (!user) return;
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
    if (data) set({ profile: data as Profile });
    configurePurchases(user.id).catch((e) => console.warn('[RevenueCat]', e));
  },

  updateProfile: async (patch) => {
    const user = get().session?.user;
    if (!user) return { error: 'Non connecté' };
    const { data, error } = await supabase.from('profiles').update(patch).eq('id', user.id).select().single();
    if (error) {
      if (error.code === '23505') return { error: 'Ce pseudo est déjà pris.' };
      if (error.code === '23514') return { error: 'Pseudo invalide (3 à 24 lettres, chiffres, _ ou .).' };
      return { error: 'Impossible d’enregistrer le profil.' };
    }
    set({ profile: data as Profile });
    return { error: null };
  },

  signOut: async () => {
    await logOutPurchases();
    await supabase.auth.signOut();
    set({ session: null, profile: null });
  },
}));

export const useIsAdmin = () => useAuthStore((s) => s.profile?.role === 'admin');

export const useIsPremium = () =>
  useAuthStore((s) => {
    const p = s.profile;
    if (!p?.is_premium) return false;
    return !p.premium_expires_at || new Date(p.premium_expires_at) > new Date();
  });
