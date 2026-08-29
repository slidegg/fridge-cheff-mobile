import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store';
import { radius, fontSize, spacing } from '@/theme';
import type { ThemeColors } from '@/theme/colors';
import type { SavedRecipeDto } from '@/api/schema';

interface Props {
  recipe: SavedRecipeDto;
  onPress: () => void;
}

export function SavedRecipeCard({ recipe, onPress }: Props) {
  const colors = useAppStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const savedDate = new Date(recipe.savedAtUtc).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.85} style={styles.card}>
      <Image source={{ uri: recipe.imageUrl }} style={styles.image} contentFit="cover" transition={300} />
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {recipe.title}
        </Text>
        <Text style={styles.date}>Saved {savedDate}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.bgSurface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.glassBorder,
      overflow: 'hidden',
      marginBottom: spacing.md,
      paddingRight: spacing.md,
    },
    image: {
      width: 72,
      height: 72,
    },
    content: {
      flex: 1,
      paddingHorizontal: spacing.md,
      gap: 4,
    },
    title: {
      color: colors.text,
      fontSize: fontSize.md,
      fontWeight: '700',
      letterSpacing: -0.2,
    },
    date: {
      color: colors.textMuted,
      fontSize: fontSize.xs,
    },
  });
