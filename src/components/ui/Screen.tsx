import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  /** Retire la marge haute (écrans avec en-tête de navigation). */
  noTopInset?: boolean;
  className?: string;
  footer?: ReactNode;
}

export function Screen({ children, scroll = true, noTopInset, className = '', footer }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const content = scroll ? (
    <ScrollView
      contentContainerClassName={`px-5 pb-10 ${className}`}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View className={`flex-1 px-5 ${className}`}>{children}</View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-linen-50 dark:bg-bark-950"
      style={{ paddingTop: noTopInset ? 0 : insets.top }}
    >
      {content}
      {footer ? (
        <View
          className="border-t border-linen-300 bg-linen-50 px-5 pt-3 dark:border-bark-700 dark:bg-bark-950"
          style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        >
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}
