import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chiclet } from '../../src/components/Chiclet';
import { ScriptToggle } from '../../src/components/ScriptToggle';
import { languageMeta, lessonsFor, playableLessons, previousPlayable, progressKey } from '../../src/data';
import { dueForLanguage } from '../../src/srs/deck';
import type { LessonRecord } from '../../src/data/types';
import { useStore } from '../../src/state/store';
import { colors, radius } from '../../src/theme';

const SHIFTS = [-36, 52, -20, -64, 28, 40, -48, 16];

function kindLabel(lesson: LessonRecord): string {
  if (lesson.kind === 'reading') return 'Reading & Listening';
  if (lesson.kind === 'soon') return 'Coming Soon';
  return 'Full Lesson';
}

export default function LearnScreen() {
  const store = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const meta = languageMeta(store.language);
  const lessons = lessonsFor(store.language, store.level);
  const playable = playableLessons(store.language, store.level);
  const [notice, setNotice] = useState<string | null>(null);

  const passedCount = playable.filter((lesson) => store.progress[progressKey(store.language, store.level, lesson.n)]?.passed).length;
  const nextLesson = playable.find((lesson) => !store.progress[progressKey(store.language, store.level, lesson.n)]?.passed) ?? playable[0];
  const dueCards = dueForLanguage(store.language, store.progress, store.srs).length;

  const unlocked = useMemo(() => {
    const open = new Set<number>();
    for (const lesson of playable) {
      const previous = previousPlayable(store.language, store.level, lesson.n);
      const previousPassed = previous ? store.progress[progressKey(store.language, store.level, previous.n)]?.passed : true;
      if (store.freeBrowse || previousPassed) open.add(lesson.n);
    }
    return open;
  }, [playable, store.freeBrowse, store.language, store.level, store.progress]);

  function openLesson(lesson: LessonRecord) {
    if (lesson.kind === 'soon') {
      setNotice(`Lesson ${lesson.n} is coming soon. No verified transcript is loaded for this lesson yet.`);
      return;
    }
    if (!unlocked.has(lesson.n)) {
      setNotice(`Pass the previous lesson to unlock Lesson ${lesson.n}, or turn on Free Browse in Settings.`);
      return;
    }
    router.push(`/lesson?level=${store.level}&n=${lesson.n}`);
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]} testID="home-learn">
      <View style={styles.header}>
        <Pressable
          testID="language-badge"
          accessibilityRole="button"
          accessibilityLabel={meta.label}
          onPress={() => router.push('/settings')}
          style={styles.badge}
        >
          <Text style={styles.badgeText}>{meta.badge}</Text>
        </Pressable>
        <View style={styles.stat}>
          <Text style={styles.statIcon}>🔥</Text>
          <Text style={styles.statValue} testID="streak-value">{store.streak}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statIcon}>⭐</Text>
          <Text style={styles.statValue} testID="xp-value">{store.xp}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statIcon}>❤️</Text>
          <Text style={styles.statValue} testID="hearts-value">{store.hearts}</Text>
        </View>
      </View>
      {store.language === 'ja-JP' ? (
        <View style={styles.scriptBar}>
          <ScriptToggle />
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.levels} testID="level-selector">
          {meta.levels.map((level) => {
            const on = store.level === level;
            const levelPlayable = playableLessons(store.language, level);
            const levelPassed = levelPlayable.filter((lesson) => store.progress[progressKey(store.language, level, lesson.n)]?.passed).length;
            return (
              <Pressable
                key={level}
                testID={`level-${level}`}
                accessibilityRole="button"
                accessibilityLabel={`Level ${level}`}
                onPress={() => {
                  store.setLevel(level);
                  setNotice(null);
                }}
                style={[styles.levelPill, on && styles.levelPillOn]}
              >
                <Text style={[styles.levelText, on && styles.levelTextOn]}>Level {level}</Text>
                <Text style={[styles.levelMeta, on && styles.levelTextOn]} testID={`level-progress-${level}`}>
                  {levelPassed}/{levelPlayable.length}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.hero}>
          <Image source={require('../../assets/mascot/quokka-happy.png')} style={styles.mascot} />
          <View style={styles.bubble}>
            <Text style={styles.kicker}>{meta.label}</Text>
            <Text style={styles.title}>Level {store.level}</Text>
            <Text style={styles.sub} testID="level-completion">
              {passedCount} of {playable.length} lessons complete
            </Text>
            <Text style={styles.sub} testID="week-goal">
              This week: {Math.min(store.weekLessons, 1)} / 1 lesson
            </Text>
            {nextLesson ? (
              <Text style={styles.sub}>
                Next: Lesson {nextLesson.n}
                {nextLesson.focus ? ` · ${nextLesson.focus}` : ''}
              </Text>
            ) : null}
          </View>
        </View>

        <Pressable
          testID="home-flashcards"
          accessibilityRole="button"
          accessibilityLabel="Open flashcards"
          onPress={() => router.push('/cards')}
          style={styles.flashCard}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.flashKicker}>Flashcards</Text>
            <Text style={styles.flashTitle}>Review {meta.short} phrases</Text>
            <Text style={styles.flashSub} testID="home-due-count">
              {dueCards ? `${dueCards} due now` : 'Lesson 1 deck is ready'}
            </Text>
          </View>
          <Text style={styles.flashGo}>Open</Text>
        </Pressable>

        <View style={styles.path}>
          {lessons.map((lesson, index) => {
            const passed = Boolean(store.progress[progressKey(store.language, store.level, lesson.n)]?.passed);
            const soon = lesson.kind === 'soon';
            const locked = !soon && !unlocked.has(lesson.n);
            const active = !soon && !locked && !passed && lesson.n === nextLesson?.n;
            return (
              <View key={lesson.n} style={[styles.nodeRow, { transform: [{ translateX: SHIFTS[index % SHIFTS.length] }] }]}>
                <Pressable
                  testID={`lesson-${lesson.n}`}
                  accessibilityRole="button"
                  accessibilityLabel={`Lesson ${lesson.n} ${kindLabel(lesson)}`}
                  onPress={() => openLesson(lesson)}
                  style={[
                    styles.node,
                    active && styles.nodeActive,
                    passed && styles.nodePassed,
                    lesson.kind === 'reading' && styles.nodeReading,
                    (soon || locked) && styles.nodeLocked,
                  ]}
                >
                  <Text style={[styles.nodeNum, (active || passed) && styles.nodeNumOn, (soon || locked) && styles.nodeNumLocked]}>
                    {soon ? '…' : locked ? '🔒' : passed ? '✓' : lesson.n}
                  </Text>
                </Pressable>
                <Text style={styles.nodeLabel}>Lesson {lesson.n}</Text>
                <Text
                  style={[styles.kind, lesson.kind === 'reading' && styles.kindReading, soon && styles.kindSoon]}
                  testID={`lesson-kind-${lesson.n}`}
                >
                  {kindLabel(lesson)}
                </Text>
              </View>
            );
          })}
        </View>

        {notice ? (
          <View style={styles.notice} testID="lesson-notice">
            <Text style={styles.noticeText}>{notice}</Text>
            <Chiclet label="OK" tone="green" compact onPress={() => setNotice(null)} />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    height: 64,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderBottomWidth: 2,
    borderBottomColor: colors.line,
  },
  badge: {
    minWidth: 48,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.blue,
    borderBottomWidth: 4,
    borderBottomColor: colors.blueShadow,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  badgeText: { fontFamily: 'Nunito_800ExtraBold', color: colors.white, fontSize: 16 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statIcon: { fontSize: 16 },
  statValue: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, color: colors.ink },
  scriptBar: { paddingHorizontal: 16, paddingTop: 8, alignItems: 'flex-end', backgroundColor: colors.white },
  body: { padding: 16, paddingBottom: 32 },
  levels: { gap: 8, paddingBottom: 16 },
  levelPill: {
    minWidth: 92,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.line,
    borderBottomWidth: 4,
    borderBottomColor: '#D0D5DD',
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  levelPillOn: {
    backgroundColor: colors.green,
    borderColor: colors.green,
    borderBottomColor: colors.greenShadow,
  },
  levelText: { fontFamily: 'Nunito_800ExtraBold', color: colors.ink, fontSize: 14 },
  levelMeta: { fontFamily: 'Nunito_700Bold', color: colors.muted, fontSize: 12, marginTop: 2 },
  levelTextOn: { color: colors.white },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  mascot: { width: 88, height: 88 },
  bubble: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    padding: 12,
  },
  kicker: { fontFamily: 'Nunito_800ExtraBold', color: colors.greenShadow, fontSize: 13 },
  title: { fontFamily: 'Nunito_800ExtraBold', color: colors.ink, fontSize: 20, marginTop: 2 },
  sub: { fontFamily: 'Nunito_700Bold', color: colors.muted, fontSize: 13, marginTop: 4 },
  flashCard: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.gold,
    borderBottomWidth: 4,
    borderBottomColor: colors.goldShadow,
    padding: 14,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flashKicker: { fontFamily: 'Nunito_800ExtraBold', color: colors.goldShadow, fontSize: 12 },
  flashTitle: { fontFamily: 'Nunito_800ExtraBold', color: colors.ink, fontSize: 16, marginTop: 2 },
  flashSub: { fontFamily: 'Nunito_700Bold', color: colors.muted, fontSize: 13, marginTop: 2 },
  flashGo: { fontFamily: 'Nunito_800ExtraBold', color: colors.greenShadow, fontSize: 15 },
  path: { alignItems: 'center', gap: 16, paddingVertical: 8 },
  nodeRow: { alignItems: 'center', gap: 6 },
  node: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.line,
    borderBottomWidth: 4,
    borderBottomColor: '#D0D5DD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeActive: {
    backgroundColor: colors.green,
    borderColor: colors.green,
    borderBottomColor: colors.greenShadow,
  },
  nodePassed: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
    borderBottomColor: colors.goldShadow,
  },
  nodeReading: {
    borderColor: colors.blue,
  },
  nodeLocked: {
    backgroundColor: colors.locked,
    borderBottomColor: colors.grayShadow,
  },
  nodeNum: { fontFamily: 'Nunito_800ExtraBold', fontSize: 22, color: colors.muted },
  nodeNumOn: { color: colors.white },
  nodeNumLocked: { color: colors.muted },
  nodeLabel: { fontFamily: 'Nunito_800ExtraBold', color: colors.ink, fontSize: 14 },
  kind: { fontFamily: 'Nunito_700Bold', color: colors.muted, fontSize: 12 },
  kindReading: { color: '#0B6E99' },
  kindSoon: { color: colors.grayText },
  notice: {
    marginTop: 16,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    padding: 16,
    gap: 12,
  },
  noticeText: { fontFamily: 'Nunito_700Bold', color: colors.ink, fontSize: 15, lineHeight: 22 },
});
