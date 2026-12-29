import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chiclet } from '../../src/components/Chiclet';
import { languageMeta } from '../../src/data';
import { booksFor, bridgeLessonsFor, bridgeProgressKey } from '../../src/data/books/catalog';
import { loadBook } from '../../src/data/books/loadBook';
import { coveragePercent } from '../../src/books/coverage';
import { knownSetFor } from '../../src/books/known';
import { cardsForLanguage } from '../../src/srs/deck';
import { useStore } from '../../src/state/store';
import { colors, radius } from '../../src/theme';

export default function BooksScreen() {
  const store = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const meta = languageMeta(store.language);
  const books = booksFor(store.language);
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

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]} testID="books-screen">
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Books</Text>
        <Text style={styles.headerSub}>{meta.label}</Text>
      </View>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>Public-domain books in the language you are studying. Prep lessons raise the words you already know.</Text>
        {books.map((book) => {
          const file = loadBook(book.id);
          const pct = file ? coveragePercent(file, vocabulary.known, store.progress, vocabulary.blocked) : 0;
          const bridges = bridgeLessonsFor(book.id);
          const done = bridges.filter((lesson) => store.progress[bridgeProgressKey(lesson.id)]?.passed).length;
          const resume = store.bookProgress[book.id];
          return (
            <View key={book.id} style={styles.card} testID={`book-card-${book.id}`}>
              <View style={[styles.cover, { backgroundColor: book.coverAccentColor }]}>
                <Text style={styles.coverTitle}>{book.title}</Text>
                <Text style={styles.coverBadge}>Public Domain</Text>
              </View>
              <Text style={styles.title} testID={`book-title-${book.id}`}>{book.title}</Text>
              <Text style={styles.english}>{book.englishTitle}</Text>
              <Text style={styles.meta}>
                {book.author} · {book.estimatedPages} pages · {book.chapterCount} {book.chapterCount === 1 ? 'chapter' : 'chapters'}
              </Text>
              <Text style={styles.summary}>{book.summary}</Text>
              <View style={styles.progressHead}>
                <Text style={styles.progressLabel}>You Already Know</Text>
                <Text style={styles.progressValue} testID={`book-known-${book.id}`}>{pct.toFixed(1)}%</Text>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${Math.min(100, pct)}%` }]} />
              </View>
              <Text style={styles.prepMeta} testID={`book-prep-count-${book.id}`}>
                Prep {done}/{bridges.length} · target 80%+
              </Text>
              <Chiclet
                testID={`book-prep-${book.id}`}
                label="Prep for Book (Bridge Lessons)"
                tone="gold"
                onPress={() => router.push(`/book?id=${book.id}&view=prep`)}
              />
              <Chiclet
                testID={`book-read-${book.id}`}
                label={resume ? 'Read Book · Resume' : 'Read Book'}
                tone="green"
                onPress={() => router.push(`/book?id=${book.id}`)}
              />
            </View>
          );
        })}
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
  },
  headerTitle: { fontFamily: 'Fraunces_600SemiBold', fontSize: 28, letterSpacing: -0.5, color: colors.ink },
  headerSub: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 13, color: colors.muted, marginTop: 2 },
  body: { padding: 16, paddingBottom: 32, gap: 16 },
  intro: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 15, lineHeight: 22, color: colors.muted },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    gap: 8,
  },
  cover: {
    borderRadius: radius.md,
    padding: 16,
    minHeight: 92,
    justifyContent: 'space-between',
  },
  coverTitle: { fontFamily: 'SourceSans3_700Bold', fontSize: 22, color: colors.white },
  coverBadge: { fontFamily: 'SourceSans3_700Bold', fontSize: 12, color: colors.white },
  title: { fontFamily: 'SourceSans3_700Bold', fontSize: 20, color: colors.ink },
  english: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 14, color: colors.greenShadow },
  meta: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 13, color: colors.muted },
  summary: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 14, lineHeight: 20, color: colors.ink },
  progressHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  progressLabel: { fontFamily: 'SourceSans3_700Bold', fontSize: 13, color: colors.ink },
  progressValue: { fontFamily: 'SourceSans3_700Bold', fontSize: 16, color: colors.greenShadow },
  track: { height: 12, borderRadius: 8, backgroundColor: colors.line, overflow: 'hidden' },
  fill: { height: 12, backgroundColor: colors.green },
  prepMeta: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 13, color: colors.muted },
});
