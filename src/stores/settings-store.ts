import { kvStorage } from '@/lib/kv-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemePreference = 'system' | 'light' | 'dark';

interface SettingsState {
  theme: ThemePreference;
  hasSeenOnboarding: boolean;
  setTheme: (theme: ThemePreference) => void;
  completeOnboarding: () => void;
}

/** Préférences locales, persistées sur l'appareil. */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      hasSeenOnboarding: false,
      setTheme: (theme) => set({ theme }),
      completeOnboarding: () => set({ hasSeenOnboarding: true }),
    }),
    {
      name: 'fermentlab-settings',
      storage: createJSONStorage(() => kvStorage),
    },
  ),
);
