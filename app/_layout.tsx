import { Fraunces_600SemiBold, Fraunces_600SemiBold_Italic } from '@expo-google-fonts/fraunces';
import { SourceSans3_400Regular, SourceSans3_600SemiBold, SourceSans3_700Bold } from '@expo-google-fonts/source-sans-3';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { AccessProvider, useAccess } from '../src/billing/AccessProvider';
import { StoreProvider, useStore } from '../src/state/store';
import { colors } from '../src/theme';
import UnlockScreen from './unlock';

function ReadyGate({ children }: { children: React.ReactNode }) {
  const store = useStore();
  if (!store.ready) return <View style={{ flex: 1, backgroundColor: colors.white }} />;
  return <>{children}</>;
}

function AccessGate({ children }: { children: React.ReactNode }) {
  const access = useAccess();
  if (!access.ready) return <View style={{ flex: 1, backgroundColor: colors.white }} />;
  if (access.locked) return <UnlockScreen />;
  return <>{children}</>;
}

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [loaded] = useFonts({
    Fraunces_600SemiBold,
    Fraunces_600SemiBold_Italic,
    SourceSans3_400Regular,
    SourceSans3_600SemiBold,
    SourceSans3_700Bold,
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => undefined);
  }, [loaded]);

  if (!loaded) {
    return <View style={{ flex: 1, backgroundColor: colors.white }} />;
  }

  return (
    <StoreProvider>
      <ReadyGate>
        <AccessProvider>
          <AccessGate>
            <StatusBar style="dark" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="lesson" options={{ animation: 'slide_from_bottom' }} />
              <Stack.Screen name="book" options={{ animation: 'slide_from_right' }} />
              <Stack.Screen name="unlock" options={{ animation: 'slide_from_bottom' }} />
            </Stack>
          </AccessGate>
        </AccessProvider>
      </ReadyGate>
    </StoreProvider>
  );
}
