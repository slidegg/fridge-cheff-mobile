import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store';
import { radius, fontSize } from '@/theme';
import type { ThemeColors } from '@/theme/colors';

interface Props {
  name: string;
  confidence?: number;
  onRemove?: () => void;
  variant?: 'default' | 'confirmed' | 'missing';
}

export function IngredientChip({ name, confidence = 1, onRemove, variant = 'default' }: Props) {
  const colors = useAppStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);

  const handleRemove = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onRemove?.();
  };

  const chipStyle = [
    styles.chip,
    variant === 'confirmed' && styles.confirmed,
    variant === 'missing' && styles.missing,
    { opacity: 0.5 + confidence * 0.5 },
  ];

  const textColor =
    variant === 'confirmed'
      ? colors.success
      : variant === 'missing'
      ? colors.error
      : colors.text;

  return (
    <View style={chipStyle}>
      <Text style={[styles.label, { color: textColor }]} numberOfLines={1}>
        {name}
      </Text>
      {onRemove ? (
        <TouchableOpacity onPress={handleRemove} style={styles.removeBtn} hitSlop={8}>
          <Ionicons name="close" size={13} color={textColor} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.glass,
      borderWidth: 1,
      borderColor: colors.glassBorder,
      borderRadius: radius.full,
      paddingVertical: 6,
      paddingLeft: 12,
      paddingRight: 8,
      margin: 4,
    },
    confirmed: {
      backgroundColor: colors.successDim,
      borderColor: colors.success,
    },
    missing: {
      backgroundColor: colors.errorDim,
      borderColor: colors.error,
    },
    label: {
      fontSize: fontSize.sm,
      fontWeight: '500',
    },
    removeBtn: {
      marginLeft: 6,
      width: 16,
      height: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
