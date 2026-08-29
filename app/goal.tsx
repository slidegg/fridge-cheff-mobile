import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PrimaryButton } from '@/components/PrimaryButton';
import { GlassCard } from '@/components/GlassCard';
import { MEAL_TYPES, DIETS, type FilterOption } from '@/constants/filters';
import { useAppStore, type MealType, type Diet } from '@/store';
import { fontSize, spacing, radius } from '@/theme';
import type { ThemeColors } from '@/theme/colors';

export default function PreferencesScreen() {
  const insets = useSafeAreaInsets();
  const { setFocusIngredient, setSearchFilters, confirmedIngredients, colors } = useAppStore();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [mealType, setMealType] = useState<MealType | null>(null);
  const [diet, setDiet] = useState<Diet | null>(null);
  const [caloriesText, setCaloriesText] = useState('');
  const [focus, setFocus] = useState<string | null>(null);
  const [customFocus, setCustomFocus] = useState('');

  const handleContinue = () => {
    const parsedCalories = parseInt(caloriesText.trim(), 10);
    setFocusIngredient(focus);
    setSearchFilters({
      mealType,
      diet,
      maxCalories: Number.isFinite(parsedCalories) && parsedCalories > 0 ? parsedCalories : null,
    });
    router.push('/recipes');
  };

  const toggleMealType = (key: MealType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMealType((prev) => (prev === key ? null : key));
  };

  const toggleDiet = (key: Diet) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDiet((prev) => (prev === key ? null : key));
  };

  const toggleFocusChip = (name: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (focus === name) {
      setFocus(null);
    } else {
      setFocus(name);
      setCustomFocus('');
    }
  };

  const applyCustomFocus = () => {
    const trimmed = customFocus.trim().toLowerCase();
    if (!trimmed) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFocus(trimmed);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient colors={colors.bgGradient} style={StyleSheet.absoluteFill} />

      <ScreenHeader title="Preferences" />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>What are you{'\n'}craving?</Text>
        <Text style={styles.sub}>
          Everything here is optional — leave it all untouched to see the best matches for your ingredients.
        </Text>

        {/* Meal type */}
        <Section
          icon="time-outline"
          title="Meal type"
          onClear={mealType ? () => setMealType(null) : undefined}
          colors={colors}
        >
          <Text style={styles.hint}>Lunch shows main dishes ready in 30 minutes or less.</Text>
          <ChipRow options={MEAL_TYPES} selected={mealType} onToggle={toggleMealType} colors={colors} />
        </Section>

        {/* Diet */}
        <Section
          icon="fitness-outline"
          title="Diet"
          onClear={diet ? () => setDiet(null) : undefined}
          colors={colors}
        >
          <ChipRow options={DIETS} selected={diet} onToggle={toggleDiet} colors={colors} />
        </Section>

        {/* Calorie cap */}
        <Section icon="flame-outline" title="Calorie cap" colors={colors}>
          <Text style={styles.hint}>
            Only show recipes at or under this many kcal per serving — handy when you have a limited calorie budget left for the day.
          </Text>
          <GlassCard padding={12}>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                value={caloriesText}
                onChangeText={(t) => setCaloriesText(t.replace(/[^0-9]/g, ''))}
                placeholder="e.g. 600"
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
                returnKeyType="done"
                maxLength={4}
              />
              <Text style={styles.kcalSuffix}>kcal</Text>
            </View>
          </GlassCard>
        </Section>

        {/* Focus ingredient */}
        <Section
          icon="star-outline"
          title="Focus on an ingredient"
          onClear={focus ? () => { setFocus(null); setCustomFocus(''); } : undefined}
          colors={colors}
        >
          <Text style={styles.hint}>
            Prioritize recipes that prominently use a specific ingredient — like using up eggs or featuring protein powder.
          </Text>

          {confirmedIngredients.length > 0 && (
            <View style={styles.chips}>
              {confirmedIngredients.map((name) => {
                const isSelected = focus === name;
                return (
                  <TouchableOpacity
                    key={name}
                    onPress={() => toggleFocusChip(name)}
                    activeOpacity={0.75}
                    style={[
                      styles.chip,
                      isSelected && { borderColor: colors.accent, backgroundColor: colors.accentDim },
                    ]}
                  >
                    <Text style={[styles.chipLabel, isSelected && { color: colors.accent }]}>
                      {name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <GlassCard padding={12}>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                value={customFocus}
                onChangeText={setCustomFocus}
                placeholder="or type any ingredient…"
                placeholderTextColor={colors.textMuted}
                onSubmitEditing={applyCustomFocus}
                returnKeyType="done"
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={applyCustomFocus}
                disabled={!customFocus.trim()}
              >
                <Ionicons name="checkmark" size={20} color={colors.accent} />
              </TouchableOpacity>
            </View>
          </GlassCard>

          {focus && (
            <View style={styles.activeFocusRow}>
              <Ionicons name="star" size={14} color={colors.accent} />
              <Text style={styles.activeFocusText}>Focusing on "{focus}"</Text>
            </View>
          )}
        </Section>

        <PrimaryButton label="Find Recipes" onPress={handleContinue} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Section({
  icon,
  title,
  onClear,
  colors,
  children,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  onClear?: () => void;
  colors: ThemeColors;
  children: React.ReactNode;
}) {
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionIcon}>
          <Ionicons name={icon} size={16} color={colors.accent} />
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
        {onClear && (
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onClear();
            }}
            hitSlop={8}
          >
            <Text style={styles.clearLabel}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>
      {children}
    </View>
  );
}

function ChipRow<K extends string>({
  options,
  selected,
  onToggle,
  colors,
}: {
  options: FilterOption<K>[];
  selected: K | null;
  onToggle: (key: K) => void;
  colors: ThemeColors;
}) {
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.chips}>
      {options.map((option) => {
        const isSelected = selected === option.key;
        return (
          <TouchableOpacity
            key={option.key}
            onPress={() => onToggle(option.key)}
            activeOpacity={0.75}
            style={[
              styles.chip,
              styles.iconChip,
              isSelected && { borderColor: colors.accent, backgroundColor: colors.accentDim },
            ]}
          >
            <Ionicons
              name={option.icon}
              size={15}
              color={isSelected ? colors.accent : colors.textMuted}
            />
            <Text style={[styles.chipLabel, isSelected && { color: colors.accent }]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    root: { flex: 1 },
    scroll: { paddingHorizontal: 24, gap: spacing.xl },
    heading: {
      color: colors.text,
      fontSize: 30,
      fontWeight: '800',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    sub: {
      color: colors.textSub,
      fontSize: fontSize.md,
      lineHeight: 22,
      marginTop: -spacing.sm,
    },

    section: { gap: spacing.sm },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    sectionIcon: {
      width: 30,
      height: 30,
      borderRadius: radius.md,
      backgroundColor: colors.accentDim,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sectionTitle: {
      flex: 1,
      color: colors.text,
      fontSize: fontSize.md,
      fontWeight: '700',
      letterSpacing: -0.2,
    },
    clearLabel: {
      color: colors.accent,
      fontSize: fontSize.xs,
      fontWeight: '600',
    },
    hint: {
      color: colors.textMuted,
      fontSize: fontSize.xs,
      lineHeight: 16,
    },

    chips: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
    chip: {
      backgroundColor: colors.glass,
      borderWidth: 1,
      borderColor: colors.glassBorder,
      borderRadius: radius.full,
      paddingVertical: 7,
      paddingHorizontal: 12,
      margin: 4,
    },
    iconChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    chipLabel: {
      color: colors.text,
      fontSize: fontSize.sm,
      fontWeight: '500',
    },

    inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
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
    kcalSuffix: {
      color: colors.textMuted,
      fontSize: fontSize.md,
      fontWeight: '600',
      paddingRight: spacing.sm,
    },
    confirmBtn: {
      width: 44,
      height: 44,
      backgroundColor: colors.accentDim,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },

    activeFocusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    activeFocusText: { color: colors.accent, fontSize: fontSize.sm, fontWeight: '600' },
  });
