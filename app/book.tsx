import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { speakUntilDone, stopPlayback } from '../src/audio/player';
import { Chiclet } from '../src/components/Chiclet';
import { bookMeta, bridgeLessonsFor, bridgeProgressKey } from '../src/data/books/catalog';
import { loadBook } from '../src/data/books/loadBook';
import { coveragePercent, highlightSentence } from '../src/books/coverage';
import { cardIdFor, knownSetFor } from '../src/books/known';
import { foldLemma, isPunctuationToken, joinTokens, spaceBeforeToken, tokenDisplay } from '../src/books/text';
import type { BookSentence, BookToken, ReaderFont, ReaderScript } from '../src/books/types';
import { cardsForLanguage } from '../src/srs/deck';
import { useStore } from '../src/state/store';
import { colors, radius } from '../src/theme';

const FONTS: Record<ReaderFont, number> = { s: 16, m: 18, l: 22 };
const SCRIPTS: { id: ReaderScript; label: string }[] = [
  { id: 'furigana', label: 'Kanji + Furigana' },
  { id: 'kana', label: 'Kana' },
  { id: 'both', label: 'Kana + Romaji' },
  { id: 'romaji', label: 'Romaji' },
];

function chapterSentences(chapter: { paragraphs: { sentences: BookSentence[] }[] }): BookSentence[] {
  return chapter.paragraphs.flatMap((paragraph) => paragraph.sentences);
}

function phraseText(sentence: BookSentence, spanId: string | null): string | null {
  if (!spanId) return null;
  const span = sentence.knownPhraseSpans.find((item) => `${sentence.id}:${item[0]}-${item[1]}` === spanId);
  if (!span) return null;
  return joinTokens(sentence.tokens.slice(span[0], span[1] + 1).filter((token) => !isPunctuationToken(token)));
}

export default function BookScreen() {
  const params = useLocalSearchParams<{ id?: string; view?: string }>();
  return <BookRoute key={`${params.id ?? ''}:${params.view ?? 'read'}`} />;
}

function BookRoute() {
  const store = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string; view?: string }>();
  const bookId = String(params.id ?? '');
  const meta = bookMeta(bookId);
  const book = useMemo(() => loadBook(bookId), [bookId]);
  const prep = params.view === 'prep';

  const vocabulary = useMemo(
    () =>
      knownSetFor(
        store.language,
        store.progress,
        store.knownLemmas,
        [...cardsForLanguage(store.language), ...store.bookCards],
        store.srs,
      ),
    [store.bookCards, store.knownLemmas, store.language, store.progress, store.srs],
  );

  const saved = store.bookProgress[bookId];
  const startChapter = Math.max(0, book?.chapters.findIndex((chapter) => chapter.id === saved?.chapterId) ?? 0);
  const startSentences = book?.chapters[startChapter] ? chapterSentences(book.chapters[startChapter]) : [];
  const startSentence = Math.max(0, startSentences.findIndex((sentence) => sentence.id === saved?.sentenceId));
  const [chapterIndex, setChapterIndex] = useState(startChapter);
  const [picker, setPicker] = useState(false);
  const [sentenceIndex, setSentenceIndex] = useState(startSentence);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [sheet, setSheet] = useState<{ token: BookToken; phrase: string | null; sentenceId: string } | null>(null);
  const [added, setAdded] = useState(false);
  const [openTranslations, setOpenTranslations] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<{ scrollTo: (options: { y: number; animated: boolean }) => void } | null>(null);
  const sentenceY = useRef<Record<string, number>>({});
  const playGen = useRef(0);

  const chapter = book?.chapters[chapterIndex] ?? null;
  const sentences = useMemo(() => (chapter ? chapterSentences(chapter) : []), [chapter]);

  const haltSpeech = useCallback(() => {
    playGen.current += 1;
    setPlaying(false);
    stopPlayback();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const sub = AppState.addEventListener('change', (state) => {
        if (state !== 'active') haltSpeech();
      });
      return () => {
        sub.remove();
        haltSpeech();
      };
    }, [haltSpeech]),
  );

  const chapterReady = useRef(false);
  useEffect(() => {
    if (!chapterReady.current) {
      chapterReady.current = true;
      return;
    }
    haltSpeech();
    setSentenceIndex(0);
    setSheet(null);
  }, [chapterIndex, bookId, haltSpeech]);

  useEffect(() => {
    if (prep) return;
    const sentence = sentences[sentenceIndex];
    if (!sentence || !book) return;
    store.setBookProgress(book.id, { chapterId: chapter?.id ?? book.chapters[0].id, sentenceId: sentence.id });
    const y = sentenceY.current[sentence.id];
    if (y != null) scrollRef.current?.scrollTo({ y: Math.max(0, y - 24), animated: true });
    // store changes every render; persist only when the sentence changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prep, sentenceIndex, book?.id, chapter?.id]);

  useEffect(() => {
    if (!playing || !sentences[sentenceIndex]) return;
    const generation = playGen.current;
    const sentence = sentences[sentenceIndex];
    let cancelled = false;
    speakUntilDone(store.language, store.voice, sentence.text, rate)
      .then((status) => {
        if (cancelled || status !== 'done' || playGen.current !== generation) return;
        if (sentenceIndex + 1 < sentences.length) setSentenceIndex((index) => index + 1);
        else setPlaying(false);
      })
      .catch(() => {
        if (!cancelled && playGen.current === generation) setPlaying(false);
      });
    return () => {
      cancelled = true;
    };
  }, [playing, sentenceIndex, rate, sentences, store.language, store.voice]);

  useEffect(() => {
    if (!playing) stopPlayback();
  }, [playing]);

  if (!meta || !book || meta.language !== store.language) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]} testID="book-missing">
        <Text style={styles.title}>Book unavailable</Text>
        <Chiclet label="BACK TO BOOKS" tone="green" onPress={() => router.replace('/books')} />
      </View>
    );
  }

  const pct = coveragePercent(book, vocabulary.known, store.progress, vocabulary.blocked);
  const bridges = bridgeLessonsFor(book.id);
  const done = bridges.filter((lesson) => store.progress[bridgeProgressKey(lesson.id)]?.passed).length;

  if (prep) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]} testID="book-prep">
        <View style={styles.header}>
          <Pressable testID="book-back" onPress={() => router.replace('/books')} style={styles.back}>
            <Text style={styles.backText}>Books</Text>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>{meta.title}</Text>
            <Text style={styles.headerSub} testID="prep-known">
              Prep {done}/{bridges.length} · {pct.toFixed(1)}% known
            </Text>
          </View>
        </View>
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={styles.intro}>Bridge lessons teach the book words that sit outside the main course. Pass a lesson to add its words to You Already Know.</Text>
          {bridges.map((lesson) => {
            const passed = Boolean(store.progress[bridgeProgressKey(lesson.id)]?.passed);
            return (
              <Pressable
                key={lesson.id}
                testID={`bridge-${lesson.id}`}
                onPress={() => router.push(`/lesson?bridge=${lesson.id}`)}
                style={styles.bridgeRow}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.bridgeTitle}>Prep {lesson.n}</Text>
                  <Text style={styles.bridgeMeta}>{lesson.focus}</Text>
                </View>
                <Text style={styles.bridgeState}>{passed ? 'Passed' : 'Start'}</Text>
              </Pressable>
            );
          })}
          <Chiclet testID="prep-read" label="READ BOOK" tone="green" onPress={() => router.replace(`/book?id=${book.id}`)} />
        </ScrollView>
      </View>
    );
  }

  const fontSize = FONTS[store.readerFont];
  const script = store.language === 'ja-JP' ? store.readerScript : 'furigana';
  const active = sentences[sentenceIndex];
  const sheetLemma = sheet ? foldLemma(sheet.token.l) : '';
  const sheetKnown = sheet
    ? !vocabulary.blocked.has(sheetLemma) && (Boolean(store.knownLemmas[`${store.language}:${sheetLemma}`]) || vocabulary.known.has(sheetLemma))
    : false;
  const sheetCardId = sheet ? cardIdFor(store.language, sheet.token.l) : '';
  const alreadyAdded = sheet ? store.bookCards.some((card) => card.id === sheetCardId) || added : false;
  const sheetSentence = sheet ? sentences.find((sentence) => sentence.id === sheet.sentenceId) : null;
  const sheetPhrase = sheet && sheetSentence ? phraseText(sheetSentence, sheet.phrase) : null;

  function openToken(token: BookToken, phrase: string | null, sentenceId: string) {
    if (isPunctuationToken(token)) return;
    if (playing) haltSpeech();
    setAdded(false);
    setSheet({ token, phrase, sentenceId });
  }

  function jumpTo(index: number) {
    playGen.current += 1;
    stopPlayback();
    setSentenceIndex(index);
    setPlaying(true);
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]} testID="book-reader">
      <View style={styles.header}>
        <Pressable
          testID="book-back"
          onPress={() => {
            haltSpeech();
            router.replace('/books');
          }}
          style={styles.back}
        >
          <Text style={styles.backText}>Books</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>{meta.title}</Text>
          <Text style={styles.headerSub} testID="reader-known">{pct.toFixed(1)}% known · {chapter?.title}</Text>
        </View>
      </View>

      <View style={styles.toolbar}>
        <Pressable
          testID="highlight-known"
          onPress={() => store.setHighlightMode(store.highlightMode === 'all' ? 'new' : 'all')}
          style={[styles.pill, store.highlightMode === 'all' && styles.pillOn]}
        >
          <Text style={[styles.pillText, store.highlightMode === 'all' && styles.pillTextOn]}>Show known</Text>
        </Pressable>
        <Pressable testID="chapter-picker" onPress={() => setPicker((value) => !value)} style={styles.pill}>
          <Text style={styles.pillText}>Chapters</Text>
        </Pressable>
        {(['s', 'm', 'l'] as ReaderFont[]).map((font) => (
          <Pressable
            key={font}
            testID={`font-${font}`}
            onPress={() => store.setReaderFont(font)}
            style={[styles.pill, store.readerFont === font && styles.pillOn]}
          >
            <Text style={[styles.pillText, store.readerFont === font && styles.pillTextOn]}>{font.toUpperCase()}</Text>
          </Pressable>
        ))}
        <Pressable
          testID="translation-toggle"
          onPress={() => store.setShowTranslations(!store.showTranslations)}
          style={[styles.pill, store.showTranslations && styles.pillOn]}
        >
          <Text style={[styles.pillText, store.showTranslations && styles.pillTextOn]}>English</Text>
        </Pressable>
      </View>

      {store.language === 'ja-JP' ? (
        <View style={styles.toolbar}>
          {SCRIPTS.map((mode) => (
            <Pressable
              key={mode.id}
              testID={`reader-script-${mode.id}`}
              onPress={() => store.setReaderScript(mode.id)}
              style={[styles.pill, store.readerScript === mode.id && styles.pillOn]}
            >
              <Text style={[styles.pillText, store.readerScript === mode.id && styles.pillTextOn]}>{mode.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {picker ? (
        <ScrollView style={styles.drawer} contentContainerStyle={styles.drawerBody} testID="chapter-drawer">
          {book.chapters.map((item, index) => (
            <Pressable
              key={item.id}
              testID={`chapter-${item.id}`}
              onPress={() => {
                setChapterIndex(index);
                setPicker(false);
              }}
              style={[styles.chapterRow, index === chapterIndex && styles.chapterOn]}
            >
              <Text style={styles.chapterText}>{index + 1}. {item.title}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      <ScrollView
        ref={(node) => {
          scrollRef.current = node as unknown as { scrollTo: (options: { y: number; animated: boolean }) => void } | null;
        }}
        style={styles.readerScroll}
        contentContainerStyle={[styles.readerBody, { paddingBottom: 168 + insets.bottom }]}
      >
        {sentences.map((sentence, index) => {
          const marks = highlightSentence(sentence, vocabulary.known, store.progress, store.highlightMode, vocabulary.blocked);
          const showTranslation = store.showTranslations || openTranslations[sentence.id];
          return (
            <View
              key={sentence.id}
              testID={`sentence-${sentence.id}`}
              onLayout={(event) => {
                sentenceY.current[sentence.id] = event.nativeEvent.layout.y;
              }}
              style={[styles.sentence, index === sentenceIndex && styles.sentenceActive]}
            >
              <View style={styles.tokenRow}>
                {marks.map((item, markIndex) => {
                  const display = store.language === 'ja-JP' ? tokenDisplay(item.token, script) : { main: item.token.t, ruby: '', sub: '' };
                  const punct = isPunctuationToken(item.token);
                  const previous = markIndex > 0 ? marks[markIndex - 1].token : null;
                  return (
                    <Pressable
                      key={`${sentence.id}-${item.index}`}
                      testID={`token-${sentence.id}-${item.index}`}
                      accessibilityLabel={item.mark}
                      {...({ dataSet: { lemma: foldLemma(item.token.l) } } as object)}
                      disabled={punct}
                      onPress={() => openToken(item.token, item.spanId, sentence.id)}
                      style={[
                        styles.token,
                        spaceBeforeToken(previous, item.token) && styles.tokenGap,
                        item.mark === 'known' && styles.known,
                        item.mark === 'new' && styles.fresh,
                      ]}
                    >
                      {display.ruby ? <Text style={styles.ruby}>{display.ruby}</Text> : null}
                      <Text style={[styles.tokenText, { fontSize, lineHeight: fontSize + 8 }]}>{display.main}</Text>
                      {display.sub ? <Text style={styles.romaji}>{display.sub}</Text> : null}
                    </Pressable>
                  );
                })}
                <Pressable
                  testID={`speak-${sentence.id}`}
                  onPress={() => jumpTo(index)}
                  style={styles.speaker}
                >
                  <Text style={styles.speakerText}>▶</Text>
                </Pressable>
              </View>
              <Pressable testID={`sentence-translate-${sentence.id}`} onPress={() => setOpenTranslations((prev) => ({ ...prev, [sentence.id]: !prev[sentence.id] }))}>
                <Text style={styles.translateHint}>{showTranslation ? 'Hide English' : 'Show English'}</Text>
              </Pressable>
              {showTranslation ? (
                <Text style={styles.translation} testID={`translation-${sentence.id}`}>{sentence.englishTranslation}</Text>
              ) : null}
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.player, { paddingBottom: Math.max(insets.bottom, 8) }]} testID="read-along">
        <View style={styles.playerRow}>
          <Pressable
            testID="audio-prev"
            onPress={() => {
              haltSpeech();
              setSentenceIndex((index) => Math.max(0, index - 1));
            }}
            style={styles.playerBtn}
          >
            <Text style={styles.playerBtnText}>Prev</Text>
          </Pressable>
          <Pressable
            testID="audio-play"
            onPress={() => {
              if (playing) haltSpeech();
              else {
                playGen.current += 1;
                setPlaying(true);
              }
            }}
            style={[styles.playerBtn, styles.playerPlay]}
          >
            <Text style={styles.playerPlayText}>{playing ? 'Pause' : 'Play'}</Text>
          </Pressable>
          <Pressable
            testID="audio-next"
            onPress={() => {
              haltSpeech();
              setSentenceIndex((index) => Math.min(sentences.length - 1, index + 1));
            }}
            style={styles.playerBtn}
          >
            <Text style={styles.playerBtnText}>Next</Text>
          </Pressable>
          <Pressable testID="audio-speed" onPress={() => setRate((value) => (value === 1 ? 0.75 : 1))} style={styles.playerBtn}>
            <Text style={styles.playerBtnText} testID="audio-speed-label">{rate === 1 ? '1.0×' : '0.75×'}</Text>
          </Pressable>
        </View>
        <Text style={styles.playerMeta} numberOfLines={1} testID="audio-sentence">
          Sentence {Math.min(sentenceIndex + 1, sentences.length)} / {sentences.length}
          {active ? ` · ${store.voice === 'female' ? 'Female' : 'Male'}` : ''}
        </Text>
      </View>

      {sheet ? (
        <View style={styles.sheetWrap} testID="word-sheet">
          <Pressable style={styles.backdrop} onPress={() => setSheet(null)} />
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <Text style={styles.sheetKicker}>{sheetPhrase ? 'Phrase' : 'Word'}</Text>
            <Text style={styles.sheetWord} testID="word-surface">{sheet.token.t}</Text>
            {sheetPhrase ? <Text style={styles.sheetLine} testID="word-phrase">{sheetPhrase}</Text> : null}
            <Text style={styles.sheetLine} testID="word-lemma">Lemma · {sheet.token.l}</Text>
            <Text style={styles.sheetLine} testID="word-pos">{sheet.token.p}</Text>
            <Text style={styles.sheetGloss} testID="word-gloss">{sheet.token.g || 'No gloss for this word.'}</Text>
            {store.language === 'ja-JP' ? (
              <Text style={styles.sheetLine} testID="word-reading">
                {sheet.token.r} · {sheet.token.rm}
              </Text>
            ) : null}
            <Chiclet
              testID="word-audio"
              label="PLAY PRONUNCIATION"
              tone="blue"
              onPress={() => {
                speakUntilDone(store.language, store.voice, sheet.token.t, 1).catch(() => undefined);
              }}
            />
            <Chiclet
              testID="word-add-card"
              label={alreadyAdded ? 'Added to Flashcards' : 'Add to Flashcards'}
              tone={alreadyAdded ? 'gray' : 'gold'}
              disabled={alreadyAdded}
              onPress={() => {
                store.addBookCard({
                  id: sheetCardId,
                  lang: store.language,
                  level: 0,
                  lesson: 0,
                  target: sheet.token.t,
                  en: sheet.token.g || sheet.token.t,
                  romaji: sheet.token.rm,
                  lemma: sheet.token.l,
                });
                setAdded(true);
              }}
            />
            <Chiclet
              testID="word-mark-known"
              label={sheetKnown ? 'Mark as Learning' : 'Mark as Known'}
              tone="green"
              onPress={() => {
                store.markLemma(store.language, sheet.token.l, !sheetKnown);
              }}
            />
            <Chiclet testID="word-close" label="CLOSE" tone="white" onPress={() => setSheet(null)} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    minHeight: 64,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  back: { paddingHorizontal: 8, paddingVertical: 8 },
  backText: { fontFamily: 'SourceSans3_700Bold', color: colors.greenShadow, fontSize: 14 },
  headerTitle: { fontFamily: 'Fraunces_600SemiBold', fontSize: 22, letterSpacing: -0.4, color: colors.ink },
  headerSub: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 12, color: colors.muted, marginTop: 2 },
  toolbarScroll: { flexGrow: 0, flexShrink: 0 },
  readerScroll: { flex: 1 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 12, paddingVertical: 8 },
  pill: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  pillOn: { backgroundColor: colors.green, borderColor: colors.green },
  pillText: { fontFamily: 'SourceSans3_700Bold', fontSize: 12, color: colors.ink },
  pillTextOn: { color: colors.white },
  drawer: {
    maxHeight: 220,
    flexGrow: 0,
    flexShrink: 0,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  drawerBody: { paddingHorizontal: 12 },
  chapterRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line },
  chapterOn: { backgroundColor: '#F6E7DF' },
  chapterText: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 14, color: colors.ink },
  readerBody: { padding: 16, gap: 12 },
  sentence: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 12,
    gap: 6,
  },
  sentenceActive: { borderColor: colors.gold, backgroundColor: '#FBF6F1' },
  tokenRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end' },
  token: { borderRadius: 8, paddingHorizontal: 1, paddingVertical: 2, alignItems: 'center' },
  tokenGap: { marginLeft: 5 },
  known: { backgroundColor: '#D7FFB8' },
  fresh: { borderBottomWidth: 3, borderBottomColor: '#E0A100', borderRadius: 0 },
  tokenText: { fontFamily: 'SourceSans3_600SemiBold', color: colors.ink },
  ruby: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 10, color: colors.greenShadow },
  romaji: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 11, color: colors.muted },
  speaker: { paddingHorizontal: 6, paddingVertical: 4 },
  speakerText: { fontFamily: 'SourceSans3_700Bold', color: colors.blueShadow, fontSize: 14 },
  translateHint: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 12, color: colors.muted },
  translation: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 14, lineHeight: 20, color: colors.ink },
  player: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 4,
  },
  playerRow: { flexDirection: 'row', gap: 8 },
  playerBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: 14,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerPlay: { backgroundColor: colors.green },
  playerBtnText: { fontFamily: 'SourceSans3_700Bold', color: colors.ink, fontSize: 14 },
  playerPlayText: { fontFamily: 'SourceSans3_700Bold', color: colors.white, fontSize: 14 },
  playerMeta: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 12, color: colors.muted, textAlign: 'center' },
  sheetWrap: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end', zIndex: 4 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.28)' },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    gap: 8,
  },
  sheetKicker: { fontFamily: 'SourceSans3_700Bold', fontSize: 12, color: colors.greenShadow },
  sheetWord: { fontFamily: 'SourceSans3_700Bold', fontSize: 28, color: colors.ink },
  sheetLine: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 14, color: colors.muted },
  sheetGloss: { fontFamily: 'SourceSans3_700Bold', fontSize: 16, color: colors.ink },
  body: { padding: 16, gap: 12, paddingBottom: 32 },
  intro: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 15, lineHeight: 22, color: colors.muted },
  bridgeRow: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bridgeTitle: { fontFamily: 'SourceSans3_700Bold', fontSize: 16, color: colors.ink },
  bridgeMeta: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 13, color: colors.muted, marginTop: 2 },
  bridgeState: { fontFamily: 'SourceSans3_700Bold', color: colors.greenShadow, fontSize: 13 },
  title: { fontFamily: 'SourceSans3_700Bold', fontSize: 20, color: colors.ink, padding: 16 },
});
