import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAccess } from '../../src/billing/AccessProvider';
import { Chiclet } from '../../src/components/Chiclet';
import { LANGUAGES, playableLessons, progressKey } from '../../src/data';
import { SCRIPT_LABEL } from '../../src/components/ScriptToggle';
import type { MasteryGate, ScriptMode } from '../../src/data/types';
import { useStore } from '../../src/state/store';
import { colors, radius } from '../../src/theme';

const GATES: MasteryGate[] = [85, 90, 100];

export default function SettingsScreen() {
  const store = useStore();
  const access = useAccess();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const completed = LANGUAGES.reduce((sum, lang) => {
    return (
      sum +
      lang.levels.reduce((levelSum, level) => {
        return levelSum + playableLessons(lang.id, level).filter((lesson) => store.progress[progressKey(lang.id, level, lesson.n)]?.passed).length;
      }, 0)
    );
  }, 0);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]} testID="settings-screen">
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.progressCard} testID="access-card">
          <Text style={styles.toggleTitle}>Access</Text>
          {access.lifetime ? (
            <Text style={styles.lifetime} testID="lifetime-badge">Lifetime Member ✓</Text>
          ) : (
            <>
              <Text style={styles.trialPill} testID="trial-status">{access.statusLabel}</Text>
              <Text style={styles.help}>Every language, lesson, book, and flashcard stays open during your free month.</Text>
              <Chiclet
                testID="settings-unlock"
                label={`Unlock Forever — ${access.priceString}`}
                tone="gold"
                disabled={access.busy}
                onPress={() => router.push('/unlock')}
              />
              <Chiclet
                testID="settings-restore"
                label="Restore Purchase"
                tone="white"
                disabled={access.busy}
                onPress={() => {
                  access.restore().catch(() => undefined);
                }}
              />
              {access.feedback ? <Text style={styles.help} testID="settings-access-feedback">{access.feedback}</Text> : null}
            </>
          )}
        </View>

        <View style={styles.progressCard} testID="progress-card">
          <Text style={styles.toggleTitle}>Your progress</Text>
          <Text style={styles.help} testID="settings-xp">XP {store.xp}</Text>
          <Text style={styles.help} testID="settings-streak">Streak {store.streak}</Text>
          <Text style={styles.help} testID="settings-completed">Lessons passed {completed}</Text>
          <Text style={styles.help} testID="settings-week">
            Weekly goal: {Math.min(store.weekLessons, 1)} / 1 lesson
          </Text>
        </View>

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

        <Text style={styles.section}>Japanese script</Text>
        <View style={styles.segment}>
          {(['romaji', 'both', 'kana'] as ScriptMode[]).map((mode) => {
            const on = store.scriptMode === mode;
            return (
              <Pressable
                key={mode}
                testID={`script-${mode}`}
                accessibilityRole="button"
                accessibilityLabel={SCRIPT_LABEL[mode]}
                onPress={() => store.setScriptMode(mode)}
                style={[styles.segmentItem, on && styles.segmentOn]}
              >
                <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{SCRIPT_LABEL[mode]}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.help}>Romaji stays clearly readable for beginners. Kana + Romaji is the default.</Text>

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
                <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{voice === 'female' ? 'Female' : 'Male'}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.section}>Mastery Gate</Text>
        <View style={styles.segment}>
          {GATES.map((gate) => {
            const on = !store.freeBrowse && store.mastery === gate;
            return (
              <Pressable
                key={gate}
                testID={`gate-${gate}`}
                accessibilityRole="button"
                accessibilityLabel={`${gate}%`}
                onPress={() => {
                  store.setFreeBrowse(false);
                  store.setMastery(gate);
                }}
                style={[styles.segmentItem, on && styles.segmentOn]}
              >
                <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{gate}%</Text>
              </Pressable>
            );
          })}
          <Pressable
            testID="gate-free"
            accessibilityRole="button"
            accessibilityLabel="Free Browse"
            onPress={() => store.setFreeBrowse(true)}
            style={[styles.segmentItem, store.freeBrowse && styles.segmentOn]}
          >
            <Text style={[styles.segmentText, store.freeBrowse && styles.segmentTextOn]}>Free</Text>
          </Pressable>
        </View>
        <Text style={styles.help}>A lesson counts as passed when accuracy reaches this gate. Free Browse opens every lesson.</Text>

        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.toggleTitle}>Free Browse</Text>
            <Text style={styles.help}>Open later lessons without passing the mastery gate.</Text>
          </View>
          <Switch
            testID="free-browse"
            value={store.freeBrowse}
            onValueChange={store.setFreeBrowse}
            trackColor={{ false: colors.gray, true: colors.green }}
            thumbColor={colors.white}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.toggleTitle}>Quiet mode</Text>
            <Text style={styles.help}>Skip Speak & Check in spoken lessons when you cannot use the microphone.</Text>
          </View>
          <Switch
            testID="quiet-mode"
            value={store.quietMode}
            onValueChange={store.setQuietMode}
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
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  headerTitle: { fontFamily: 'Fraunces_600SemiBold', fontSize: 28, letterSpacing: -0.5, color: colors.ink },
  body: { padding: 16, paddingBottom: 32 },
  progressCard: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    marginBottom: 8,
    gap: 4,
  },
  section: {
    fontFamily: 'SourceSans3_700Bold',
    fontSize: 14,
    color: colors.muted,
    marginBottom: 8,
    marginTop: 8,
    textTransform: 'uppercase',
  },
  group: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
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
  rowOn: { backgroundColor: '#F6E7DF' },
  rowText: { fontFamily: 'SourceSans3_700Bold', fontSize: 16, color: colors.ink },
  rowTextOn: { color: colors.greenShadow },
  check: { fontFamily: 'SourceSans3_700Bold', color: colors.greenShadow, fontSize: 18 },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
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
  segmentText: { fontFamily: 'SourceSans3_700Bold', fontSize: 13, color: colors.ink },
  segmentTextOn: { color: colors.white },
  help: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 13, lineHeight: 18, color: colors.muted, marginBottom: 8 },
  toggleRow: {
    marginTop: 8,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  toggleTitle: { fontFamily: 'SourceSans3_700Bold', fontSize: 16, color: colors.ink, marginBottom: 4 },
  trialPill: {
    alignSelf: 'flex-start',
    fontFamily: 'SourceSans3_700Bold',
    fontSize: 14,
    color: colors.greenShadow,
    backgroundColor: '#F6E7DF',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 8,
    overflow: 'hidden',
  },
  lifetime: { fontFamily: 'SourceSans3_700Bold', fontSize: 18, color: colors.greenShadow, marginBottom: 4 },
});
