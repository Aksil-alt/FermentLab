import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Platform, Pressable, Text } from 'react-native';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: ComponentProps<typeof Ionicons>['name'];
  loading?: boolean;
  disabled?: boolean;
  size?: 'md' | 'sm';
  className?: string;
}

const variants: Record<Variant, { box: string; text: string; icon: string }> = {
  primary: { box: 'bg-moss-600 dark:bg-moss-300', text: 'text-linen-50 dark:text-bark-900', icon: '#FBF9F4' },
  secondary: {
    box: 'bg-linen-200 border border-linen-300 dark:bg-bark-800 dark:border-bark-700',
    text: 'text-bark-800 dark:text-linen-100',
    icon: '#4F6B3A',
  },
  ghost: { box: 'bg-transparent', text: 'text-moss-700 dark:text-moss-300', icon: '#62813F' },
  danger: { box: 'bg-transparent border border-clay-500/40', text: 'text-clay-600 dark:text-clay-300', icon: '#B8693F' },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading,
  disabled,
  size = 'md',
  className = '',
}: ButtonProps) {
  const v = variants[variant];
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={() => {
        if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.();
      }}
      className={`flex-row items-center justify-center gap-2 rounded-2xl active:opacity-80 ${
        size === 'md' ? 'h-14 px-6' : 'h-10 px-4'
      } ${v.box} ${inactive ? 'opacity-50' : ''} ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#FBF9F4' : '#4F6B3A'} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={size === 'md' ? 20 : 16} color={v.icon} /> : null}
          <Text className={`font-semibold ${size === 'md' ? 'text-base' : 'text-sm'} ${v.text}`}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}
