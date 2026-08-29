/**
 * Fridge Cheff API — TypeScript schema
 * Auto-generated from backend OpenAPI spec. Regenerate with:
 *   npm run generate:api
 */

export interface paths {
  '/api/devices/register': {
    post: {
      requestBody: {
        content: { 'application/json': components['schemas']['RegisterDeviceRequest'] };
      };
      responses: {
        200: { content: { 'application/json': components['schemas']['RegisterDeviceResponse'] } };
        400: { content: { 'application/json': components['schemas']['ErrorResponse'] } };
      };
    };
  };

  '/api/devices/settings': {
    get: {
      parameters: { query: { deviceId: string } };
      responses: {
        200: { content: { 'application/json': components['schemas']['DeviceSettingsResponse'] } };
        404: { content: { 'application/json': components['schemas']['ErrorResponse'] } };
      };
    };
    put: {
      requestBody: {
        content: { 'application/json': components['schemas']['UpdateDeviceSettingsRequest'] };
      };
      responses: {
        200: { content: { 'application/json': components['schemas']['DeviceSettingsResponse'] } };
        400: { content: { 'application/json': components['schemas']['ErrorResponse'] } };
        404: { content: { 'application/json': components['schemas']['ErrorResponse'] } };
      };
    };
  };

  '/api/fridge-scans/manual': {
    post: {
      requestBody: {
        content: { 'application/json': components['schemas']['CreateManualScanRequest'] };
      };
      responses: {
        200: { content: { 'application/json': components['schemas']['FridgeScanResponse'] } };
        404: { content: { 'application/json': components['schemas']['ErrorResponse'] } };
      };
    };
  };

  '/api/fridge-scans/{scanId}/confirm-ingredients': {
    post: {
      parameters: { path: { scanId: string } };
      requestBody: {
        content: { 'application/json': components['schemas']['ConfirmIngredientsRequest'] };
      };
      responses: {
        200: { content: { 'application/json': components['schemas']['ConfirmIngredientsResponse'] } };
        400: { content: { 'application/json': components['schemas']['ErrorResponse'] } };
        404: { content: { 'application/json': components['schemas']['ErrorResponse'] } };
      };
    };
  };

  '/api/recipes/suggest': {
    post: {
      requestBody: {
        content: { 'application/json': components['schemas']['SuggestRecipesRequest'] };
      };
      responses: {
        200: { content: { 'application/json': components['schemas']['SuggestRecipesResponse'] } };
        400: { content: { 'application/json': components['schemas']['ErrorResponse'] } };
        429: { content: { 'application/json': components['schemas']['ErrorResponse'] } };
      };
    };
  };

  '/api/recipes/saved': {
    get: {
      parameters: { query: { deviceId: string } };
      responses: {
        200: { content: { 'application/json': components['schemas']['SavedRecipesResponse'] } };
        404: { content: { 'application/json': components['schemas']['ErrorResponse'] } };
      };
    };
  };

  '/api/recipes/{id}': {
    get: {
      parameters: {
        path: { id: string };
        query: { deviceId: string };
      };
      responses: {
        200: { content: { 'application/json': components['schemas']['RecipeDetailResponse'] } };
        404: { content: { 'application/json': components['schemas']['ErrorResponse'] } };
        429: { content: { 'application/json': components['schemas']['ErrorResponse'] } };
      };
    };
  };

  '/api/recipes/{id}/save': {
    post: {
      parameters: { path: { id: string } };
      requestBody: {
        content: { 'application/json': components['schemas']['SaveRecipeRequest'] };
      };
      responses: {
        200: { content: { 'application/json': { saved: boolean } } };
      };
    };
  };

  '/api/usage/me': {
    get: {
      parameters: { query: { deviceId: string } };
      responses: {
        200: { content: { 'application/json': components['schemas']['UsageResponse'] } };
        404: { content: { 'application/json': components['schemas']['ErrorResponse'] } };
      };
    };
  };

  '/health': {
    get: {
      responses: {
        200: {
          content: {
            'application/json': { status: string; timestamp: string; environment: string };
          };
        };
      };
    };
  };
}

export interface components {
  schemas: {
    RegisterDeviceRequest: { deviceId: string };
    RegisterDeviceResponse: { deviceUserId: string; deviceId: string };

    CreateManualScanRequest: { deviceId: string };

    DeviceSettingsResponse: {
      allowMissingIngredients: boolean;
      maxMissingIngredients: number;
      ignorePantry: boolean;
      alwaysAvailableIngredients: string[];
    };

    UpdateDeviceSettingsRequest: {
      deviceId: string;
      allowMissingIngredients: boolean;
      maxMissingIngredients: number;
      ignorePantry: boolean;
      alwaysAvailableIngredients: string[];
    };

    FridgeScanResponse: {
      scanId: string;
      detectedItems: DetectedIngredientDto[];
      warnings: string[];
    };

    DetectedIngredientDto: {
      name: string;
      normalizedName: string;
      category: string;
      confidence: number;
      quantityVisible: string | null;
      needsConfirmation: boolean;
    };

    ConfirmIngredientsRequest: { ingredients: string[] };
    ConfirmIngredientsResponse: { scanId: string; confirmedIngredients: string[] };

    SuggestRecipesRequest: {
      deviceId: string;
      scanId?: string | null;
      ingredients: string[];
      focusIngredient?: string | null;
      /** breakfast | lunch | dinner | snack | dessert — omit for any */
      mealType?: string | null;
      /** high_protein | high_fiber | low_carb | low_fat | low_sodium — omit for none */
      diet?: string | null;
      /** per-serving calorie cap in kcal */
      maxCalories?: number | null;
      /** spoonacular | edamam — honoured only while the dev A/B toggle is enabled */
      provider?: string | null;
    };

    SuggestRecipesResponse: {
      recipes: RecipeSummaryDto[];
      emptyState: EmptyStateDto | null;
    };

    RecipeSummaryDto: {
      /** Provider-qualified, e.g. "spoonacular:511738" or "edamam:a1b2c3" */
      id: string;
      title: string;
      imageUrl: string;
      usedIngredients: string[];
      missedIngredients: string[];
      usedIngredientCount: number;
      missedIngredientCount: number;
      readyInMinutes: number;
      calories: number | null;
      score: number;
      reason: string;
      featuresFocusIngredient: boolean;
    };

    EmptyStateDto: { message: string; suggestions: string[] };

    RecipeDetailResponse: {
      id: string;
      title: string;
      imageUrl: string;
      servings: number;
      readyInMinutes: number;
      sourceUrl: string | null;
      sourceName: string | null;
      macrosPerServing: MacrosDto | null;
      ingredients: RecipeIngredientDto[];
      steps: RecipeStepDto[];
      missingIngredients: string[];
      macroDisclaimer: string;
      /** False when the provider doesn't license instructions (Edamam) — show sourceUrl instead */
      hasInstructions: boolean;
      provider: string;
    };

    MacrosDto: { calories: number; proteinG: number; carbsG: number; fatG: number };
    /** amount/unit are null when the provider only gives free-text lines (Edamam) */
    RecipeIngredientDto: { name: string; amount: number | null; unit: string | null };
    RecipeStepDto: { number: number; text: string };

    SaveRecipeRequest: { deviceId: string; title: string; imageUrl: string };

    SavedRecipesResponse: { recipes: SavedRecipeDto[] };
    SavedRecipeDto: { id: string; title: string; imageUrl: string; savedAtUtc: string };

    UsageResponse: {
      dateUtc: string;
      scansUsed: number;
      scanLimit: number;
      recipeSearchesUsed: number;
      recipeSearchLimit: number;
      recipeDetailsUsed: number;
      recipeDetailLimit: number;
      isUnlimited: boolean;
    };

    ErrorResponse: { error: string };
  };
}

// Convenience aliases
export type DetectedIngredientDto = components['schemas']['DetectedIngredientDto'];
export type RecipeSummaryDto = components['schemas']['RecipeSummaryDto'];
export type RecipeDetailResponse = components['schemas']['RecipeDetailResponse'];
export type MacrosDto = components['schemas']['MacrosDto'];
export type UsageResponse = components['schemas']['UsageResponse'];
export type EmptyStateDto = components['schemas']['EmptyStateDto'];
export type DeviceSettingsResponse = components['schemas']['DeviceSettingsResponse'];
export type SavedRecipeDto = components['schemas']['SavedRecipeDto'];
