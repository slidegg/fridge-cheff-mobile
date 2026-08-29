import React, { useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ScreenHeader } from '@/components/ScreenHeader';
import { RecipeCard } from '@/components/RecipeCard';
import { EmptyState } from '@/components/EmptyState';
import { GlassCard } from '@/components/GlassCard';
import { useAppStore, type RecipeProvider } from '@/store';
import { api } from '@/api/client';
import {
  mealTypeLabel,
  dietLabel,
  PROVIDERS,
  PROVIDER_TOGGLE_ENABLED,
} from '@/constants/filters';
import { fontSize, spacing, radius } from '@/theme';
import type { ThemeColors } from '@/theme/colors';
import type { RecipeSummaryDto } from '@/api/schema';

export default function RecipesScreen() {
  const insets = useSafeAreaInsets();
  const {
    deviceId, scanId, confirmedIngredients, focusIngredient, searchFilters,
    recipeProvider, setRecipeProvider, colors,
  } = useAppStore();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const subtitleParts = [
    mealTypeLabel(searchFilters.mealType),
    dietLabel(searchFilters.diet),
    searchFilters.maxCalories ? `≤${searchFilters.maxCalories} kcal` : null,
    focusIngredient ? `Featuring ${focusIngredient}` : null,
  ].filter(Boolean);
  const subtitle = subtitleParts.length > 0 ? subtitleParts.join(' · ') : 'Based on your ingredients';

  const { data, isLoading, error } = useQuery({
    // recipeProvider is part of the key so each provider's results cache separately —
    // toggling back and forth then compares the same query without refetching.
    queryKey: ['recipes', confirmedIngredients, focusIngredient, searchFilters, recipeProvider],
    queryFn: async () => {
      const { data, error } = await api.POST('/api/recipes/suggest', {
        body: {
          deviceId: deviceId!,
          scanId: scanId ?? undefined,
          ingredients: confirmedIngredients,
          focusIngredient: focusIngredient ?? undefined,
          mealType: searchFilters.mealType ?? undefined,
          diet: searchFilters.diet ?? undefined,
          maxCalories: searchFilters.maxCalories ?? undefined,
          provider: PROVIDER_TOGGLE_ENABLED ? recipeProvider : undefined,
        },
      });
      if (error) throw new Error((error as any).error ?? 'Search failed');
      return data;
    },
    enabled: !!deviceId && confirmedIngredients.length > 0,
  });

  const switchProvider = (provider: RecipeProvider) => {
    if (provider === recipeProvider) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRecipeProvider(provider);
  };

  const handleRecipePress = (recipe: RecipeSummaryDto) => {
    router.push({ pathname: '/recipe/[id]', params: { id: recipe.id } });
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={colors.bgGradient} style={StyleSheet.absoluteFill} />

      <ScreenHeader title="Recipes for You" subtitle={subtitle} />

      {/* Development-only A/B switch between recipe APIs */}
      {PROVIDER_TOGGLE_ENABLED && (
        <View style={styles.providerBar}>
          <Text style={styles.providerLabel}>DEV · SOURCE</Text>
          <View style={styles.segmented}>
            {PROVIDERS.map((p) => {
              const isActive = recipeProvider === p.key;
              return (
                <TouchableOpacity
                  key={p.key}
                  onPress={() => switchProvider(p.key)}
                  activeOpacity={0.75}
                  style={[styles.segment, isActive && styles.segmentActive]}
                >
                  <Text style={[styles.segmentLabel, isActive && styles.segmentLabelActive]}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} size="large" />
          <Text style={styles.loadingText}>Finding recipes…</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <GlassCard padding={24}>
            <Text style={styles.errorText}>
              {(error as Error).message ?? 'Something went wrong.'}
            </Text>
          </GlassCard>
        </View>
      ) : data?.emptyState ? (
        <View style={styles.emptyContainer}>
          <EmptyState
            message={data.emptyState.message}
            suggestions={data.emptyState.suggestions}
          />
        </View>
      ) : (
        <FlatList
          data={data?.recipes ?? []}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <RecipeCard recipe={item} onPress={() => handleRecipePress(item)} />
          )}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: insets.bottom + 32 },
          ]}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            data?.recipes.length ? (
              <Text style={styles.count}>{data.recipes.length} recipes found</Text>
            ) : null
          }
          ListEmptyComponent={
            <EmptyState message="No recipes found." suggestions={[]} />
          }
        />
      )}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    root: { flex: 1 },
    list: { paddingHorizontal: 24, gap: 0 },
    count: {
      color: colors.textMuted,
      fontSize: fontSize.sm,
      marginBottom: spacing.md,
      fontWeight: '500',
    },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      gap: spacing.lg,
    },
    loadingText: { color: colors.textSub, fontSize: fontSize.md, marginTop: spacing.sm },
    errorText: { color: colors.error, fontSize: fontSize.md, textAlign: 'center' },
    emptyContainer: { flex: 1, padding: 24, paddingTop: 32 },

    providerBar: {
      paddingHorizontal: 24,
      paddingBottom: spacing.md,
      gap: 6,
    },
    providerLabel: {
      color: colors.textMuted,
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 1,
    },
    segmented: {
      flexDirection: 'row',
      backgroundColor: colors.glass,
      borderWidth: 1,
      borderColor: colors.glassBorder,
      borderRadius: radius.md,
      padding: 3,
      gap: 3,
    },
    segment: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 7,
      borderRadius: radius.sm,
    },
    segmentActive: {
      backgroundColor: colors.accentDim,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    segmentLabel: {
      color: colors.textMuted,
      fontSize: fontSize.sm,
      fontWeight: '600',
    },
    segmentLabelActive: {
      color: colors.accent,
    },
  });
