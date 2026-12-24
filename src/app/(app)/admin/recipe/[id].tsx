import { useLocalSearchParams } from 'expo-router';

import { RecipeEditor } from '@/components/recipe/RecipeEditor';

export default function AdminRecipe() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RecipeEditor id={id} />;
}
