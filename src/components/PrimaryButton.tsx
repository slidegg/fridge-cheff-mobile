import React, { useMemo } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store';
import { radius, fontSize } from '@/theme';
import type { ThemeColors } from '@/theme/colors';

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost';
  style?: ViewStyle;
  icon?: React.ReactNode;
}

export function PrimaryButton({
  label,
  onPress,
  loading,
  disabled,
  variant = 'primary',
  style,
  icon,
}: Props) {
  const colors = useAppStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const isDisabled = disabled || loading;

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        disabled={isDisabled}
        activeOpacity={0.85}
        style={style}
      >
        <LinearGradient
          colors={isDisabled ? ['#3a322c', '#2a241f'] : colors.accentGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.primaryInner}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <View style={styles.row}>
              {icon}
              <Text style={[styles.primaryLabel, icon ? { marginLeft: 8 } : null]}>
                {label}
              </Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === 'secondary') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        disabled={isDisabled}
        activeOpacity={0.75}
        style={[styles.secondary, isDisabled && styles.disabledSecondary, style]}
      >
        {loading ? (
          <ActivityIndicator color={colors.accent} size="small" />
        ) : (
          <View style={styles.row}>
            {icon}
            <Text style={[styles.secondaryLabel, icon ? { marginLeft: 8 } : null]}>
              {label}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={handlePress} disabled={isDisabled} activeOpacity={0.6} style={style}>
      <Text style={styles.ghostLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    primaryInner: {
      height: 54,
      borderRadius: radius.lg,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 24,
    },
    primaryLabel: {
      color: '#fff',
      fontSize: fontSize.md,
      fontWeight: '600',
      letterSpacing: 0.2,
    },
    secondary: {
      height: 54,
      borderRadius: radius.lg,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.accentBorder,
      backgroundColor: colors.accentDim,
      paddingHorizontal: 24,
    },
    disabledSecondary: {
      borderColor: colors.glassBorder,
      backgroundColor: 'transparent',
    },
    secondaryLabel: {
      color: colors.accent,
      fontSize: fontSize.md,
      fontWeight: '600',
      letterSpacing: 0.2,
    },
    ghostLabel: {
      color: colors.textSub,
      fontSize: fontSize.md,
      textAlign: 'center',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
    },
  });
