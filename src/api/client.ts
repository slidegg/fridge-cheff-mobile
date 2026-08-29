import createClient from 'openapi-fetch';
import type { paths } from './schema';

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:5000';

export const api = createClient<paths>({ baseUrl: BASE_URL });

export { BASE_URL };
export type { paths };
export type {
  DetectedIngredientDto,
  RecipeSummaryDto,
  RecipeDetailResponse,
  MacrosDto,
  UsageResponse,
  EmptyStateDto,
  DeviceSettingsResponse,
  SavedRecipeDto,
} from './schema';
