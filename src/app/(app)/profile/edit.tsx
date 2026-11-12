import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Avatar } from '@/components/ui/misc';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { CATEGORY_LIST, LEVEL_LABELS } from '@/lib/ferment-catalog';
import { pickImage, uploadImage } from '@/lib/storage';
import { BUCKETS, publicUrl } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth-store';
import type { FermentCategory, UserLevel } from '@/types';
import { showAlert } from '@/lib/alert';

export default function EditProfile() {
  const profile = useAuthStore((s) => s.profile);
  const userId = useAuthStore((s) => s.session?.user.id);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const [username, setUsername] = useState(profile?.username ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [level, setLevel] = useState<UserLevel>(profile?.level ?? 'debutant');
  const [favorites, setFavorites] = useState<FermentCategory[]>(profile?.favorite_categories ?? []);
  const [avatarPath, setAvatarPath] = useState(profile?.avatar_path ?? null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function changeAvatar() {
    if (!userId) return;
    const asset = await pickImage('library');
    if (!asset) return;
    setUploading(true);
    try {
      const path = await uploadImage({ uri: asset.uri, mimeType: asset.mimeType, userId, folder: 'avatar', bucket: BUCKETS.avatars });
      setAvatarPath(path);
    } catch {
      showAlert('Oups', 'Impossible d’envoyer la photo.');
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    const handle = username.trim();
    if (handle && !/^[a-zA-Z0-9_.]{3,24}$/.test(handle)) {
      return setError('Pseudo : 3 à 24 caractères (lettres, chiffres, _ ou .).');
    }
    setSaving(true);
    const { error } = await updateProfile({
      display_name: displayName.trim() || null,
      username: handle || null,
      bio: bio.trim() || null,
      level,
      favorite_categories: favorites,
      avatar_path: avatarPath,
      onboarded: true,
    });
    setSaving(false);
    if (error) return setError(error);
    router.back();
  }

  return (
    <Screen noTopInset className="pt-4" footer={<Button title="Enregistrer" icon="checkmark" onPress={save} loading={saving} />}>
      <Pressable onPress={changeAvatar} className="mb-6 items-center" accessibilityLabel="Changer la photo de profil">
        <Avatar uri={publicUrl(BUCKETS.avatars, avatarPath)} name={displayName || username} size={96} />
        <Text className="mt-2 text-sm font-semibold text-moss-700 dark:text-moss-300">
          {uploading ? 'Envoi…' : 'Changer la photo'}
        </Text>
      </Pressable>

      <TextField label="Nom affiché" value={displayName} onChangeText={setDisplayName} maxLength={60} />
      <TextField
        label="Pseudo"
        value={username}
        onChangeText={(t) => {
          setUsername(t);
          setError(null);
        }}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder="kombucha_lover"
        error={error}
      />
      <TextField label="Bio" value={bio} onChangeText={setBio} multiline maxLength={280} placeholder="Ce que vous aimez fermenter…" />

      <Text className="mb-2 text-sm font-medium text-bark-700 dark:text-linen-200">Niveau</Text>
      <View className="mb-4 flex-row flex-wrap">
        {(Object.keys(LEVEL_LABELS) as UserLevel[]).map((l) => (
          <Chip key={l} label={LEVEL_LABELS[l]} selected={level === l} onPress={() => setLevel(l)} />
        ))}
      </View>

      <Text className="mb-2 text-sm font-medium text-bark-700 dark:text-linen-200">Fermentations préférées</Text>
      <View className="flex-row flex-wrap">
        {CATEGORY_LIST.map((c) => (
          <Chip
            key={c.key}
            label={c.label}
            emoji={c.emoji}
            selected={favorites.includes(c.key)}
            onPress={() => setFavorites((f) => (f.includes(c.key) ? f.filter((x) => x !== c.key) : [...f, c.key]))}
          />
        ))}
      </View>
    </Screen>
  );
}
