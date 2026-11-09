import { Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { SectionHeader } from '@/components/ui/misc';
import { Screen } from '@/components/ui/Screen';
import { SAFETY_SECTIONS } from '@/content/safety';

const TONE = {
  info: 'text-bark-800 dark:text-linen-100',
  warning: 'text-[#7A5A12] dark:text-[#F3D99A]',
  danger: 'text-[#8E2F20] dark:text-[#F2B4A7] font-medium',
} as const;

export default function Safety() {
  return (
    <Screen noTopInset className="pt-2">
      <Text className="text-base leading-6 text-bark-600 dark:text-linen-300">
        Une fermentation maison est sûre quand on respecte quelques règles simples. En cas de doute, jetez : un bocal ne vaut pas un risque.
      </Text>

      {SAFETY_SECTIONS.map((section) => (
        <View key={section.title}>
          <SectionHeader title={`${section.emoji}  ${section.title}`} />
          <Card className="gap-3">
            {section.items.map((item) => (
              <View key={item.text} className="flex-row gap-2">
                <Text className="text-sm">{item.severity === 'danger' ? '🔴' : item.severity === 'warning' ? '🟠' : '•'}</Text>
                <Text className={`flex-1 text-sm leading-5 ${TONE[item.severity ?? 'info']}`}>{item.text}</Text>
              </View>
            ))}
          </Card>
        </View>
      ))}
    </Screen>
  );
}
