import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocalSearchParams, router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '@/components/GlassCard';
import { MacroCard } from '@/components/MacroCard';
import { IngredientChip } from '@/components/IngredientChip';
import { useAppStore } from '@/store';
import { api } from '@/api/client';
import { fontSize, spacing, radius } from '@/theme';
import type { ThemeColors } from '@/theme/colors';

export default function RecipeDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id: recipeId } = useLocalSearchParams<{ id: string }>();
  const { deviceId, colors } = useAppStore();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const { data: recipe, isLoading, error } = useQuery({
    queryKey: ['recipe', recipeId],
    queryFn: async () => {
      const { data, error } = await api.GET('/api/recipes/{id}', {
        params: { path: { id: recipeId }, query: { deviceId: deviceId! } },
      });
      if (error) throw new Error((error as any).error ?? 'Failed to load recipe');
      return data;
    },
    enabled: !!deviceId && !!recipeId,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!recipe || !deviceId) return;
      const { error } = await api.POST('/api/recipes/{id}/save', {
        params: { path: { id: recipeId } },
        body: { deviceId, title: recipe.title, imageUrl: recipe.imageUrl },
      });
      if (error) throw new Error((error as any).error ?? 'Save failed');
    },
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Saved!', 'Recipe added to your saved list.');
    },
    onError: (e: Error) => Alert.alert('Error', e.message),
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  if (error || !recipe) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{(error as Error)?.message ?? 'Recipe not found.'}</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
          <Text style={styles.backLinkText}>← Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} bounces>
        {/* Hero image */}
        <View style={styles.hero}>
          <Image
            source={{ uri: recipe.imageUrl }}
            style={styles.heroImage}
            contentFit="cover"
            transition={400}
          />
          <LinearGradient
            colors={['transparent', colors.bg]}
            style={styles.heroGradient}
          />

          {/* Floating back + save — fixed white-on-dark-scrim regardless of
              light/dark theme, since these sit on a photo, not the app background. */}
          <View style={[styles.heroActions, { top: insets.top + 12 }]}>
            <TouchableOpacity
              style={styles.floatingBtn}
              onPress={() => router.back()}
            >
              <Ionicons name="chevron-back" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.floatingBtn}
              onPress={() => saveMutation.mutate()}
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending
                ? <ActivityIndicator size="small" color="#fff" />
                : <Ionicons name="bookmark-outline" size={20} color="#fff" />
              }
            </TouchableOpacity>
          </View>
        </View>

        {/* Content */}
        <View style={[styles.content, { paddingBottom: insets.bottom + 40 }]}>
          <Text style={styles.title}>{recipe.title}</Text>

          {/* Meta row */}
          <View style={styles.metaRow}>
            <MetaBadge icon="time-outline" label={`${recipe.readyInMinutes} min`} colors={colors} />
            <MetaBadge icon="people-outline" label={`${recipe.servings} servings`} colors={colors} />
          </View>

          {/* Macros */}
          {recipe.macrosPerServing && (
            <View style={styles.section}>
              <SectionTitle colors={colors}>Macros per serving</SectionTitle>
              <View style={styles.macrosRow}>
                <MacroCard
                  label="Calories"
                  value={recipe.macrosPerServing.calories}
                  unit="kcal"
                  color={colors.warning}
                />
                <MacroCard
                  label="Protein"
                  value={recipe.macrosPerServing.proteinG}
                  unit="g"
                  color={colors.protein}
                />
                <MacroCard
                  label="Carbs"
                  value={recipe.macrosPerServing.carbsG}
                  unit="g"
                  color={colors.accent}
                />
                <MacroCard
                  label="Fat"
                  value={recipe.macrosPerServing.fatG}
                  unit="g"
                  color={colors.tasty}
                />
              </View>
              <Text style={styles.disclaimer}>{recipe.macroDisclaimer}</Text>
            </View>
          )}

          {/* Ingredients — providers either give parsed name/amount/unit triples
              (Spoonacular) or a single free-text line (Edamam). */}
          <View style={styles.section}>
            <SectionTitle colors={colors}>Ingredients</SectionTitle>
            <GlassCard padding={16}>
              {recipe.ingredients.map((ing, i) => (
                <View
                  key={i}
                  style={[styles.ingredientRow, i > 0 && styles.ingredientSep]}
                >
                  <Text style={styles.ingredientName}>{ing.name}</Text>
                  {ing.amount != null && (
                    <Text style={styles.ingredientAmount}>
                      {ing.amount} {ing.unit ?? ''}
                    </Text>
                  )}
                </View>
              ))}
            </GlassCard>
          </View>

          {/* Missing ingredients */}
          {recipe.missingIngredients.length > 0 && (
            <View style={styles.section}>
              <SectionTitle colors={colors}>Missing ingredients</SectionTitle>
              <View style={styles.chips}>
                {recipe.missingIngredients.map((name, index) => (
                  <IngredientChip key={`${index}-${name}`} name={name} variant="missing" />
                ))}
              </View>
            </View>
          )}

          {/* Instructions — only some providers license them. When absent, the source link
              is promoted from a footnote to the primary call to action rather than
              rendering an empty section. */}
          {recipe.hasInstructions ? (
            <>
              <View style={styles.section}>
                <SectionTitle colors={colors}>Instructions</SectionTitle>
                <View style={styles.steps}>
                  {recipe.steps.map((step, index) => (
                    <View key={`${index}-${step.number}`} style={styles.step}>
                      <View style={styles.stepNumber}>
                        <Text style={styles.stepNumberText}>{step.number}</Text>
                      </View>
                      <Text style={styles.stepText}>{step.text}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {recipe.sourceUrl && (
                <TouchableOpacity
                  onPress={() => Linking.openURL(recipe.sourceUrl!)}
                  style={styles.sourceLink}
                >
                  <Ionicons name="open-outline" size={14} color={colors.accent} />
                  <Text style={styles.sourceLinkText}>View original recipe</Text>
                </TouchableOpacity>
              )}
            </>
          ) : (
            recipe.sourceUrl && (
              <View style={styles.section}>
                <SectionTitle colors={colors}>Instructions</SectionTitle>
                <TouchableOpacity
                  onPress={() => Linking.openURL(recipe.sourceUrl!)}
                  activeOpacity={0.85}
                >
                  <GlassCard padding={18}>
                    <View style={styles.sourceCardRow}>
                      <View style={styles.sourceIcon}>
                        <Ionicons name="open-outline" size={20} color={colors.accent} />
                      </View>
                      <View style={styles.sourceCardText}>
                        <Text style={styles.sourceCardTitle}>
                          Read the full recipe
                          {recipe.sourceName ? ` on ${recipe.sourceName}` : ''}
                        </Text>
                        <Text style={styles.sourceCardHint}>
                          Step-by-step instructions live on the original site.
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                    </View>
                  </GlassCard>
                </TouchableOpacity>
              </View>
            )
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function SectionTitle({ children, colors }: { children: React.ReactNode; colors: ThemeColors }) {
  const styles = useMemo(() => createSectionStyles(colors), [colors]);
  return <Text style={styles.title}>{children}</Text>;
}

function MetaBadge({ icon, label, colors }: { icon: any; label: string; colors: ThemeColors }) {
  const styles = useMemo(() => createMetaStyles(colors), [colors]);
  return (
    <View style={styles.badge}>
      <Ionicons name={icon} size={14} color={colors.textSub} />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bg },
    center: {
      flex: 1,
      backgroundColor: colors.bg,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      gap: spacing.md,
    },

    hero: { height: 300, width: '100%' },
    heroImage: { width: '100%', height: '100%' },
    heroGradient: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 160,
    },
    heroActions: {
      position: 'absolute',
      left: 20,
      right: 20,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    floatingBtn: {
      width: 40,
      height: 40,
      borderRadius: radius.full,
      backgroundColor: 'rgba(0,0,0,0.55)',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.25)',
      alignItems: 'center',
      justifyContent: 'center',
    },

    content: { padding: 24, gap: spacing.xxl },
    title: {
      color: colors.text,
      fontSize: fontSize.xxl,
      fontWeight: '800',
      letterSpacing: -0.6,
      lineHeight: 30,
    },
    metaRow: { flexDirection: 'row', gap: spacing.sm, marginTop: -spacing.sm },

    section: { gap: spacing.md },
    macrosRow: { flexDirection: 'row', gap: spacing.sm },
    disclaimer: {
      color: colors.textMuted,
      fontSize: fontSize.xs,
      lineHeight: 16,
      marginTop: spacing.xs,
    },

    ingredientRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
    ingredientSep: { borderTopWidth: 1, borderTopColor: colors.separator },
    ingredientName: { color: colors.text, fontSize: fontSize.sm, fontWeight: '500', flex: 1 },
    ingredientAmount: { color: colors.textSub, fontSize: fontSize.sm },

    chips: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },

    steps: { gap: spacing.md },
    step: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
    stepNumber: {
      width: 28,
      height: 28,
      borderRadius: radius.full,
      backgroundColor: colors.accentDim,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      marginTop: 1,
    },
    stepNumberText: { color: colors.accent, fontSize: fontSize.sm, fontWeight: '700' },
    stepText: { color: colors.textSub, fontSize: fontSize.md, flex: 1, lineHeight: 22 },

    sourceLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      alignSelf: 'center',
    },
    sourceLinkText: { color: colors.accent, fontSize: fontSize.sm },

    sourceCardRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    sourceIcon: {
      width: 40,
      height: 40,
      borderRadius: radius.md,
      backgroundColor: colors.accentDim,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sourceCardText: { flex: 1, gap: 3 },
    sourceCardTitle: {
      color: colors.text,
      fontSize: fontSize.md,
      fontWeight: '600',
    },
    sourceCardHint: {
      color: colors.textMuted,
      fontSize: fontSize.xs,
      lineHeight: 16,
    },

    errorText: { color: colors.error, fontSize: fontSize.md, textAlign: 'center' },
    backLink: { marginTop: spacing.sm },
    backLinkText: { color: colors.accent, fontSize: fontSize.md },
  });

const createSectionStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    title: {
      color: colors.textMuted,
      fontSize: fontSize.xs,
      fontWeight: '600',
      letterSpacing: 0.5,
      textTransform: 'uppercase',
    },
  });

const createMetaStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.glass,
      borderWidth: 1,
      borderColor: colors.glassBorder,
      borderRadius: radius.full,
      paddingVertical: 5,
      paddingHorizontal: 10,
    },
    label: { color: colors.textSub, fontSize: fontSize.sm },
  });
