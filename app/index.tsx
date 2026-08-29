import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAppStore } from '@/store';
import { api } from '@/api/client';
import { fontSize, spacing, radius } from '@/theme';
import type { ThemeColors } from '@/theme/colors';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { deviceId, resetFlow, colors } = useAppStore();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const { data: usage } = useQuery({
    queryKey: ['usage', deviceId],
    queryFn: async () => {
      const { data } = await api.GET('/api/usage/me', {
        params: { query: { deviceId: deviceId! } },
      });
      return data;
    },
    enabled: !!deviceId,
  });

  const handleScan = () => {
    resetFlow();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/scan');
  };

  const handleSettings = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/settings');
  };

  const handleSaved = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/saved');
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[colors.bgGradient[0], colors.bgGradient[1], colors.bg]}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Saved + Settings */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={handleSaved}
            style={[styles.iconButton, { marginRight: spacing.sm }]}
            activeOpacity={0.7}
          >
            <Ionicons name="bookmark-outline" size={20} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleSettings}
            style={styles.iconButton}
            activeOpacity={0.7}
          >
            <Ionicons name="settings-outline" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Branding */}
        <View style={styles.brandBlock}>
          <View style={styles.logoRing}>
            <Text style={styles.logoEmoji}>🧑‍🍳</Text>
          </View>
          <Text style={styles.appName}>Fridge Cheff</Text>
          <Text style={styles.tagline}>What's in your fridge today?</Text>
        </View>

        {/* Usage card */}
        {usage && (
          <GlassCard style={styles.usageCard} padding={20}>
            <Text style={styles.usageTitle}>Today's usage</Text>
            <View style={styles.usageRow}>
              <UsagePill
                label="Scans"
                used={usage.scansUsed}
                limit={usage.scanLimit}
                unlimited={usage.isUnlimited}
                colors={colors}
              />
              <UsagePill
                label="Searches"
                used={usage.recipeSearchesUsed}
                limit={usage.recipeSearchLimit}
                unlimited={usage.isUnlimited}
                colors={colors}
              />
              <UsagePill
                label="Details"
                used={usage.recipeDetailsUsed}
                limit={usage.recipeDetailLimit}
                unlimited={usage.isUnlimited}
                colors={colors}
              />
            </View>
          </GlassCard>
        )}

        {/* CTA */}
        <View style={styles.actions}>
          <PrimaryButton
            label="Scan Ingredients"
            onPress={handleScan}
            icon={<Ionicons name="camera" size={18} color="#fff" />}
          />
        </View>

        {/* Tip */}
        <GlassCard style={styles.tipCard} padding={16}>
          <View style={styles.tipRow}>
            <Ionicons name="information-circle-outline" size={16} color={colors.textMuted} />
            <Text style={styles.tipText}>
              Take 1–2 photos of your fridge, counter, or pantry. The AI detects your available ingredients.
            </Text>
          </View>
        </GlassCard>
      </ScrollView>
    </View>
  );
}

function UsagePill({
  label,
  used,
  limit,
  unlimited,
  colors,
}: {
  label: string;
  used: number;
  limit: number;
  unlimited: boolean;
  colors: ThemeColors;
}) {
  const styles = useMemo(() => createStyles(colors), [colors]);
  const full = !unlimited && used >= limit;

  return (
    <View style={[styles.pill, full && styles.pillFull]}>
      <Text style={[styles.pillCount, full && { color: colors.error }]}>
        {unlimited ? `${used}/∞` : `${used}/${limit}`}
      </Text>
      <Text style={styles.pillLabel}>{label}</Text>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    root: { flex: 1 },
    scroll: { paddingHorizontal: 24, gap: spacing.xxl },

    topBar: { flexDirection: 'row', justifyContent: 'flex-end' },
    iconButton: {
      width: 36,
      height: 36,
      borderRadius: radius.full,
      backgroundColor: colors.glass,
      borderWidth: 1,
      borderColor: colors.glassBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },

    brandBlock: { alignItems: 'center', gap: spacing.md, marginTop: -spacing.lg },
    logoRing: {
      width: 80,
      height: 80,
      borderRadius: radius.full,
      backgroundColor: colors.accentDim,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoEmoji: { fontSize: 36 },
    appName: {
      color: colors.text,
      fontSize: fontSize.xxxl,
      fontWeight: '800',
      letterSpacing: -1,
    },
    tagline: {
      color: colors.textSub,
      fontSize: fontSize.md,
      letterSpacing: 0.1,
    },

    usageCard: {},
    usageTitle: {
      color: colors.textMuted,
      fontSize: fontSize.xs,
      fontWeight: '600',
      letterSpacing: 0.5,
      textTransform: 'uppercase',
      marginBottom: spacing.md,
    },
    usageRow: { flexDirection: 'row', gap: spacing.sm },
    pill: {
      flex: 1,
      backgroundColor: colors.glass,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.glassBorder,
      alignItems: 'center',
      paddingVertical: 10,
    },
    pillFull: { borderColor: colors.error, backgroundColor: colors.errorDim },
    pillCount: { color: colors.text, fontSize: fontSize.lg, fontWeight: '700' },
    pillLabel: { color: colors.textMuted, fontSize: fontSize.xs, marginTop: 2 },

    actions: { gap: 0 },

    tipCard: {},
    tipRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
    tipText: {
      color: colors.textMuted,
      fontSize: fontSize.sm,
      flex: 1,
      lineHeight: 18,
    },
  });
