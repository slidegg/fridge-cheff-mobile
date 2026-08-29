import React, { useMemo } from 'react';
import { View, StyleSheet, Platform, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useAppStore } from '@/store';
import { radius } from '@/theme';
import type { ThemeColors } from '@/theme/colors';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: number;
  padding?: number;
}

export function GlassCard({ children, style, intensity = 18, padding = 16 }: Props) {
  const colors = useAppStore((s) => s.colors);
  const colorScheme = useAppStore((s) => s.colorScheme);
  const styles = useMemo(() => createStyles(colors), [colors]);

  const containerStyle = [styles.base, { padding }, style];

  if (Platform.OS === 'ios') {
    return (
      <BlurView intensity={intensity} tint={colorScheme} style={containerStyle}>
        {children}
      </BlurView>
    );
  }

  return <View style={[containerStyle, styles.androidFallback]}>{children}</View>;
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    base: {
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.glassBorder,
      overflow: 'hidden',
    },
    androidFallback: {
      backgroundColor: colors.bgSurface,
    },
  });
