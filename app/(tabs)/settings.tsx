import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LANGUAGES } from '../../src/data';
import type { MasteryGate } from '../../src/data/types';
import { useStore } from '../../src/state/store';
import { colors, radius } from '../../src/theme';

const GATES: MasteryGate[] = [85, 90, 100];

export default function SettingsScreen() {
  const store = useStore();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]} testID="settings-screen">
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.section}>Language</Text>
        <View style={styles.group}>
          {LANGUAGES.map((lang) => {
            const on = store.language === lang.id;
            return (
              <Pressable
                key={lang.id}
                testID={`lang-${lang.id}`}
                accessibilityRole="button"
                accessibilityLabel={lang.label}
                onPress={() => store.setLanguage(lang.id)}
                style={[styles.row, on && styles.rowOn]}
              >
                <Text style={[styles.rowText, on && styles.rowTextOn]}>{lang.label}</Text>
                {on ? <Text style={styles.check}>✓</Text> : null}
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.section}>Voice</Text>
        <View style={styles.segment}>
          {(['female', 'male'] as const).map((voice) => {
            const on = store.voice === voice;
            return (
              <Pressable
                key={voice}
                testID={`voice-${voice}`}
                accessibilityRole="button"
                accessibilityLabel={voice === 'female' ? 'Female' : 'Male'}
                onPress={() => store.setVoice(voice)}
                style={[styles.segmentItem, on && styles.segmentOn]}
              >
                <Text style={[styles.segmentText, on && styles.segmentTextOn]}>
                  {voice === 'female' ? 'Female' : 'Male'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.section}>Mastery Gate</Text>
        <View style={styles.segment}>
          {GATES.map((gate) => {
            const on = store.mastery === gate;
            return (
              <Pressable
                key={gate}
                testID={`gate-${gate}`}
                accessibilityRole="button"
                accessibilityLabel={`${gate}%`}
                onPress={() => store.setMastery(gate)}
                style={[styles.segmentItem, on && styles.segmentOn]}
              >
                <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{gate}%</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.help}>Lesson 1 must reach this accuracy before later lessons unlock.</Text>

        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.toggleTitle}>Free Browse</Text>
            <Text style={styles.help}>Open Lessons 2–5 without passing the mastery gate.</Text>
          </View>
          <Switch
            testID="free-browse"
            value={store.freeBrowse}
            onValueChange={store.setFreeBrowse}
            trackColor={{ false: colors.gray, true: colors.green }}
            thumbColor={colors.white}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    height: 64,
    paddingHorizontal: 16,
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderBottomWidth: 2,
    borderBottomColor: colors.line,
  },
  headerTitle: { fontFamily: 'Nunito_800ExtraBold', fontSize: 22, color: colors.ink },
  body: { padding: 16, paddingBottom: 32 },
  section: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 14,
    color: colors.muted,
    marginBottom: 8,
    marginTop: 8,
    textTransform: 'uppercase',
  },
  group: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    overflow: 'hidden',
    marginBottom: 8,
  },
  row: {
    minHeight: 52,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowOn: { backgroundColor: '#EAF9D8' },
  rowText: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, color: colors.ink },
  rowTextOn: { color: colors.greenShadow },
  check: { fontFamily: 'Nunito_800ExtraBold', color: colors.greenShadow, fontSize: 18 },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    padding: 4,
    gap: 4,
    marginBottom: 8,
  },
  segmentItem: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentOn: { backgroundColor: colors.green },
  segmentText: { fontFamily: 'Nunito_800ExtraBold', fontSize: 15, color: colors.ink },
  segmentTextOn: { color: colors.white },
  help: { fontFamily: 'Nunito_700Bold', fontSize: 13, lineHeight: 18, color: colors.muted, marginBottom: 8 },
  toggleRow: {
    marginTop: 8,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  toggleTitle: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, color: colors.ink, marginBottom: 4 },
});
