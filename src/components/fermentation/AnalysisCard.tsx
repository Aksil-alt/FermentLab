import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import type { PhotoAnalysis } from '@/types';

const VERDICTS = {
  sain: { label: 'Tout semble sain', icon: 'checkmark-circle', color: '#4F6B3A', box: 'bg-moss-50 border-moss-200 dark:bg-moss-900/40 dark:border-moss-800' },
  a_surveiller: { label: 'À surveiller', icon: 'alert-circle', color: '#B07D1A', box: 'bg-[#FBF3E1] border-[#EBD6A6] dark:bg-[#3A2F14] dark:border-[#5C4A1E]' },
  probleme: { label: 'Problème détecté', icon: 'warning', color: '#B4412F', box: 'bg-[#FBEAE6] border-[#EDC2B8] dark:bg-[#3D1D17] dark:border-[#62302A]' },
} as const;

export function AnalysisCard({ analysis }: { analysis: PhotoAnalysis }) {
  const v = VERDICTS[analysis.verdict];

  return (
    <View className={`rounded-2xl border p-4 ${v.box}`}>
      <View className="mb-2 flex-row items-center gap-2">
        <Ionicons name={v.icon} size={20} color={v.color} />
        <Text className="flex-1 text-base font-semibold text-bark-900 dark:text-linen-50">{v.label}</Text>
        <Text className="text-xs text-bark-600 dark:text-linen-400">✨ Analyse IA</Text>
      </View>

      <Text className="text-sm leading-5 text-bark-800 dark:text-linen-100">{analysis.summary}</Text>

      {analysis.findings.length ? (
        <View className="mt-3 gap-1.5">
          {analysis.findings.map((f, i) => (
            <Text key={i} className="text-sm text-bark-700 dark:text-linen-200">
              {f.severity === 'danger' ? '🔴' : f.severity === 'warning' ? '🟠' : '🟢'} <Text className="font-semibold">{f.label}</Text> — {f.detail}
            </Text>
          ))}
        </View>
      ) : null}

      {analysis.advice ? (
        <Text className="mt-3 text-sm italic leading-5 text-bark-700 dark:text-linen-300">💡 {analysis.advice}</Text>
      ) : null}

      <Text className="mt-3 text-[11px] text-bark-600 dark:text-linen-400">
        Indication automatique, ne remplace pas votre jugement. En cas de moisissure duveteuse, jetez la préparation.
      </Text>
    </View>
  );
}
