import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { PREMIUM_GATE_COPY, PREMIUM_PERKS } from '@/content/premium';
import { useTheme } from '@/hooks/use-theme';

interface PremiumGateProps {
  visible: boolean;
  onClose: () => void;
  /** Titre de la recette qui a déclenché l'ouverture, pour personnaliser le message. */
  recipeTitle?: string;
}

/** Bottom sheet présentée quand on touche un contenu réservé à Premium. */
export function PremiumGate({ visible, onClose, recipeTitle }: PremiumGateProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable className="flex-1 bg-black/40" onPress={onClose} accessibilityLabel="Fermer" />
      <View
        className="rounded-t-[32px] bg-linen-50 px-6 pt-3 dark:bg-bark-900"
        style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
      >
        <View className="mb-5 h-1.5 w-10 self-center rounded-full bg-linen-300 dark:bg-bark-600" />

        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-clay-400">
            <Ionicons name="lock-closed" size={22} color="#fff" />
          </View>
          <View className="flex-1">
            <Text className="text-xl font-bold text-bark-900 dark:text-linen-50">{PREMIUM_GATE_COPY.title}</Text>
            {recipeTitle ? (
              <Text numberOfLines={1} className="text-sm text-bark-600 dark:text-linen-400">
                {recipeTitle}
              </Text>
            ) : null}
          </View>
        </View>

        <Text className="mt-4 text-base leading-6 text-bark-700 dark:text-linen-200">{PREMIUM_GATE_COPY.body}</Text>

        <View className="mt-5 gap-3">
          {PREMIUM_PERKS.slice(0, 4).map((perk) => (
            <View key={perk.title} className="flex-row items-center gap-3">
              <Ionicons name={perk.icon} size={18} color={colors.primary} />
              <Text className="flex-1 text-sm font-medium text-bark-800 dark:text-linen-100">{perk.title}</Text>
            </View>
          ))}
        </View>

        <Button
          title={PREMIUM_GATE_COPY.cta}
          icon="star"
          className="mt-6"
          onPress={() => {
            onClose();
            router.push('/premium');
          }}
        />
        <Button title={PREMIUM_GATE_COPY.later} variant="ghost" size="sm" className="mt-1" onPress={onClose} />
      </View>
    </Modal>
  );
}
