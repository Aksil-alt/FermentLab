import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Fermentation } from '@/types';

import { CATEGORIES } from './ferment-catalog';
import { supabase } from './supabase';

const CHANNEL_ID = 'fermentations';

// Les notifications n'existent pas dans le navigateur.
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Rappels de fermentation',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/**
 * Planifie les rappels « intelligents » d'une fermentation selon son type
 * (notifications locales, fonctionnent même dans Expo Go) et les enregistre.
 */
export async function scheduleFermentationReminders(fermentation: Fermentation) {
  const granted = await ensureNotificationPermission();
  const start = new Date(fermentation.started_at).getTime();
  const plan = CATEGORIES[fermentation.category].reminders
    .map((r) => ({ ...r, at: new Date(start + r.afterHours * 3_600_000) }))
    .filter((r) => r.at.getTime() > Date.now());

  if (granted) {
    for (const r of plan) {
      await Notifications.scheduleNotificationAsync({
        identifier: `${fermentation.id}-${r.afterHours}`,
        content: {
          title: `${CATEGORIES[fermentation.category].emoji} ${r.title}`,
          body: `${fermentation.title} — ${r.body}`,
          data: { url: `/fermentation/${fermentation.id}` },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: r.at,
          channelId: CHANNEL_ID,
        },
      });
    }
  }

  if (plan.length) {
    await supabase.from('reminders').insert(
      plan.map((r) => ({
        fermentation_id: fermentation.id,
        user_id: fermentation.user_id,
        title: r.title,
        body: r.body,
        remind_at: r.at.toISOString(),
      })),
    );
  }
}

export async function cancelFermentationReminders(fermentationId: string) {
  if (Platform.OS === 'web') return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith(fermentationId))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}
