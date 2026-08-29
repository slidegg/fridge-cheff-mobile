import React, { useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SavedRecipeCard } from '@/components/SavedRecipeCard';
import { GlassCard } from '@/components/GlassCard';
import { useAppStore } from '@/store';
import { api } from '@/api/client';
import { fontSize, spacing } from '@/theme';
import type { ThemeColors } from '@/theme/colors';
import type { SavedRecipeDto } from '@/api/schema';

export default function SavedRecipesScreen() {
  const insets = useSafeAreaInsets();
  const { deviceId, colors } = useAppStore();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const { data, isLoading, error } = useQuery({
    queryKey: ['saved-recipes', deviceId],
    queryFn: async () => {
      const { data, error } = await api.GET('/api/recipes/saved', {
        params: { query: { deviceId: deviceId! } },
      });
      if (error) throw new Error((error as any).error ?? 'Failed to load saved recipes');
      return data;
    },
    enabled: !!deviceId,
  });

  const handlePress = (recipe: SavedRecipeDto) => {
    router.push({ pathname: '/recipe/[id]', params: { id: recipe.id } });
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={colors.bgGradient} style={StyleSheet.absoluteFill} />

      <ScreenHeader title="Saved Recipes" />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} size="large" />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <GlassCard padding={24}>
            <Text style={styles.errorText}>{(error as Error).message}</Text>
          </GlassCard>
        </View>
      ) : (
        <FlatList
          data={data?.recipes ?? []}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <SavedRecipeCard recipe={item} onPress={() => handlePress(item)} />
          )}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 32 }]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <GlassCard padding={24}>
                <Text style={styles.emptyEmoji}>🔖</Text>
                <Text style={styles.emptyText}>
                  No saved recipes yet. Open a recipe and tap the bookmark icon to save it here.
                </Text>
              </GlassCard>
            </View>
          }
        />
      )}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    root: { flex: 1 },
    list: { paddingHorizontal: 24, paddingTop: spacing.sm },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
    errorText: { color: colors.error, fontSize: fontSize.md, textAlign: 'center' },
    emptyContainer: { paddingTop: 32 },
    emptyEmoji: { fontSize: 32, textAlign: 'center', marginBottom: spacing.sm },
    emptyText: {
      color: colors.textSub,
      fontSize: fontSize.sm,
      textAlign: 'center',
      lineHeight: 20,
    },
  });
