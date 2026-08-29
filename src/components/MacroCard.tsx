import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAppStore } from '@/store';
import { radius, fontSize } from '@/theme';
import type { ThemeColors } from '@/theme/colors';

interface Props {
  label: string;
  value: number;
  unit: string;
  color?: string;
}

export function MacroCard({ label, value, unit, color }: Props) {
  const colors = useAppStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const valueColor = color ?? colors.accent;

  return (
    <View style={styles.card}>
      <Text style={[styles.value, { color: valueColor }]}>{Math.round(value)}</Text>
      <Text style={styles.unit}>{unit}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    card: {
      flex: 1,
      backgroundColor: colors.glass,
      borderWidth: 1,
      borderColor: colors.glassBorder,
      borderRadius: radius.md,
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 8,
      gap: 2,
    },
    value: {
      fontSize: fontSize.xl,
      fontWeight: '700',
      letterSpacing: -0.5,
    },
    unit: {
      color: colors.textMuted,
      fontSize: fontSize.xs,
      fontWeight: '500',
    },
    label: {
      color: colors.textSub,
      fontSize: fontSize.xs,
      marginTop: 2,
    },
  });
