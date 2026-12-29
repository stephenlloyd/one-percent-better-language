import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { playClip } from '../audio/player';
import { KANA_DECK, KANA_SETS, type KanaCard, type KanaSet } from '../data/kana';
import { shuffle } from '../data';
import { chipLabel } from '../data/script';
import { useStore } from '../state/store';
import { colors, radius } from '../theme';
import { Chiclet } from './Chiclet';

type Filter = 'all' | 'hiragana' | 'katakana' | 'practice';

function hear(card: KanaCard, voice: 'female' | 'male', slow = false) {
  playClip('ja-JP', voice, card.id, slow ? 0.72 : 1, card.kana).catch(() => undefined);
}

function scriptFace(card: KanaCard, mode: 'romaji' | 'both' | 'kana') {
  if (mode === 'romaji') return { main: card.romaji, sub: '' };
  if (mode === 'kana') return { main: card.kana, sub: '' };
  return { main: card.kana, sub: card.romaji };
}

function HearRow({ card }: { card: KanaCard }) {
  return (
    <View style={styles.row}>
      <View style={styles.third}>
        <Chiclet testID="kana-hear-female" label="Female" tone="blue" compact onPress={() => hear(card, 'female')} />
      </View>
      <View style={styles.third}>
        <Chiclet testID="kana-hear-male" label="Male" tone="blue" compact onPress={() => hear(card, 'male')} />
      </View>
      <View style={styles.third}>
        <Chiclet testID="kana-hear-slow" label="Slow" tone="white" compact onPress={() => hear(card, 'female', true)} />
      </View>
    </View>
  );
}

function ShapeCue({ card }: { card: KanaCard }) {
  return (
    <View style={styles.cue} testID={`kana-shape-${card.romaji}-${card.script}`}>
      <Text style={styles.cueKicker}>Shape cue</Text>
      <Text style={styles.shape}>{card.shape}</Text>
    </View>
  );
}

function SetQuiz({ set, onDone }: { set: KanaSet; onDone: () => void }) {
  const store = useStore();
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const card = set.cards[index];
  const choices = useMemo(() => {
    if (!card) return [];
    const others = shuffle(
      KANA_DECK.filter((item) => item.script === set.script && item.romaji !== card.romaji).map((item) => item.romaji),
      index + 5,
    ).slice(0, 3);
    return shuffle([card.romaji, ...others], index + 11);
  }, [card, index, set.script]);

  if (!card) {
    return (
      <View style={styles.block} testID="kana-set-quiz-done">
        <Text style={styles.title}>Set complete</Text>
        <Text style={styles.intro}>
          Score {score} / {set.cards.length}
        </Text>
        <Chiclet label="BACK TO COURSE" tone="green" onPress={onDone} />
      </View>
    );
  }

  return (
    <View style={styles.block} testID="kana-set-quiz">
      <Text style={styles.title}>{set.cards.length}-Character Recognition Quiz</Text>
      <Pressable testID="kana-quiz-card" onPress={() => hear(card, store.voice)} style={styles.hero}>
        <Text style={styles.heroKana}>{scriptFace(card, store.scriptMode).main}</Text>
        {scriptFace(card, store.scriptMode).sub ? <Text style={styles.romaji}>{scriptFace(card, store.scriptMode).sub}</Text> : null}
        <Text style={styles.tip}>Tap to hear</Text>
      </Pressable>
      {choices.map((choice) => (
        <Chiclet
          key={choice}
          testID={`kana-choice-${choice}`}
          label={choice}
          tone={picked === choice ? 'selected' : 'white'}
          onPress={() => setPicked(choice)}
        />
      ))}
      <Chiclet
        testID="kana-quiz-check"
        label="CHECK"
        tone={picked ? 'green' : 'gray'}
        disabled={!picked}
        onPress={() => {
          if (picked === card.romaji) setScore((n) => n + 1);
          setPicked(null);
          setIndex((n) => n + 1);
        }}
      />
    </View>
  );
}

export function KanaFlashcardDeck({ filter = 'all', setId = null }: { filter?: Filter; setId?: string | null }) {
  return <Flashcards filter={filter} setId={setId} />;
}

function Flashcards({ filter, setId }: { filter: Filter; setId: string | null }) {
  const store = useStore();
  const cards = KANA_DECK.filter((card) => {
    if (setId) return KANA_SETS.find((set) => set.id === setId)?.cards.some((item) => item.id === card.id);
    if (filter === 'hiragana' || filter === 'katakana') return card.script === filter;
    if (filter === 'practice') return store.kanaMarks[card.id] !== 'got';
    return true;
  });
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = cards[index % Math.max(cards.length, 1)];
  if (!card) {
    return <Text style={styles.intro}>No cards in this filter yet.</Text>;
  }
  return (
    <View style={styles.block} testID="kana-flashcards">
      <Text style={styles.title}>Kana Flashcards</Text>
      <Text style={styles.intro}>
        Card {index + 1} of {cards.length}
      </Text>
      <Pressable
        testID="kana-flashcard"
        onPress={() => setFlipped((value) => !value)}
        style={styles.hero}
      >
        {!flipped ? (
          <>
            <Text style={styles.heroKana}>{card.kana}</Text>
            <Text style={styles.tip}>Tap to flip</Text>
          </>
        ) : (
          <>
            <Text style={styles.romajiBig}>{card.romaji}</Text>
            <ShapeCue card={card} />
            <Text style={styles.hook}>{card.hook}</Text>
            <Text style={styles.example}>
              {chipLabel({ id: card.id, kana: card.example, romaji: card.exampleRomaji }, store.scriptMode)}
            </Text>
            <Text style={styles.tip}>{card.exampleGloss}</Text>
          </>
        )}
      </Pressable>
      <HearRow card={card} />
      <View style={styles.row}>
        <View style={styles.half}>
          <Chiclet
            testID="kana-need-practice"
            label="Need Practice"
            tone="gold"
            onPress={() => {
              store.markKana(card.id, 'practice');
              setFlipped(false);
              setIndex((n) => n + 1);
            }}
          />
        </View>
        <View style={styles.half}>
          <Chiclet
            testID="kana-got-it"
            label="Got It"
            tone="green"
            onPress={() => {
              store.markKana(card.id, 'got');
              setFlipped(false);
              setIndex((n) => n + 1);
            }}
          />
        </View>
      </View>
    </View>
  );
}

export function KanaCourse() {
  const store = useStore();
  const [script, setScript] = useState<'hiragana' | 'katakana'>('hiragana');
  const [openSet, setOpenSet] = useState<string | null>(null);
  const [quizSet, setQuizSet] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [flashSet, setFlashSet] = useState<string | null>(null);
  const sets = KANA_SETS.filter((set) => set.script === script);
  const active = KANA_SETS.find((set) => set.id === openSet) ?? null;
  const quiz = KANA_SETS.find((set) => set.id === quizSet) ?? null;

  if (quiz) {
    return (
      <SetQuiz
        set={quiz}
        onDone={() => {
          store.markKanaSet(quiz.id);
          setQuizSet(null);
          setOpenSet(null);
        }}
      />
    );
  }

  if (flash) {
    return (
      <View testID="kana-deck">
        <View style={styles.filters}>
          {(['all', 'hiragana', 'katakana', 'practice'] as const).map((value) => (
            <Pressable
              key={value}
              testID={`flash-filter-${value}`}
              onPress={() => {
                setFilter(value);
                setFlashSet(null);
              }}
              style={[styles.filter, filter === value && styles.filterOn]}
            >
              <Text style={[styles.filterText, filter === value && styles.filterTextOn]}>
                {value === 'all' ? 'All' : value === 'practice' ? 'Need Practice' : value === 'hiragana' ? 'Hiragana' : 'Katakana'}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.filters}>
          {KANA_SETS.filter((set) => filter === 'all' || filter === 'practice' || set.script === filter || flashSet === set.id).map((set) => (
            <Pressable
              key={set.id}
              testID={`flash-set-${set.id}`}
              onPress={() => setFlashSet(set.id)}
              style={[styles.filter, flashSet === set.id && styles.filterOn]}
            >
              <Text style={[styles.filterText, flashSet === set.id && styles.filterTextOn]}>{set.title}</Text>
            </Pressable>
          ))}
        </View>
        <Flashcards filter={filter} setId={flashSet} />
        <Chiclet label="BACK TO COURSE" tone="white" onPress={() => setFlash(false)} />
      </View>
    );
  }

  if (active) {
    return (
      <View testID="kana-deck">
        <Text style={styles.title}>{active.title}</Text>
        <Text style={styles.intro}>About 12 minutes. Learn each shape, hear it, then take the short quiz.</Text>
        {active.cards.map((card) => (
          <Pressable key={card.id} testID={`kana-card-${card.romaji}-${card.script}`} onPress={() => hear(card, store.voice)} style={styles.card}>
            <Text style={styles.kana}>{scriptFace(card, store.scriptMode).main}</Text>
            {scriptFace(card, store.scriptMode).sub ? <Text style={styles.romaji}>{card.romaji}</Text> : null}
            <ShapeCue card={card} />
            <Text style={styles.hook}>{card.hook}</Text>
            <Text style={styles.example}>
              {chipLabel({ id: card.id, kana: card.example, romaji: card.exampleRomaji }, store.scriptMode)} · {card.exampleGloss}
            </Text>
            <HearRow card={card} />
          </Pressable>
        ))}
        <Chiclet
          testID="kana-quiz-start"
          label="START SET QUIZ"
          tone="blue"
          onPress={() => setQuizSet(active.id)}
        />
        <Chiclet
          testID="kana-flash-set"
          label="FLASHCARDS FOR THIS SET"
          tone="white"
          onPress={() => {
            setFlashSet(active.id);
            setFlash(true);
          }}
        />
        <Chiclet label="BACK TO COURSE" tone="white" onPress={() => setOpenSet(null)} />
      </View>
    );
  }

  return (
    <View testID="kana-deck">
      <Text style={styles.title} testID="kana-course-title">Kana in 4 Hours</Text>
      <Text style={styles.intro}>
        A 4-Hour Kana Course for all 46 Hiragana and 46 Katakana. Each row is a short block of about 12 minutes, with a shape story, audio, and a quick quiz.
      </Text>
      <View style={styles.segment}>
        {(['hiragana', 'katakana'] as const).map((value) => {
          const on = script === value;
          return (
            <Pressable key={value} testID={`kana-${value}`} onPress={() => setScript(value)} style={[styles.segmentItem, on && styles.segmentOn]}>
              <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{value === 'hiragana' ? 'Hiragana' : 'Katakana'}</Text>
            </Pressable>
          );
        })}
      </View>
      <Chiclet
        testID="kana-flashcards-open"
        label="KANA FLASHCARDS"
        tone="blue"
        onPress={() => {
          setFlashSet(null);
          setFlash(true);
        }}
      />
      {sets.map((set) => (
        <Pressable key={set.id} testID={`kana-set-${set.id}`} onPress={() => setOpenSet(set.id)} style={styles.setRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.setTitle}>{set.title}</Text>
            <Text style={styles.tip}>
              {set.cards.map((card) => scriptFace(card, store.scriptMode).main).join('  ')}
              {store.scriptMode === 'both' ? `   ${set.cards.map((card) => card.romaji).join(' ')}` : ''}
            </Text>
          </View>
          <Text style={styles.tip}>{store.kanaSets[set.id] ? 'Done' : '12 min'}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: 10 },
  title: { fontFamily: 'SourceSans3_700Bold', fontSize: 20, color: colors.ink },
  intro: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 15, lineHeight: 22, color: colors.muted },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 4,
    gap: 4,
  },
  segmentItem: { flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  segmentOn: { backgroundColor: colors.green },
  segmentText: { fontFamily: 'SourceSans3_700Bold', fontSize: 15, color: colors.ink },
  segmentTextOn: { color: colors.white },
  setRow: {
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
  setTitle: { fontFamily: 'SourceSans3_700Bold', fontSize: 16, color: colors.ink },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    gap: 6,
  },
  kana: { fontFamily: 'SourceSans3_700Bold', fontSize: 40, color: colors.ink },
  romaji: { fontFamily: 'SourceSans3_700Bold', fontSize: 18, color: colors.greenShadow },
  romajiBig: { fontFamily: 'SourceSans3_700Bold', fontSize: 32, color: colors.greenShadow },
  shape: { fontFamily: 'SourceSans3_700Bold', fontSize: 15, lineHeight: 21, color: colors.ink },
  hook: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 14, lineHeight: 20, color: colors.muted },
  example: { fontFamily: 'SourceSans3_700Bold', fontSize: 16, color: colors.ink },
  tip: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 13, color: colors.muted },
  hero: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    padding: 20,
    gap: 6,
  },
  heroKana: { fontFamily: 'SourceSans3_700Bold', fontSize: 64, color: colors.ink },
  row: { flexDirection: 'row', gap: 8 },
  half: { flex: 1 },
  third: { flex: 1 },
  cue: {
    alignSelf: 'stretch',
    backgroundColor: '#FFF6D8',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gold,
    padding: 10,
    gap: 4,
  },
  cueKicker: { fontFamily: 'SourceSans3_700Bold', fontSize: 12, color: colors.goldShadow, textTransform: 'uppercase' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filter: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: colors.white,
  },
  filterOn: { backgroundColor: colors.green, borderColor: colors.green },
  filterText: { fontFamily: 'SourceSans3_700Bold', fontSize: 13, color: colors.ink },
  filterTextOn: { color: colors.white },
});
