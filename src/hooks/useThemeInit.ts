import { useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { useAppStore } from '@/store';
import type { ColorScheme } from '@/theme/colors';

const COLOR_SCHEME_KEY = 'fridge_cheff_color_scheme';

export function useThemeInit() {
  const setColorScheme = useAppStore((s) => s.setColorScheme);

  useEffect(() => {
    (async () => {
      try {
        const saved = await SecureStore.getItemAsync(COLOR_SCHEME_KEY);
        if (saved === 'light' || saved === 'dark') {
          setColorScheme(saved as ColorScheme);
        }
      } catch {
        // default theme already applied
      }
    })();
  }, []);
}
