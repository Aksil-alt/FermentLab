import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import type { ComponentProps, ReactNode } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

/** Apparition douce, décalée selon l'index (listes). */
export function FadeIn({ children, index = 0 }: { children: ReactNode; index?: number }) {
  return <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 60).springify().damping(18)}>{children}</Animated.View>;
}

export function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View className="mb-3 mt-7 flex-row items-center justify-between">
      <Text className="text-lg font-bold text-bark-900 dark:text-linen-50">{title}</Text>
      {action}
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  children,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <View className="items-center rounded-3xl border border-dashed border-linen-400 px-6 py-10 dark:border-bark-600">
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-moss-100 dark:bg-moss-900">
        <Ionicons name={icon} size={28} color="#62813F" />
      </View>
      <Text className="mb-1 text-center text-base font-semibold text-bark-900 dark:text-linen-50">{title}</Text>
      <Text className="mb-5 text-center text-sm leading-5 text-bark-600 dark:text-linen-400">{body}</Text>
      {children}
    </View>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <View className="h-2 overflow-hidden rounded-full bg-linen-200 dark:bg-bark-700">
      <View className="h-full rounded-full bg-moss-500 dark:bg-moss-300" style={{ width: `${Math.round(value * 100)}%` }} />
    </View>
  );
}

export function Avatar({ uri, name, size = 48 }: { uri?: string | null; name?: string | null; size?: number }) {
  const initials = (name ?? '?')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  if (uri) {
    return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} contentFit="cover" />;
  }
  return (
    <View
      className="items-center justify-center bg-moss-200 dark:bg-moss-800"
      style={{ width: size, height: size, borderRadius: size / 2 }}
    >
      <Text className="font-bold text-moss-800 dark:text-moss-100" style={{ fontSize: size * 0.38 }}>
        {initials}
      </Text>
    </View>
  );
}

export function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <View className="flex-1 rounded-3xl border border-linen-300 bg-white p-4 dark:border-bark-700 dark:bg-bark-800">
      <Text className="text-xs font-medium uppercase tracking-wide text-bark-600 dark:text-linen-400">{label}</Text>
      <Text className="mt-1 text-2xl font-bold text-bark-900 dark:text-linen-50">{value}</Text>
      {hint ? <Text className="mt-0.5 text-xs text-bark-600 dark:text-linen-400">{hint}</Text> : null}
    </View>
  );
}
