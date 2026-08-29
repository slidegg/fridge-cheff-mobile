import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader } from '@/components/ScreenHeader';
import { IngredientChip } from '@/components/IngredientChip';
import { PrimaryButton } from '@/components/PrimaryButton';
import { GlassCard } from '@/components/GlassCard';
import { useAppStore } from '@/store';
import { api } from '@/api/client';
import { fontSize, spacing, radius } from '@/theme';
import type { ThemeColors } from '@/theme/colors';

export default function ConfirmScreen() {
  const insets = useSafeAreaInsets();
  const { scanId, detectedIngredients, setConfirmedIngredients, isManualEntry, colors } = useAppStore();
  const styles = useMemo(() => createStyles(colors), [colors]);

  // Chips are keyed by name, so guard against the same ingredient arriving twice
  // (e.g. detected in more than one photo) regardless of casing.
  const [ingredients, setIngredients] = useState<string[]>(() => {
    const seen = new Set<string>();
    return detectedIngredients
      .map((i) => i.name)
      .filter((name) => {
        const key = name.trim().toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  });
  const [newIngredient, setNewIngredient] = useState('');
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const getConfidence = (name: string) =>
    detectedIngredients.find((i) => i.name === name)?.confidence ?? 1;

  const remove = (name: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIngredients((prev) => prev.filter((i) => i !== name));
  };

  const add = () => {
    const trimmed = newIngredient.trim().toLowerCase();
    // Detected names keep the model's own casing, so compare case-insensitively.
    if (!trimmed || ingredients.some((i) => i.trim().toLowerCase() === trimmed)) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIngredients((prev) => [...prev, trimmed]);
    setNewIngredient('');
  };

  const confirmMutation = useMutation({
    mutationFn: async () => {
      if (!scanId) throw new Error('No active scan.');
      const { data, error } = await api.POST(
        '/api/fridge-scans/{scanId}/confirm-ingredients',
        {
          params: { path: { scanId } },
          body: { ingredients },
        },
      );
      if (error) throw new Error((error as any).error ?? 'Confirm failed');
      return data;
    },
    onSuccess: (data) => {
      setConfirmedIngredients(data!.confirmedIngredients);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.push('/goal');
    },
    onError: (e: Error) => Alert.alert('Error', e.message),
  });

  return (
    <View style={styles.root}>
      <LinearGradient colors={colors.bgGradient} style={StyleSheet.absoluteFill} />

      <ScreenHeader
        title="Your Ingredients"
        subtitle={isManualEntry ? `${ingredients.length} added` : `${ingredients.length} detected`}
      />

      <ScrollView
        style={styles.scrollFlex}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Warning */}
        {!isManualEntry && (
          <GlassCard style={styles.warning} padding={12}>
            <View style={styles.warningRow}>
              <Ionicons name="warning-outline" size={15} color={colors.warning} />
              <Text style={styles.warningText}>
                Quantities are visual estimates. Remove anything that isn't available.
              </Text>
            </View>
          </GlassCard>
        )}

        {/* Chips */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            {isManualEntry ? 'Your ingredients' : 'Detected ingredients'}
          </Text>
          <View style={styles.chips}>
            {ingredients.map((name) => (
              <IngredientChip
                key={name}
                name={name}
                confidence={getConfidence(name)}
                onRemove={() => remove(name)}
              />
            ))}
            {ingredients.length === 0 && (
              <Text style={styles.empty}>
                {isManualEntry
                  ? 'No ingredients yet — add some below.'
                  : 'No ingredients — add some below.'}
              </Text>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Fixed footer — always reachable, rises above the keyboard */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            styles.footer,
            { paddingBottom: keyboardVisible ? spacing.lg : insets.bottom + spacing.lg },
          ]}
        >
          <GlassCard style={styles.addCard} padding={12}>
            <Text style={styles.sectionLabel}>Add an ingredient</Text>
            <View style={styles.addRow}>
              <TextInput
                style={styles.input}
                value={newIngredient}
                onChangeText={setNewIngredient}
                placeholder="e.g. olive oil"
                placeholderTextColor={colors.textMuted}
                onSubmitEditing={add}
                returnKeyType="done"
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.addBtn}
                onPress={add}
                disabled={!newIngredient.trim()}
              >
                <Ionicons name="add" size={22} color={colors.accent} />
              </TouchableOpacity>
            </View>
          </GlassCard>

          <PrimaryButton
            label="Continue"
            onPress={() => confirmMutation.mutate()}
            loading={confirmMutation.isPending}
            disabled={ingredients.length === 0}
            style={{ marginTop: spacing.md }}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    root: { flex: 1 },
    scrollFlex: { flex: 1 },
    scroll: { paddingHorizontal: 24, paddingTop: spacing.sm, gap: spacing.xl, paddingBottom: spacing.xl },

    warning: {},
    warningRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
    warningText: { color: colors.warning, fontSize: fontSize.sm, flex: 1, lineHeight: 18 },

    section: { gap: spacing.sm },
    sectionLabel: {
      color: colors.textMuted,
      fontSize: fontSize.xs,
      fontWeight: '600',
      letterSpacing: 0.5,
      textTransform: 'uppercase',
      marginBottom: spacing.xs,
    },
    chips: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
    empty: { color: colors.textMuted, fontSize: fontSize.sm, padding: 8 },

    footer: {
      paddingHorizontal: 24,
      paddingTop: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.separator,
    },
    addCard: {},
    addRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
    input: {
      flex: 1,
      height: 44,
      backgroundColor: colors.glass,
      borderWidth: 1,
      borderColor: colors.glassBorder,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      color: colors.text,
      fontSize: fontSize.md,
    },
    addBtn: {
      width: 44,
      height: 44,
      backgroundColor: colors.accentDim,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
