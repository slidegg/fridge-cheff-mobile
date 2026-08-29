import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useDeviceId } from '@/hooks/useDeviceId';
import { useThemeInit } from '@/hooks/useThemeInit';
import { useAppStore } from '@/store';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 5 * 60 * 1000 },
  },
});

function AppInit() {
  useDeviceId();
  useThemeInit();
  const isReady = useAppStore((s) => s.isReady);

  useEffect(() => {
    if (isReady) SplashScreen.hideAsync();
  }, [isReady]);

  return null;
}

function RootStack() {
  const colors = useAppStore((s) => s.colors);
  const colorScheme = useAppStore((s) => s.colorScheme);

  return (
    <>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'ios_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="saved" />
        <Stack.Screen name="scan" />
        <Stack.Screen name="confirm" />
        <Stack.Screen name="goal" />
        <Stack.Screen name="recipes" />
        <Stack.Screen name="recipe/[id]" options={{ animation: 'ios_from_right' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <AppInit />
        <RootStack />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
