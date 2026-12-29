import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TrialBanner } from '../../src/components/TrialBanner';
import { colors, fonts } from '../../src/theme';

function TabBar({ state, descriptors }: any) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {state.routes.map((route: { key: string; name: string }, index: number) => {
        const focused = state.index === index;
        const label = descriptors[route.key].options.title ?? route.name;
        const testID =
          route.name === 'index'
            ? 'tab-learn'
            : route.name === 'cards'
              ? 'tab-cards'
              : route.name === 'books'
                ? 'tab-books'
                : route.name === 'sounds'
                  ? 'tab-sounds'
                  : 'tab-settings';
        return (
          <Pressable
            key={route.key}
            testID={testID}
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => router.push(route.name === 'index' ? '/' : `/${route.name}`)}
            style={styles.item}
          >
            <View style={[styles.pill, focused && styles.pillOn]}>
              <Text style={[styles.label, focused && styles.labelOn]}>{label}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <View style={{ flex: 1 }}>
      <TrialBanner />
      <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
        <Tabs.Screen name="index" options={{ title: 'Learn' }} />
        <Tabs.Screen name="cards" options={{ title: 'Cards' }} />
        <Tabs.Screen name="books" options={{ title: 'Books' }} />
        <Tabs.Screen name="sounds" options={{ title: 'Sounds' }} />
        <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.paper,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  item: {
    flex: 1,
    alignItems: 'center',
  },
  pill: {
    minWidth: 0,
    minHeight: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  pillOn: {
    backgroundColor: colors.accentSoft,
  },
  label: {
    fontFamily: fonts.sansSemi,
    fontSize: 12,
    color: colors.muted,
  },
  labelOn: {
    color: colors.accent,
  },
});
