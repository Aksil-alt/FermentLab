import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  className?: string;
}

const base = 'rounded-3xl border border-linen-300 bg-white p-4 dark:border-bark-700 dark:bg-bark-800';

export function Card({ children, onPress, className = '' }: CardProps) {
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} className={`${base} active:scale-[0.98] active:opacity-90 ${className}`}>
        {children}
      </Pressable>
    );
  }
  return <View className={`${base} ${className}`}>{children}</View>;
}
