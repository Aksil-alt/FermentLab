import { useState } from 'react';
import { Text, TextInput, type TextInputProps, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string | null;
  hint?: string;
  suffix?: string;
}

export function TextField({ label, error, hint, suffix, multiline, onFocus, onBlur, ...props }: TextFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View className="mb-4">
      {label ? <Text className="mb-1.5 text-sm font-medium text-bark-700 dark:text-linen-200">{label}</Text> : null}
      <View
        className={`flex-row items-center rounded-2xl border bg-white px-4 dark:bg-bark-800 ${
          error
            ? 'border-clay-500'
            : focused
              ? 'border-moss-500 dark:border-moss-300'
              : 'border-linen-300 dark:border-bark-700'
        }`}
      >
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.muted}
          multiline={multiline}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          className={`flex-1 text-base text-bark-900 dark:text-linen-50 ${multiline ? 'min-h-[96px] py-3' : 'py-3.5'}`}
          style={multiline ? { textAlignVertical: 'top' } : undefined}
          {...props}
        />
        {suffix ? <Text className="ml-2 text-base text-bark-600 dark:text-linen-300">{suffix}</Text> : null}
      </View>
      {error ? (
        <Text className="mt-1.5 text-sm text-clay-600 dark:text-clay-300">{error}</Text>
      ) : hint ? (
        <Text className="mt-1.5 text-xs text-bark-600 dark:text-linen-400">{hint}</Text>
      ) : null}
    </View>
  );
}
