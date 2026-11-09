import { useRef, useState } from 'react';
import { FlatList, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { useSettingsStore } from '@/stores/settings-store';

const SLIDES = [
  {
    emoji: '🫙',
    title: 'Votre carnet de fermentation',
    body: 'Kombucha, kimchi, levain, miso… Suivez chaque bocal jour après jour : température, pH, observations et photos.',
  },
  {
    emoji: '🔬',
    title: 'Un œil expert sur vos bocaux',
    body: 'Photographiez votre fermentation : l’IA repère moisissures, levure kahm et problèmes courants, et vous conseille.',
  },
  {
    emoji: '⏰',
    title: 'Des rappels au bon moment',
    body: 'Goûter, tasser, rafraîchir, mettre en bouteille : FermentLab vous prévient selon le type de fermentation.',
  },
  {
    emoji: '🌱',
    title: 'Une communauté de passionnés',
    body: 'Des recettes éprouvées, des fermentations partagées et des starters à échanger entre fermenteurs.',
  },
];

function Dot({ active }: { active: boolean }) {
  const style = useAnimatedStyle(() => ({
    width: withSpring(active ? 24 : 8, { damping: 15 }),
    opacity: withSpring(active ? 1 : 0.35),
  }));
  return <Animated.View style={[{ height: 8, borderRadius: 4, backgroundColor: '#62813F' }, style]} />;
}

export default function Onboarding() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const completeOnboarding = useSettingsStore((s) => s.completeOnboarding);
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList>(null);
  const isLast = index === SLIDES.length - 1;

  const onViewable = useRef(({ viewableItems }: { viewableItems: { index?: number | null }[] }) => {
    if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
  }).current;

  return (
    <View className="flex-1 bg-linen-100 dark:bg-bark-950" style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 16 }}>
      <View className="flex-row justify-end px-5 py-2">
        {!isLast ? <Button title="Passer" variant="ghost" size="sm" onPress={completeOnboarding} /> : <View className="h-10" />}
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(s) => s.title}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        renderItem={({ item }) => (
          <View style={{ width }} className="flex-1 items-center justify-center px-8">
            <Animated.View entering={FadeIn.duration(500)}>
              <View className="mb-10 h-44 w-44 items-center justify-center rounded-full bg-moss-100 dark:bg-moss-900">
                <Text style={{ fontSize: 80 }}>{item.emoji}</Text>
              </View>
            </Animated.View>
            <Text className="mb-4 text-center text-3xl font-bold text-bark-900 dark:text-linen-50">{item.title}</Text>
            <Text className="text-center text-base leading-6 text-bark-600 dark:text-linen-300">{item.body}</Text>
          </View>
        )}
      />

      <View className="mb-8 flex-row justify-center gap-2">
        {SLIDES.map((s, i) => (
          <Dot key={s.title} active={i === index} />
        ))}
      </View>

      <View className="px-5">
        <Button
          title={isLast ? 'Commencer' : 'Suivant'}
          icon={isLast ? 'leaf' : 'arrow-forward'}
          onPress={() =>
            isLast ? completeOnboarding() : listRef.current?.scrollToIndex({ index: index + 1, animated: true })
          }
        />
      </View>
    </View>
  );
}
