import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chiclet } from '../../src/components/Chiclet';
import { ScriptToggle } from '../../src/components/ScriptToggle';
import { languageMeta, lessonsFor, playableLessons, previousPlayable, progressKey, visibleLevels } from '../../src/data';
import { dueForLanguage } from '../../src/srs/deck';
import type { LessonRecord } from '../../src/data/types';
import { useStore } from '../../src/state/store';
import { colors, fonts, radius } from '../../src/theme';

function kindLabel(lesson: LessonRecord): string {
  if (lesson.kind === 'reading') return 'Reading and listening';
  return 'Full Lesson';
}

export default function LearnScreen() {
  const store = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const meta = languageMeta(store.language);
  const lessons = lessonsFor(store.language, store.level);
  const playable = useMemo(() => playableLessons(store.language, store.level), [store.language, store.level]);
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
    if (!unlocked.has(lesson.n)) {
      setNotice(`Pass the previous lesson to unlock Lesson ${lesson.n}, or turn on Free Browse in Settings.`);
      return;
    }
    router.push(`/lesson?level=${store.level}&n=${lesson.n}`);
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]} testID="home-learn">
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>1% Better</Text>
          <Pressable
            testID="language-badge"
            accessibilityRole="button"
            accessibilityLabel={meta.label}
            onPress={() => router.push('/settings')}
          >
            <Text style={styles.badgeText}>{meta.label}</Text>
          </Pressable>
        </View>
        <View style={styles.stats}>
          <Text style={styles.statValue}><Text testID="streak-value">{store.streak}</Text> days</Text>
          <Text style={styles.statValue}><Text testID="xp-value">{store.xp}</Text> xp</Text>
          <Text style={styles.hiddenStat} testID="hearts-value">{store.hearts}</Text>
        </View>
      </View>
      {store.language === 'ja-JP' ? (
        <View style={styles.scriptBar}>
          <ScriptToggle />
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.levels} testID="level-selector">
          {visibleLevels(store.language).map((level) => {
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
          <Text style={styles.kicker}>{meta.label}</Text>
          <Text style={styles.title}>
            Level {store.level}
          </Text>
          <Text style={styles.sub} testID="level-completion">
            {passedCount} of {playable.length} lessons complete
          </Text>
          <Text style={styles.sub} testID="week-goal">
            This week: {Math.min(store.weekLessons, 1)} / 1 lesson
          </Text>
          {nextLesson ? (
            <Text style={styles.next}>
              Next lesson {nextLesson.n}
              {nextLesson.focus ? ` · ${nextLesson.focus.split('.')[0]}` : ''}
            </Text>
          ) : null}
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
            <Text style={styles.flashTitle}>Review phrases</Text>
            <Text style={styles.flashSub} testID="home-due-count">
              {dueCards ? `${dueCards} due now` : 'Lesson 1 deck is ready'}
            </Text>
          </View>
          <Text style={styles.flashGo}>Open</Text>
        </Pressable>

        <View style={styles.path}>
          {lessons.filter((lesson) => lesson.kind !== 'soon').map((lesson) => {
            const passed = Boolean(store.progress[progressKey(store.language, store.level, lesson.n)]?.passed);
            const locked = !unlocked.has(lesson.n);
            const active = !locked && !passed && lesson.n === nextLesson?.n;
            return (
              <Pressable
                key={lesson.n}
                testID={`lesson-${lesson.n}`}
                accessibilityRole="button"
                accessibilityLabel={`Lesson ${lesson.n} ${kindLabel(lesson)}`}
                onPress={() => openLesson(lesson)}
                style={[styles.lessonRow, active && styles.lessonRowActive]}
              >
                <Text style={[styles.lessonIndex, active && styles.lessonIndexActive]}>{passed ? 'Done' : locked ? 'Later' : lesson.n}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.nodeLabel}>Lesson {lesson.n}</Text>
                  <Text style={styles.kind} testID={`lesson-kind-${lesson.n}`}>
                    {lesson.focus ? `${lesson.focus.split('.')[0]} · ` : ''}
                    {kindLabel(lesson)}
                  </Text>
                </View>
              </Pressable>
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
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    backgroundColor: colors.bg,
  },
  brand: { fontFamily: fonts.display, fontSize: 28, color: colors.ink, letterSpacing: -0.6 },
  badgeText: { fontFamily: fonts.sans, color: colors.muted, fontSize: 14, marginTop: 2 },
  stats: { alignItems: 'flex-end', gap: 2 },
  statValue: { fontFamily: fonts.sansSemi, fontSize: 13, color: colors.muted },
  hiddenStat: { position: 'absolute', opacity: 0, width: 1, height: 1 },
  scriptBar: { paddingHorizontal: 24, paddingBottom: 8, alignItems: 'flex-end' },
  body: { paddingHorizontal: 24, paddingBottom: 40 },
  levels: { gap: 8, paddingBottom: 20 },
  levelPill: {
    minWidth: 88,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
  },
  levelPillOn: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  levelText: { fontFamily: fonts.sansSemi, color: colors.ink, fontSize: 14 },
  levelMeta: { fontFamily: fonts.sans, color: colors.muted, fontSize: 12, marginTop: 2 },
  levelTextOn: { color: colors.paper },
  hero: { marginBottom: 28, gap: 6 },
  kicker: { fontFamily: fonts.sansSemi, color: colors.accent, fontSize: 13, letterSpacing: 0.4 },
  title: { fontFamily: fonts.display, color: colors.ink, fontSize: 36, letterSpacing: -0.8 },
  sub: { fontFamily: fonts.sans, color: colors.muted, fontSize: 15, lineHeight: 22 },
  next: { fontFamily: fonts.displayItalic, color: colors.ink, fontSize: 18, marginTop: 8 },
  flashCard: {
    backgroundColor: colors.paper,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 18,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flashKicker: { fontFamily: fonts.sansSemi, color: colors.accent, fontSize: 12 },
  flashTitle: { fontFamily: fonts.display, color: colors.ink, fontSize: 20, marginTop: 2 },
  flashSub: { fontFamily: fonts.sans, color: colors.muted, fontSize: 14, marginTop: 2 },
  flashGo: { fontFamily: fonts.sansSemi, color: colors.accent, fontSize: 15 },
  path: { gap: 8 },
  lessonRow: {
    backgroundColor: colors.paper,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  lessonRowActive: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  lessonIndex: { fontFamily: fonts.sansSemi, color: colors.muted, width: 42, fontSize: 13 },
  lessonIndexActive: { color: colors.accent },
  nodeLabel: { fontFamily: fonts.sansSemi, color: colors.ink, fontSize: 16 },
  kind: { fontFamily: fonts.sans, color: colors.muted, fontSize: 13, marginTop: 2, lineHeight: 18 },
  notice: {
    marginTop: 16,
    backgroundColor: colors.paper,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 12,
  },
  noticeText: { fontFamily: fonts.sans, color: colors.ink, fontSize: 15, lineHeight: 22 },
});
