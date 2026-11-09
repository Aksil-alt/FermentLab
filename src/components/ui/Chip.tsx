import { Pressable, Text } from 'react-native';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  emoji?: string;
}

export function Chip({ label, selected, onPress, emoji }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`mr-2 mb-2 flex-row items-center rounded-full border px-4 py-2 ${
        selected
          ? 'border-moss-600 bg-moss-600 dark:border-moss-300 dark:bg-moss-300'
          : 'border-linen-300 bg-white dark:border-bark-700 dark:bg-bark-800'
      }`}
    >
      {emoji ? <Text className="mr-1.5 text-sm">{emoji}</Text> : null}
      <Text
        className={`text-sm font-medium ${
          selected ? 'text-linen-50 dark:text-bark-900' : 'text-bark-700 dark:text-linen-200'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/** Petit badge non interactif. */
export function Badge({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'premium' }) {
  const tones = {
    neutral: 'bg-linen-200 text-bark-700 dark:bg-bark-700 dark:text-linen-200',
    success: 'bg-moss-100 text-moss-800 dark:bg-moss-800 dark:text-moss-100',
    warning: 'bg-[#F6E7C8] text-[#7A5A12] dark:bg-[#4A3B16] dark:text-[#F3D99A]',
    danger: 'bg-[#F5D9D2] text-[#8E2F20] dark:bg-[#4A221B] dark:text-[#F2B4A7]',
    premium: 'bg-clay-400 text-white',
  };
  return (
    <Text className={`self-start overflow-hidden rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {label}
    </Text>
  );
}
