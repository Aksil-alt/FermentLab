import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { LayoutAnimation, Pressable, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import type { Severity, TroubleshootingItem } from '@/types';

export const SEVERITY_STYLE: Record<Severity, { dot: string; label: string }> = {
  info: { dot: '🟢', label: 'Normal' },
  warning: { dot: '🟠', label: 'À corriger' },
  danger: { dot: '🔴', label: 'À jeter' },
};

/** Guide de dépannage en accordéon : problème → cause → solution. */
export function Troubleshooting({ items }: { items: TroubleshootingItem[] }) {
  const { colors } = useTheme();
  const [open, setOpen] = useState<number | null>(null);

  return (
    <View className="overflow-hidden rounded-3xl border border-linen-300 bg-white dark:border-bark-700 dark:bg-bark-800">
      {items.map((item, i) => {
        const expanded = open === i;
        const sev = SEVERITY_STYLE[item.severity];
        return (
          <View key={item.problem} className={i ? 'border-t border-linen-200 dark:border-bark-700' : ''}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              onPress={() => {
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setOpen(expanded ? null : i);
              }}
              className="flex-row items-center gap-3 px-4 py-3.5 active:opacity-70"
            >
              <Text>{sev.dot}</Text>
              <Text className="flex-1 text-base font-medium text-bark-900 dark:text-linen-50">{item.problem}</Text>
              <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
            </Pressable>
            {expanded ? (
              <View className="gap-2 px-4 pb-4 pl-11">
                <Text className="text-xs font-semibold uppercase tracking-wide text-bark-600 dark:text-linen-400">{sev.label}</Text>
                <Text className="text-sm leading-5 text-bark-700 dark:text-linen-200">
                  <Text className="font-semibold">Cause : </Text>
                  {item.cause}
                </Text>
                <Text className="text-sm leading-5 text-bark-700 dark:text-linen-200">
                  <Text className="font-semibold">Solution : </Text>
                  {item.solution}
                </Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
