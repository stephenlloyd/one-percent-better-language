import { Nunito_700Bold, Nunito_800ExtraBold, useFonts } from '@expo-google-fonts/nunito';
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
    Nunito_700Bold,
    Nunito_800ExtraBold,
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
