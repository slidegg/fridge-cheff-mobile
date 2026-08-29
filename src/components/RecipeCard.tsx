import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store';
import { radius, fontSize, spacing } from '@/theme';
import type { ThemeColors } from '@/theme/colors';
import type { RecipeSummaryDto } from '@/api/schema';

interface Props {
  recipe: RecipeSummaryDto;
  onPress: () => void;
}

export function RecipeCard({ recipe, onPress }: Props) {
  const colors = useAppStore((s) => s.colors);
  const colorScheme = useAppStore((s) => s.colorScheme);
  const styles = useMemo(() => createStyles(colors), [colors]);

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.88}
      style={styles.card}
    >
      {/* Hero image */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: recipe.imageUrl }}
          style={styles.image}
          contentFit="cover"
          transition={300}
        />
        <LinearGradient
          colors={colorScheme === 'dark'
            ? ['transparent', 'rgba(21,16,12,0.85)']
            : ['transparent', 'rgba(255,239,226,0.9)']}
          style={StyleSheet.absoluteFill}
        />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {recipe.title}
        </Text>

        <Text style={styles.reason} numberOfLines={2}>
          {recipe.reason}
        </Text>

        <View style={styles.badges}>
          {recipe.featuresFocusIngredient && (
            <View style={[styles.badge, styles.focusBadge]}>
              <Text style={[styles.badgeText, styles.focusBadgeText]}>⭐ Featuring</Text>
            </View>
          )}
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              ✓ {recipe.usedIngredientCount} ingredients
            </Text>
          </View>
          {recipe.readyInMinutes > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>⏱ {recipe.readyInMinutes} min</Text>
            </View>
          )}
          {recipe.calories != null && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>🔥 {Math.round(recipe.calories)} kcal</Text>
            </View>
          )}
          {recipe.missedIngredientCount > 0 && (
            <View style={[styles.badge, styles.missingBadge]}>
              <Text style={[styles.badgeText, styles.missingBadgeText]}>
                🛒 {recipe.missedIngredientCount} to buy
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.bgSurface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.glassBorder,
      overflow: 'hidden',
      marginBottom: spacing.md,
    },
    imageContainer: {
      height: 180,
      width: '100%',
    },
    image: {
      width: '100%',
      height: '100%',
    },
    content: {
      padding: spacing.lg,
      gap: spacing.sm,
    },
    title: {
      color: colors.text,
      fontSize: fontSize.lg,
      fontWeight: '700',
      letterSpacing: -0.3,
    },
    reason: {
      color: colors.textSub,
      fontSize: fontSize.sm,
      lineHeight: 18,
    },
    badges: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
      marginTop: spacing.xs,
    },
    badge: {
      backgroundColor: colors.accentDim,
      borderRadius: radius.full,
      paddingVertical: 4,
      paddingHorizontal: 10,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    badgeText: {
      color: colors.accent,
      fontSize: fontSize.xs,
      fontWeight: '600',
    },
    focusBadge: {
      backgroundColor: colors.tastyDim,
      borderColor: colors.tasty,
    },
    focusBadgeText: {
      color: colors.tasty,
    },
    missingBadge: {
      backgroundColor: 'transparent',
      borderColor: colors.glassBorderStrong,
    },
    missingBadgeText: {
      color: colors.textMuted,
    },
  });
