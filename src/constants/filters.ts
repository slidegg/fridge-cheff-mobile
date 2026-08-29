import type { MealType, Diet, RecipeProvider } from '@/store';
import type { Ionicons } from '@expo/vector-icons';

type IconName = keyof typeof Ionicons.glyphMap;

export interface FilterOption<K extends string> {
  key: K;
  label: string;
  icon: IconName;
}

// No separate lunch/dinner: neither provider distinguishes them (Spoonacular has only
// "main course", Edamam has the single value "Lunch/Dinner"), so splitting them would be
// a control that can never change the results.
export const MEAL_TYPES: FilterOption<MealType>[] = [
  { key: 'breakfast', label: 'Breakfast', icon: 'sunny-outline' },
  { key: 'main', label: 'Main', icon: 'restaurant-outline' },
  { key: 'snack', label: 'Snack', icon: 'nutrition-outline' },
  { key: 'dessert', label: 'Dessert', icon: 'ice-cream-outline' },
];

export const DIETS: FilterOption<Diet>[] = [
  { key: 'high_protein', label: 'High protein', icon: 'barbell-outline' },
  { key: 'high_fiber', label: 'High fiber', icon: 'leaf-outline' },
  { key: 'low_carb', label: 'Low carb', icon: 'cube-outline' },
  { key: 'low_fat', label: 'Low fat', icon: 'water-outline' },
  { key: 'low_sodium', label: 'Low sodium', icon: 'heart-outline' },
];

export const mealTypeLabel = (key: MealType | null) =>
  MEAL_TYPES.find((m) => m.key === key)?.label ?? null;

export const dietLabel = (key: Diet | null) =>
  DIETS.find((d) => d.key === key)?.label ?? null;

/** Development A/B switch between recipe APIs. Set EXPO_PUBLIC_RECIPE_PROVIDER_TOGGLE=true
 *  alongside the backend's RECIPE_PROVIDER_TOGGLE_ENABLED to surface it. */
export const PROVIDER_TOGGLE_ENABLED =
  process.env.EXPO_PUBLIC_RECIPE_PROVIDER_TOGGLE === 'true';

export const PROVIDERS: { key: RecipeProvider; label: string }[] = [
  { key: 'spoonacular', label: 'Spoonacular' },
  { key: 'edamam', label: 'Edamam' },
];
