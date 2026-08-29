import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { GlassCard } from './GlassCard';
import { useAppStore } from '@/store';
import { fontSize, spacing } from '@/theme';
import type { ThemeColors } from '@/theme/colors';

interface Props {
  message: string;
  suggestions?: string[];
}

export function EmptyState({ message, suggestions }: Props) {
  const colors = useAppStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <GlassCard style={styles.card}>
      <Text style={styles.emoji}>🔍</Text>
      <Text style={styles.message}>{message}</Text>
      {suggestions && suggestions.length > 0 && (
        <View style={styles.suggestions}>
          <Text style={styles.suggestionsTitle}>Try one of these:</Text>
          {suggestions.map((s, i) => (
            <View key={i} style={styles.suggestionRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.suggestionText}>{s}</Text>
            </View>
          ))}
        </View>
      )}
    </GlassCard>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    card: {
      alignItems: 'center',
      padding: spacing.xxl,
      gap: spacing.md,
    },
    emoji: {
      fontSize: 40,
      marginBottom: spacing.sm,
    },
    message: {
      color: colors.text,
      fontSize: fontSize.md,
      fontWeight: '600',
      textAlign: 'center',
      lineHeight: 22,
    },
    suggestions: {
      width: '100%',
      marginTop: spacing.sm,
      gap: spacing.sm,
    },
    suggestionsTitle: {
      color: colors.textSub,
      fontSize: fontSize.sm,
      fontWeight: '600',
      marginBottom: spacing.xs,
    },
    suggestionRow: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    bullet: {
      color: colors.accent,
      fontSize: fontSize.sm,
    },
    suggestionText: {
      color: colors.textSub,
      fontSize: fontSize.sm,
      flex: 1,
      lineHeight: 18,
    },
  });
