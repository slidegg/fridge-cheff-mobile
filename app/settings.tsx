import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PrimaryButton } from '@/components/PrimaryButton';
import { GlassCard } from '@/components/GlassCard';
import { IngredientChip } from '@/components/IngredientChip';
import { useAppStore } from '@/store';
import { api } from '@/api/client';
import { fontSize, spacing, radius } from '@/theme';
import type { ThemeColors } from '@/theme/colors';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { deviceId, colors, colorScheme, toggleColorScheme } = useAppStore();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [allowMissing, setAllowMissing] = useState(false);
  const [maxMissing, setMaxMissing] = useState(1);
  const [ignorePantry, setIgnorePantry] = useState(true);
  const [alwaysAvailable, setAlwaysAvailable] = useState<string[]>([]);
  const [newItem, setNewItem] = useState('');
  const [hydrated, setHydrated] = useState(false);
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

  const { data, isLoading } = useQuery({
    queryKey: ['device-settings', deviceId],
    queryFn: async () => {
      const { data } = await api.GET('/api/devices/settings', {
        params: { query: { deviceId: deviceId! } },
      });
      return data;
    },
    enabled: !!deviceId,
    staleTime: 0,
    refetchOnMount: 'always',
  });

  useEffect(() => {
    if (data && !hydrated) {
      setAllowMissing(data.allowMissingIngredients);
      setMaxMissing(data.maxMissingIngredients ?? 1);
      setIgnorePantry(data.ignorePantry);
      setAlwaysAvailable(data.alwaysAvailableIngredients);
      setHydrated(true);
    }
  }, [data, hydrated]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!deviceId) return;
      const { data, error } = await api.PUT('/api/devices/settings', {
        body: {
          deviceId,
          allowMissingIngredients: allowMissing,
          maxMissingIngredients: maxMissing,
          ignorePantry,
          alwaysAvailableIngredients: alwaysAvailable,
        },
      });
      if (error) throw new Error((error as any).error ?? 'Save failed');
      return data;
    },
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: ['device-settings', deviceId] });
      Alert.alert('Saved', 'Your settings have been updated.');
    },
    onError: (e: Error) => Alert.alert('Error', e.message),
  });

  const adjustMaxMissing = (delta: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMaxMissing((prev) => Math.min(10, Math.max(0, prev + delta)));
  };

  const removeItem = (item: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAlwaysAvailable((prev) => prev.filter((s) => s !== item));
  };

  const addItem = () => {
    const trimmed = newItem.trim().toLowerCase();
    if (!trimmed || alwaysAvailable.includes(trimmed)) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAlwaysAvailable((prev) => [...prev, trimmed]);
    setNewItem('');
  };

  const handleToggleTheme = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleColorScheme();
  };

  const showIgnorePantryInfo = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert(
      'Ignore Common Pantry Items',
      'Spoonacular\'s recipe search API describes this flag as:\n\n' +
        '"Whether to ignore typical pantry items, such as water, salt, flour, etc."\n\n' +
        'When on, the search won\'t count those basics against a recipe — so a recipe needing only salt beyond your ingredients is still considered a full match. When off, even basics like salt count as missing.',
    );
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={colors.bgGradient} style={StyleSheet.absoluteFill} />

      <ScreenHeader title="Settings" />

      <ScrollView
        style={styles.scrollFlex}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Appearance */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Appearance</Text>
          <GlassCard padding={4}>
            <View style={styles.row}>
              <View style={styles.rowIcon}>
                <Ionicons
                  name={colorScheme === 'dark' ? 'moon' : 'sunny'}
                  size={18}
                  color={colors.accent}
                />
              </View>
              <Text style={styles.rowLabel}>
                {colorScheme === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </Text>
              <Switch
                value={colorScheme === 'light'}
                onValueChange={handleToggleTheme}
                trackColor={{ false: colors.glassBorderStrong, true: colors.accent }}
                thumbColor="#fff"
              />
            </View>
          </GlassCard>
        </View>

        {/* Recipe matching */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Recipe Matching</Text>
          <GlassCard padding={4}>
            <View style={styles.row}>
              <View style={styles.rowIcon}>
                <Ionicons name="leaf-outline" size={18} color={colors.accent} />
              </View>
              <Text style={styles.rowLabel}>Ignore common pantry items</Text>
              <TouchableOpacity
                onPress={showIgnorePantryInfo}
                hitSlop={8}
                style={styles.infoBtn}
              >
                <Ionicons name="information-circle-outline" size={18} color={colors.textMuted} />
              </TouchableOpacity>
              <Switch
                value={ignorePantry}
                onValueChange={(v) => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setIgnorePantry(v);
                }}
                trackColor={{ false: colors.glassBorderStrong, true: colors.accent }}
                thumbColor="#fff"
              />
            </View>

            <View style={[styles.row, styles.subRow]}>
              <View style={styles.rowIcon}>
                <Ionicons name="basket-outline" size={18} color={colors.accent} />
              </View>
              <Text style={styles.rowLabel}>Allow missing ingredients</Text>
              <Switch
                value={allowMissing}
                onValueChange={(v) => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setAllowMissing(v);
                }}
                trackColor={{ false: colors.glassBorderStrong, true: colors.accent }}
                thumbColor="#fff"
              />
            </View>

            {allowMissing && (
              <View style={[styles.row, styles.subRow]}>
                <Text style={styles.rowLabel}>Max missing ingredients</Text>
                <View style={styles.stepper}>
                  <TouchableOpacity
                    style={styles.stepperBtn}
                    onPress={() => adjustMaxMissing(-1)}
                    disabled={maxMissing <= 0}
                  >
                    <Ionicons name="remove" size={16} color={colors.text} />
                  </TouchableOpacity>
                  <Text style={styles.stepperValue}>{maxMissing}</Text>
                  <TouchableOpacity
                    style={styles.stepperBtn}
                    onPress={() => adjustMaxMissing(1)}
                    disabled={maxMissing >= 10}
                  >
                    <Ionicons name="add" size={16} color={colors.text} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </GlassCard>
          <Text style={styles.hint}>
            "Ignore common pantry items" tells the recipe search to not penalize recipes for needing basic staples like salt, pepper, or oil. "Allow missing ingredients" controls how many other extra ingredients a recipe may still need.
          </Text>
        </View>

        {/* Always available */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Always Available</Text>
          <Text style={styles.hint}>
            Ingredients you always have on hand — like pasta or rice. These are treated as available in every search, even if not scanned.
          </Text>
          <View style={styles.chips}>
            {alwaysAvailable.map((item) => (
              <IngredientChip key={item} name={item} onRemove={() => removeItem(item)} />
            ))}
            {alwaysAvailable.length === 0 && (
              <Text style={styles.empty}>None yet — add some below.</Text>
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
                value={newItem}
                onChangeText={setNewItem}
                placeholder="e.g. pasta, rice"
                placeholderTextColor={colors.textMuted}
                onSubmitEditing={addItem}
                returnKeyType="done"
                autoCapitalize="none"
              />
              <TouchableOpacity style={styles.addBtn} onPress={addItem} disabled={!newItem.trim()}>
                <Ionicons name="add" size={22} color={colors.accent} />
              </TouchableOpacity>
            </View>
          </GlassCard>

          <PrimaryButton
            label="Save Settings"
            onPress={() => saveMutation.mutate()}
            loading={saveMutation.isPending}
            disabled={isLoading}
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

    section: { gap: spacing.sm },
    sectionLabel: {
      color: colors.textMuted,
      fontSize: fontSize.xs,
      fontWeight: '600',
      letterSpacing: 0.5,
      textTransform: 'uppercase',
      marginBottom: spacing.xs,
    },

    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 12,
      gap: spacing.sm,
    },
    subRow: {
      borderTopWidth: 1,
      borderTopColor: colors.separator,
    },
    rowIcon: {
      width: 28,
      alignItems: 'center',
    },
    rowLabel: {
      flex: 1,
      color: colors.text,
      fontSize: fontSize.md,
      fontWeight: '500',
    },
    infoBtn: {
      marginRight: spacing.xs,
    },

    stepper: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    stepperBtn: {
      width: 28,
      height: 28,
      borderRadius: radius.full,
      backgroundColor: colors.accentDim,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepperValue: {
      color: colors.text,
      fontSize: fontSize.md,
      fontWeight: '700',
      minWidth: 20,
      textAlign: 'center',
    },

    hint: {
      color: colors.textMuted,
      fontSize: fontSize.xs,
      lineHeight: 16,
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
