import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { playClip } from '../../src/audio/player';
import { Chiclet } from '../../src/components/Chiclet';
import { KanaFlashcardDeck } from '../../src/components/KanaCourse';
import { ScriptToggle } from '../../src/components/ScriptToggle';
import { languageMeta, visibleLevels } from '../../src/data';
import { scriptLabel } from '../../src/data/script';
import type { LanguageId } from '../../src/data/types';
import { cardsForLanguage, cardsForLesson, deckLessons, dueForLanguage, DUE_CAP, studiedCount } from '../../src/srs/deck';
import type { FlashCard } from '../../src/srs/cards';
import { isDue, reviewedOn, type Grade } from '../../src/srs/sm2';
import { useStore } from '../../src/state/store';
import { colors, radius } from '../../src/theme';

type Mode = 'due' | 'lesson';
type JaDeck = 'phrases' | 'kana';

const GRADES: { id: Grade; label: string; tone: 'red' | 'gold' | 'green' | 'blue' }[] = [
  { id: 'again', label: 'Again', tone: 'red' },
  { id: 'hard', label: 'Hard', tone: 'gold' },
  { id: 'good', label: 'Good', tone: 'green' },
  { id: 'easy', label: 'Easy', tone: 'blue' },
];

function targetFace(card: FlashCard, lang: LanguageId, scriptMode: 'romaji' | 'both' | 'kana') {
  if (lang !== 'ja-JP') return { main: card.target, sub: '' };
  const label = scriptLabel(card.target, card.romaji, scriptMode);
  const [main, sub] = label.split('\n');
  return { main, sub: sub ?? '' };
}

export default function CardsScreen() {
  const store = useStore();
  const insets = useSafeAreaInsets();
  const meta = languageMeta(store.language);
  const [mode, setMode] = useState<Mode>('lesson');
  const [jaDeck, setJaDeck] = useState<JaDeck>('phrases');
  const [level, setLevel] = useState(store.level);
  const [session, setSession] = useState<{ title: string; cards: FlashCard[]; due: boolean } | null>(null);
  const [seenLanguage, setSeenLanguage] = useState(store.language);
  const [seenStoreLevel, setSeenStoreLevel] = useState(store.level);

  if (seenLanguage !== store.language || seenStoreLevel !== store.level) {
    setSeenLanguage(store.language);
    setSeenStoreLevel(store.level);
    setLevel(store.level);
    setSession(null);
    setJaDeck('phrases');
    setMode('lesson');
  }

  const bookCards = store.bookCards.filter((card) => card.lang === store.language);
  const dueCards = useMemo(() => {
    const lessonDue = dueForLanguage(store.language, store.progress, store.srs);
    const bookDue = bookCards.filter((card) => isDue(store.srs[card.id]));
    return [...bookDue, ...lessonDue].slice(0, DUE_CAP);
  }, [bookCards, store.language, store.progress, store.srs]);
  const lessons = deckLessons(store.language, level);
  const reviewedToday = cardsForLanguage(store.language).filter((card) =>
    reviewedOn(store.srs[card.id], new Date().toISOString().slice(0, 10)),
  ).length;
  const studied = studiedCount(store.language, store.progress, store.srs);

  function startLesson(n: number) {
    const cards = cardsForLesson(store.language, level, n);
    if (!cards.length) return;
    setSession({ title: `Level ${level} · Lesson ${n}`, cards, due: false });
  }

  function startDue() {
    if (!dueCards.length) return;
    setSession({ title: 'Due for Review', cards: dueCards, due: true });
  }

  if (session) {
    return (
      <StudySession
        title={session.title}
        cards={session.cards}
        dueSession={session.due}
        onClose={() => setSession(null)}
      />
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]} testID="cards-screen">
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Flashcards</Text>
          <Text style={styles.headerSub}>{meta.label}</Text>
        </View>
        <ScriptToggle />
      </View>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {store.language === 'ja-JP' ? (
          <View style={styles.segment} testID="ja-deck-toggle">
            <Pressable
              testID="deck-phrases"
              onPress={() => setJaDeck('phrases')}
              style={[styles.segmentItem, jaDeck === 'phrases' && styles.segmentOn]}
            >
              <Text style={[styles.segmentText, jaDeck === 'phrases' && styles.segmentTextOn]}>Phrases</Text>
            </Pressable>
            <Pressable
              testID="deck-kana"
              onPress={() => setJaDeck('kana')}
              style={[styles.segmentItem, jaDeck === 'kana' && styles.segmentOn]}
            >
              <Text style={[styles.segmentText, jaDeck === 'kana' && styles.segmentTextOn]}>Kana</Text>
            </Pressable>
          </View>
        ) : null}

        {store.language === 'ja-JP' && jaDeck === 'kana' ? (
          <KanaFlashcardDeck />
        ) : (
          <>
            <View style={styles.stats}>
              <View style={styles.statCard}>
                <Text style={styles.statValue} testID="due-count">{dueCards.length}</Text>
                <Text style={styles.statLabel}>Due now</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue} testID="reviewed-today">{reviewedToday}</Text>
                <Text style={styles.statLabel}>Reviewed today</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue} testID="studied-lessons">{studied}</Text>
                <Text style={styles.statLabel}>Lessons studied</Text>
              </View>
            </View>

            {bookCards.length ? (
              <View style={styles.panel} testID="book-flashcards">
                <Text style={styles.title}>From your books</Text>
                <Text style={styles.intro}>{bookCards.length} {bookCards.length === 1 ? 'word' : 'words'} saved from reading.</Text>
                {bookCards.map((card) => (
                  <View key={card.id} style={styles.lessonRow} testID={`book-flashcard-${card.lemma || card.target}`}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.lessonTitle}>{card.target}</Text>
                      <Text style={styles.lessonMeta}>{card.en}</Text>
                    </View>
                  </View>
                ))}
                <Chiclet
                  testID="study-book-cards"
                  label="STUDY BOOK WORDS"
                  tone="gold"
                  onPress={() => setSession({ title: 'From your books', cards: bookCards, due: false })}
                />
              </View>
            ) : null}

            <View style={styles.segment}>
              <Pressable
                testID="mode-due"
                onPress={() => setMode('due')}
                style={[styles.segmentItem, mode === 'due' && styles.segmentOn]}
              >
                <Text style={[styles.segmentText, mode === 'due' && styles.segmentTextOn]}>Due for Review</Text>
              </Pressable>
              <Pressable
                testID="mode-lesson"
                onPress={() => setMode('lesson')}
                style={[styles.segmentItem, mode === 'lesson' && styles.segmentOn]}
              >
                <Text style={[styles.segmentText, mode === 'lesson' && styles.segmentTextOn]}>By Level & Lesson</Text>
              </Pressable>
            </View>

            {mode === 'due' ? (
              <View style={styles.panel} testID="due-panel">
                <Text style={styles.title}>Due for Review</Text>
                <Text style={styles.intro}>
                  Spaced repetition pulls cards from lessons you have studied. Each review is capped at {DUE_CAP} cards.
                </Text>
                {dueCards.length ? (
                  <Chiclet testID="start-due" label={`REVIEW ${dueCards.length} DUE`} tone="green" onPress={startDue} />
                ) : (
                  <View testID="due-empty">
                    <Text style={styles.intro}>
                      Nothing is due yet. Finish a lesson, or open Lesson 1 and grade a few cards to start the queue.
                    </Text>
                    <Chiclet
                      testID="due-open-lesson-1"
                      label="STUDY LESSON 1"
                      tone="blue"
                      onPress={() => {
                        setLevel(1);
                        setMode('lesson');
                        const cards = cardsForLesson(store.language, 1, 1);
                        if (cards.length) setSession({ title: 'Level 1 · Lesson 1', cards, due: false });
                      }}
                    />
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.panel} testID="lesson-panel">
                <Text style={styles.title}>By Level & Lesson</Text>
                <Text style={styles.intro}>Pick a lesson deck. Lesson 1 is ready immediately.</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.levels}>
                  {visibleLevels(store.language).map((value) => {
                    const on = level === value;
                    return (
                      <Pressable
                        key={value}
                        testID={`cards-level-${value}`}
                        onPress={() => setLevel(value)}
                        style={[styles.levelPill, on && styles.levelPillOn]}
                      >
                        <Text style={[styles.levelText, on && styles.levelTextOn]}>Level {value}</Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
                <Chiclet
                  testID="start-lesson-1"
                  label="STUDY LESSON 1"
                  tone="green"
                  onPress={() => {
                    setLevel(1);
                    const cards = cardsForLesson(store.language, 1, 1);
                    if (cards.length) setSession({ title: 'Level 1 · Lesson 1', cards, due: false });
                  }}
                />
                {lessons.map((lesson) => (
                  <Pressable
                    key={lesson.n}
                    testID={`deck-lesson-${lesson.n}`}
                    onPress={() => startLesson(lesson.n)}
                    style={styles.lessonRow}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.lessonTitle}>Lesson {lesson.n}</Text>
                      <Text style={styles.lessonMeta}>
                        {lesson.kind === 'reading' ? 'Reading & Listening' : 'Full Lesson'}
                        {lesson.focus ? ` · ${lesson.focus}` : ''}
                      </Text>
                    </View>
                    <Text style={styles.count} testID={`deck-count-${lesson.n}`}>{lesson.count}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function StudySession({
  title,
  cards,
  dueSession,
  onClose,
}: {
  title: string;
  cards: FlashCard[];
  dueSession: boolean;
  onClose: () => void;
}) {
  const store = useStore();
  const insets = useSafeAreaInsets();
  const [queue, setQueue] = useState(cards);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(0);
  const card = queue[0];
  const direction = store.flashDirection;
  const showTarget = card ? (direction === 'target-en' ? !flipped : flipped) : false;
  const face = card ? targetFace(card, store.language, store.scriptMode) : { main: '', sub: '' };

  function hear() {
    if (!card) return;
    playClip(store.language, store.voice, card.id, 1, card.target).catch(() => undefined);
  }

  function grade(value: Grade) {
    if (!card) return;
    store.gradeCard(card.id, value);
    setFlipped(false);
    setDone((n) => n + 1);
    setQueue((prev) => {
      const rest = prev.slice(1);
      return value === 'again' ? [...rest, card] : rest;
    });
  }

  if (!card) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]} testID="flash-complete">
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Deck complete</Text>
        </View>
        <View style={styles.body}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.intro} testID="flash-complete-count">
            Graded {done} {done === 1 ? 'card' : 'cards'}. Progress is saved on this device.
          </Text>
          <Chiclet testID="flash-back" label="BACK TO DECKS" tone="green" onPress={onClose} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]} testID="flash-study">
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{title}</Text>
          <Text style={styles.headerSub} testID="flash-progress">
            {queue.length} left · {done} graded
            {dueSession ? ' · due review' : ''}
          </Text>
        </View>
        <ScriptToggle compact />
      </View>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.segment}>
          <Pressable
            testID="direction-target"
            onPress={() => {
              store.setFlashDirection('target-en');
              setFlipped(false);
            }}
            style={[styles.segmentItem, direction === 'target-en' && styles.segmentOn]}
          >
            <Text style={[styles.segmentText, direction === 'target-en' && styles.segmentTextOn]}>Target → English</Text>
          </Pressable>
          <Pressable
            testID="direction-english"
            onPress={() => {
              store.setFlashDirection('en-target');
              setFlipped(false);
            }}
            style={[styles.segmentItem, direction === 'en-target' && styles.segmentOn]}
          >
            <Text style={[styles.segmentText, direction === 'en-target' && styles.segmentTextOn]}>English → Target</Text>
          </Pressable>
        </View>

        <Pressable testID="flash-card" onPress={() => setFlipped((value) => !value)} style={styles.card}>
          <Text style={styles.kicker}>{showTarget ? languageMeta(store.language).label : 'English'}</Text>
          {showTarget ? (
            <>
              <Text style={styles.cardMain} testID="flash-target">{face.main}</Text>
              {face.sub ? <Text style={styles.cardSub} testID="flash-romaji">{face.sub}</Text> : null}
            </>
          ) : (
            <Text style={styles.cardMain} testID="flash-english">{card.en}</Text>
          )}
          <Text style={styles.tip}>{flipped ? 'Tap to see the front' : 'Tap to flip'}</Text>
        </Pressable>

        {showTarget ? (
          <Chiclet testID="flashcard-audio" label="TAP TO HEAR" tone="blue" onPress={hear} />
        ) : (
          <Text style={styles.tip}>Flip the card to hear the target language.</Text>
        )}

        {flipped ? (
          <View style={styles.grades} testID="grade-row">
            {GRADES.map((item) => (
              <View key={item.id} style={styles.grade}>
                <Chiclet testID={`grade-${item.id}`} label={item.label} tone={item.tone} compact onPress={() => grade(item.id)} />
              </View>
            ))}
          </View>
        ) : (
          <Chiclet testID="flash-flip" label="FLIP CARD" tone="white" onPress={() => setFlipped(true)} />
        )}

        <Chiclet testID="flash-close" label="BACK TO DECKS" tone="white" onPress={onClose} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    minHeight: 64,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: { fontFamily: 'Fraunces_600SemiBold', fontSize: 28, letterSpacing: -0.5, color: colors.ink },
  headerSub: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 13, color: colors.muted, marginTop: 2 },
  body: { padding: 16, paddingBottom: 32, gap: 12 },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 4,
    gap: 4,
  },
  segmentItem: { flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  segmentOn: { backgroundColor: colors.green },
  segmentText: { fontFamily: 'SourceSans3_700Bold', fontSize: 13, color: colors.ink, textAlign: 'center' },
  segmentTextOn: { color: colors.white },
  stats: { flexDirection: 'row', gap: 8 },
  statCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 10,
    alignItems: 'center',
  },
  statValue: { fontFamily: 'SourceSans3_700Bold', fontSize: 20, color: colors.ink },
  statLabel: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 11, color: colors.muted, marginTop: 2, textAlign: 'center' },
  panel: { gap: 12 },
  title: { fontFamily: 'SourceSans3_700Bold', fontSize: 20, color: colors.ink },
  intro: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 15, lineHeight: 22, color: colors.muted },
  levels: { gap: 8 },
  levelPill: {
    minWidth: 92,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    borderBottomWidth: 1,
    borderBottomColor: '#D0D5DD',
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  levelPillOn: { backgroundColor: colors.green, borderColor: colors.green, borderBottomColor: colors.greenShadow },
  levelText: { fontFamily: 'SourceSans3_700Bold', color: colors.ink, fontSize: 14 },
  levelTextOn: { color: colors.white },
  lessonRow: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderBottomWidth: 1,
    borderBottomColor: '#D0D5DD',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lessonTitle: { fontFamily: 'SourceSans3_700Bold', fontSize: 16, color: colors.ink },
  lessonMeta: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 13, color: colors.muted, marginTop: 2 },
  count: { fontFamily: 'SourceSans3_700Bold', fontSize: 16, color: colors.greenShadow },
  card: {
    minHeight: 240,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gold,
    borderBottomWidth: 6,
    borderBottomColor: colors.goldShadow,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 8,
  },
  kicker: { fontFamily: 'SourceSans3_700Bold', fontSize: 13, color: colors.greenShadow },
  cardMain: { fontFamily: 'SourceSans3_700Bold', fontSize: 28, lineHeight: 36, color: colors.ink, textAlign: 'center' },
  cardSub: { fontFamily: 'SourceSans3_700Bold', fontSize: 18, color: colors.greenShadow, textAlign: 'center' },
  tip: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 13, color: colors.muted, textAlign: 'center' },
  grades: { flexDirection: 'row', gap: 8 },
  grade: { flex: 1 },
});
