import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PrimaryButton } from '@/components/PrimaryButton';
import { GlassCard } from '@/components/GlassCard';
import { useAppStore } from '@/store';
import { api, BASE_URL } from '@/api/client';
import { fontSize, spacing, radius } from '@/theme';
import type { ThemeColors } from '@/theme/colors';
import type { components } from '@/api/schema';

interface Asset {
  uri: string;
}

const MAX_PHOTOS = 4;

export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [uploading, setUploading] = useState(false);
  const [startingManual, setStartingManual] = useState(false);
  const { deviceId, setScanResult, colors } = useAppStore();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const pickImage = async (useCamera: boolean) => {
    if (assets.length >= MAX_PHOTOS) return;

    const permission = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Permission required', 'Please allow access in Settings.');
      return;
    }

    const remaining = MAX_PHOTOS - assets.length;
    const result = useCamera
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.8,
          allowsMultipleSelection: true,
          selectionLimit: remaining,
        });

    if (result.canceled || result.assets.length === 0) return;

    // iPhone cameras capture HEIC by default, which OpenAI's vision API
    // doesn't accept. Re-encode to JPEG regardless of source format.
    const jpegs = await Promise.all(
      result.assets.slice(0, remaining).map((picked) =>
        ImageManipulator.manipulateAsync(
          picked.uri,
          [],
          { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG },
        ),
      ),
    );

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setAssets((prev) => [...prev, ...jpegs.map((j) => ({ uri: j.uri }))].slice(0, MAX_PHOTOS));
  };

  const removeAsset = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAssets((prev) => prev.filter((_, i) => i !== index));
  };

  const upload = async () => {
    if (!deviceId || assets.length === 0) return;
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('deviceId', deviceId);
      assets.forEach((asset, i) => {
        formData.append('images', {
          uri: asset.uri,
          type: 'image/jpeg',
          name: `scan_${i}.jpg`,
        } as unknown as Blob);
      });

      const res = await fetch(`${BASE_URL}/api/fridge-scans`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Upload failed' }));
        throw new Error(err.error ?? 'Upload failed');
      }

      const data: components['schemas']['FridgeScanResponse'] = await res.json();
      setScanResult(data.scanId, data.detectedItems);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.push('/confirm');
    } catch (e: any) {
      Alert.alert('Upload failed', e.message ?? 'Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleManualEntry = async () => {
    if (!deviceId) return;
    setStartingManual(true);

    try {
      const { data, error } = await api.POST('/api/fridge-scans/manual', {
        body: { deviceId },
      });
      if (error) throw new Error((error as any).error ?? 'Failed to start');

      setScanResult(data!.scanId, [], true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.push('/confirm');
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Please try again.');
    } finally {
      setStartingManual(false);
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={colors.bgGradient} style={StyleSheet.absoluteFill} />

      <ScreenHeader title="Add Photos" subtitle={`Up to ${MAX_PHOTOS} photos`} />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Photo grid */}
        <View style={styles.grid}>
          {assets.map((asset, i) => (
            <PhotoTile
              key={i}
              asset={asset}
              colors={colors}
              onRemove={() => removeAsset(i)}
            />
          ))}
          {assets.length < MAX_PHOTOS && (
            <AddTile
              colors={colors}
              onPress={() => pickImage(false)}
              // The grid wraps 2-per-row, so the add-tile lands alone on its own
              // row (and looks broken at 47% width) whenever the photo count is even.
              fullWidth={assets.length % 2 === 0}
              label={assets.length === 0 ? 'Add your first photo' : 'Add photo'}
            />
          )}
        </View>

        {/* Pick buttons */}
        <View style={styles.pickButtons}>
          <TouchableOpacity
            style={styles.pickBtn}
            onPress={() => pickImage(true)}
            disabled={assets.length >= MAX_PHOTOS}
            activeOpacity={0.75}
          >
            <Ionicons name="camera-outline" size={20} color={colors.accent} />
            <Text style={styles.pickBtnLabel}>Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.pickBtn}
            onPress={() => pickImage(false)}
            disabled={assets.length >= MAX_PHOTOS}
            activeOpacity={0.75}
          >
            <Ionicons name="images-outline" size={20} color={colors.accent} />
            <Text style={styles.pickBtnLabel}>Gallery</Text>
          </TouchableOpacity>
        </View>

        <GlassCard style={styles.hint} padding={14}>
          <Text style={styles.hintText}>
            📷  Open your fridge door, step back, and take a clear photo. You can select multiple photos from your gallery at once — of your counter or pantry too — for better results.
          </Text>
        </GlassCard>

        <View style={styles.actions}>
          <PrimaryButton
            label={uploading ? 'Detecting ingredients…' : 'Detect Ingredients'}
            onPress={upload}
            loading={uploading}
            disabled={assets.length === 0 || !deviceId}
          />
          <PrimaryButton
            label="Add Manually Instead"
            variant="ghost"
            onPress={handleManualEntry}
            loading={startingManual}
            disabled={!deviceId}
            style={{ marginTop: spacing.md }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function PhotoTile({
  asset,
  colors,
  onRemove,
}: {
  asset: Asset;
  colors: ThemeColors;
  onRemove: () => void;
}) {
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.tile}>
      <Image source={{ uri: asset.uri }} style={styles.tileImage} contentFit="cover" />
      <TouchableOpacity style={styles.removeOverlay} onPress={onRemove}>
        <Ionicons name="close-circle" size={26} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

function AddTile({
  colors,
  onPress,
  fullWidth,
  label,
}: {
  colors: ThemeColors;
  onPress: () => void;
  fullWidth?: boolean;
  label: string;
}) {
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <TouchableOpacity
      style={fullWidth ? styles.tileEmptyFull : styles.tileEmpty}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Ionicons name="add" size={32} color={colors.textMuted} />
      <Text style={styles.tileLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    root: { flex: 1 },
    scroll: { paddingHorizontal: 24, gap: spacing.xl },

    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
    tile: {
      width: '47%',
      aspectRatio: 1,
      borderRadius: radius.lg,
      overflow: 'hidden',
      backgroundColor: colors.bgSurface,
    },
    tileImage: { width: '100%', height: '100%' },
    removeOverlay: {
      position: 'absolute',
      top: 8,
      right: 8,
    },
    tileEmpty: {
      width: '47%',
      aspectRatio: 1,
      borderRadius: radius.lg,
      borderWidth: 1.5,
      borderColor: colors.glassBorder,
      borderStyle: 'dashed',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      backgroundColor: colors.glass,
    },
    tileEmptyFull: {
      width: '100%',
      height: 160,
      borderRadius: radius.lg,
      borderWidth: 1.5,
      borderColor: colors.glassBorder,
      borderStyle: 'dashed',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      backgroundColor: colors.glass,
    },
    tileLabel: { color: colors.textMuted, fontSize: fontSize.sm },

    pickButtons: { flexDirection: 'row', gap: spacing.md },
    pickBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      height: 48,
      borderRadius: radius.md,
      backgroundColor: colors.accentDim,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    pickBtnLabel: { color: colors.accent, fontSize: fontSize.sm, fontWeight: '600' },

    hint: {},
    hintText: { color: colors.textSub, fontSize: fontSize.sm, lineHeight: 20 },

    actions: { gap: 0 },
  });
