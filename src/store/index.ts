import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import type { DetectedIngredientDto } from '@/api/schema';
import { darkColors, lightColors, type ColorScheme, type ThemeColors } from '@/theme/colors';

export type MealType = 'breakfast' | 'main' | 'snack' | 'dessert';
export type RecipeProvider = 'spoonacular' | 'edamam';
export type Diet = 'high_protein' | 'high_fiber' | 'low_carb' | 'low_fat' | 'low_sodium';

export interface SearchFilters {
  mealType: MealType | null;
  diet: Diet | null;
  maxCalories: number | null;
}

const COLOR_SCHEME_KEY = 'fridge_cheff_color_scheme';

interface AppState {
  // Device identity
  deviceId: string | null;
  isReady: boolean;
  setDeviceId: (id: string) => void;
  setReady: () => void;

  // Theme
  colorScheme: ColorScheme;
  colors: ThemeColors;
  setColorScheme: (scheme: ColorScheme) => void;
  toggleColorScheme: () => void;

  // Scan flow
  scanId: string | null;
  detectedIngredients: DetectedIngredientDto[];
  confirmedIngredients: string[];
  focusIngredient: string | null;
  searchFilters: SearchFilters;
  isManualEntry: boolean;

  /** Development A/B switch between recipe APIs. Ignored by the backend unless
   *  RECIPE_PROVIDER_TOGGLE_ENABLED is on. */
  recipeProvider: RecipeProvider;
  setRecipeProvider: (provider: RecipeProvider) => void;

  setScanResult: (scanId: string, ingredients: DetectedIngredientDto[], manual?: boolean) => void;
  setConfirmedIngredients: (ingredients: string[]) => void;
  setFocusIngredient: (ingredient: string | null) => void;
  setSearchFilters: (filters: SearchFilters) => void;
  resetFlow: () => void;
}

const defaultFilters: SearchFilters = { mealType: null, diet: null, maxCalories: null };

export const useAppStore = create<AppState>((set, get) => ({
  deviceId: null,
  isReady: false,
  setDeviceId: (id) => set({ deviceId: id }),
  setReady: () => set({ isReady: true }),

  colorScheme: 'dark',
  colors: darkColors,
  setColorScheme: (scheme) => {
    set({ colorScheme: scheme, colors: scheme === 'dark' ? darkColors : lightColors });
    SecureStore.setItemAsync(COLOR_SCHEME_KEY, scheme).catch(() => {});
  },
  toggleColorScheme: () => {
    const next: ColorScheme = get().colorScheme === 'dark' ? 'light' : 'dark';
    get().setColorScheme(next);
  },

  scanId: null,
  detectedIngredients: [],
  confirmedIngredients: [],
  focusIngredient: null,
  searchFilters: defaultFilters,
  isManualEntry: false,

  recipeProvider: 'spoonacular',
  setRecipeProvider: (provider) => set({ recipeProvider: provider }),

  setScanResult: (scanId, ingredients, manual = false) =>
    set({ scanId, detectedIngredients: ingredients, isManualEntry: manual }),
  setConfirmedIngredients: (ingredients) =>
    set({ confirmedIngredients: ingredients }),
  setFocusIngredient: (ingredient) => set({ focusIngredient: ingredient }),
  setSearchFilters: (filters) => set({ searchFilters: filters }),
  resetFlow: () =>
    set({
      scanId: null,
      detectedIngredients: [],
      confirmedIngredients: [],
      focusIngredient: null,
      searchFilters: defaultFilters,
      isManualEntry: false,
    }),
}));
