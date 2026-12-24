import { useLocalSearchParams } from 'expo-router';

import { RecipeEditor } from '@/components/recipe/RecipeEditor';

export default function EditMyRecipe() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <RecipeEditor id={id ?? 'new'} personal />;
}
