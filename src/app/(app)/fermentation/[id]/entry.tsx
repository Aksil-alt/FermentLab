import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';

import { AnalysisCard } from '@/components/fermentation/AnalysisCard';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { useTheme } from '@/hooks/use-theme';
import { analyzePhoto, getRemainingAnalyses, QuotaReachedError } from '@/lib/ai';
import { pickImage, type PickSource } from '@/lib/storage';
import { useIsPremium } from '@/stores/auth-store';
import { useFermentationStore } from '@/stores/fermentation-store';
import type { PhotoAnalysis } from '@/types';
import { showAlert } from '@/lib/alert';

function parseDecimal(value: string) {
  const n = Number(value.replace(',', '.'));
  return value.trim() && Number.isFinite(n) ? n : null;
}

export default function NewEntry() {
  const { id, mode } = useLocalSearchParams<{ id: string; mode?: 'photo' | 'note' }>();
  const { colors } = useTheme();
  const isPremium = useIsPremium();
  const { addEntry, addAnalysis } = useFermentationStore();

  const [photo, setPhoto] = useState<{ uri: string; mimeType?: string | null } | null>(null);
  const [temperature, setTemperature] = useState('');
  const [ph, setPh] = useState('');
  const [observation, setObservation] = useState('');
  const [runAnalysis, setRunAnalysis] = useState(mode === 'photo');
  const [remaining, setRemaining] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [analysis, setAnalysis] = useState<PhotoAnalysis | null>(null);

  useEffect(() => {
    getRemainingAnalyses().then(setRemaining);
  }, []);

  async function choose(source: PickSource) {
    const asset = await pickImage(source);
    if (asset) setPhoto({ uri: asset.uri, mimeType: asset.mimeType });
  }

  async function save() {
    const t = parseDecimal(temperature);
    const p = parseDecimal(ph);
    if (p !== null && (p < 0 || p > 14)) return showAlert('pH invalide', 'Le pH doit être compris entre 0 et 14.');
    if (!photo && t === null && p === null && !observation.trim()) {
      return showAlert('Entrée vide', 'Ajoutez une photo, une mesure ou une observation.');
    }

    setSaving(true);
    try {
      const entry = await addEntry(
        {
          fermentation_id: id,
          kind: t !== null || p !== null ? 'mesure' : 'note',
          temperature_c: t,
          ph: p,
          observation: observation.trim() || null,
        },
        photo ?? undefined,
      );

      if (photo && runAnalysis && entry.photo_path) {
        try {
          const result = await analyzePhoto({ fermentationId: id, photoPath: entry.photo_path, entryId: entry.id });
          addAnalysis(result);
          setAnalysis(result); // affiche le résultat avant de fermer
          return;
        } catch (e) {
          if (e instanceof QuotaReachedError) {
            showAlert('Quota atteint', e.message, [
              { text: 'Plus tard', style: 'cancel', onPress: () => router.back() },
              { text: 'Voir Premium', onPress: () => router.replace('/premium') },
            ]);
            return;
          }
          showAlert('Analyse IA', `${(e as Error).message} Votre entrée a bien été enregistrée.`);
        }
      }
      router.back();
    } catch (e) {
      showAlert('Oups', (e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (analysis) {
    return (
      <Screen noTopInset className="pt-6" footer={<Button title="Terminé" icon="checkmark" onPress={() => router.back()} />}>
        <Text className="mb-4 text-2xl font-bold text-bark-900 dark:text-linen-50">Résultat de l’analyse</Text>
        {photo ? <Image source={{ uri: photo.uri }} style={{ height: 220, borderRadius: 24, marginBottom: 16 }} contentFit="cover" /> : null}
        <AnalysisCard analysis={analysis} />
      </Screen>
    );
  }

  return (
    <Screen noTopInset className="pt-4" footer={<Button title={photo && runAnalysis ? 'Enregistrer et analyser' : 'Enregistrer'} icon={photo && runAnalysis ? 'sparkles' : 'checkmark'} onPress={save} loading={saving} />}>
      {/* Photo */}
      {photo ? (
        <View className="mb-4">
          <Image source={{ uri: photo.uri }} style={{ height: 220, borderRadius: 24 }} contentFit="cover" />
          <Pressable onPress={() => setPhoto(null)} className="absolute right-3 top-3 rounded-full bg-black/50 p-1.5" accessibilityLabel="Retirer la photo">
            <Ionicons name="close" size={18} color="#fff" />
          </Pressable>
        </View>
      ) : (
        <View className="mb-4 flex-row gap-3">
          <Pressable onPress={() => choose('camera')} className="flex-1 items-center rounded-3xl border border-dashed border-linen-400 bg-white py-8 dark:border-bark-600 dark:bg-bark-800">
            <Ionicons name="camera-outline" size={28} color={colors.primary} />
            <Text className="mt-2 text-sm font-medium text-bark-700 dark:text-linen-200">Prendre une photo</Text>
          </Pressable>
          <Pressable onPress={() => choose('library')} className="flex-1 items-center rounded-3xl border border-dashed border-linen-400 bg-white py-8 dark:border-bark-600 dark:bg-bark-800">
            <Ionicons name="images-outline" size={28} color={colors.primary} />
            <Text className="mt-2 text-sm font-medium text-bark-700 dark:text-linen-200">Galerie</Text>
          </Pressable>
        </View>
      )}

      {photo ? (
        <View className="mb-5 flex-row items-center rounded-2xl bg-moss-50 p-4 dark:bg-moss-900/40">
          <Ionicons name="sparkles" size={20} color={colors.primary} />
          <View className="flex-1 px-3">
            <Text className="text-base font-medium text-bark-900 dark:text-linen-50">Analyser avec l’IA</Text>
            <Text className="text-xs text-bark-600 dark:text-linen-400">
              {isPremium ? 'Illimité avec Premium' : remaining !== null ? `${remaining} analyse(s) gratuite(s) restante(s) ce mois-ci` : 'Moisissures, kahm, problèmes courants'}
            </Text>
          </View>
          <Switch value={runAnalysis} onValueChange={setRunAnalysis} trackColor={{ true: colors.primary }} />
        </View>
      ) : null}

      <View className="flex-row gap-3">
        <View className="flex-1">
          <TextField label="Température" value={temperature} onChangeText={setTemperature} keyboardType="decimal-pad" placeholder="23" suffix="°C" />
        </View>
        <View className="flex-1">
          <TextField label="pH (optionnel)" value={ph} onChangeText={setPh} keyboardType="decimal-pad" placeholder="3,2" />
        </View>
      </View>

      <TextField
        label="Observation"
        value={observation}
        onChangeText={setObservation}
        multiline
        maxLength={2000}
        placeholder="Odeur, bulles, couleur, goût, formation du voile…"
      />
    </Screen>
  );
}
