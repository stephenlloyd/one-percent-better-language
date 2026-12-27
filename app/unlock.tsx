import { useRouter } from 'expo-router';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAccess } from '../src/billing/AccessProvider';
import { Chiclet } from '../src/components/Chiclet';
import { colors, radius } from '../src/theme';

const INCLUDED = [
  'All four languages and every spoken level',
  'Full listening, speaking, and reading lessons',
  'SM-2 flashcards for every language',
  'Public-domain books with dual-colour highlighting and voice read-along',
  'Future updates, with no subscription',
];

export default function UnlockScreen() {
  const access = useAccess();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const stats = access.stats;
  const price = access.priceString;

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]} testID="paywall-screen">
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Image source={require('../assets/mascot/quokka-celebrate.png')} style={styles.mascot} />
        <Text style={styles.kicker}>{access.locked ? 'Your free month is complete' : 'Keep every lesson'}</Text>
        <Text style={styles.title}>Lifetime Unlock</Text>
        <Text style={styles.lead} testID="paywall-price">
          One payment of {price}. Own it forever. Zero subscriptions, ever.
        </Text>

        <View style={styles.recap} testID="paywall-recap">
          <Text style={styles.recapTitle}>Your first month</Text>
          <Text style={styles.stat} testID="paywall-words">
            {stats.wordsLearned} {stats.wordsLearned === 1 ? 'word or phrase' : 'words and phrases'} learned
          </Text>
          <Text style={styles.stat} testID="paywall-lessons">
            {stats.lessonsCompleted} {stats.lessonsCompleted === 1 ? 'lesson' : 'lessons'} · {stats.bridgeLessonsCompleted} bridge {stats.bridgeLessonsCompleted === 1 ? 'lesson' : 'lessons'} completed
          </Text>
          <Text style={styles.stat} testID="paywall-streak">
            Streak {stats.streak} · best {stats.bestStreak}
          </Text>
          <Text style={styles.stat} testID="paywall-books">
            {stats.booksStarted} {stats.booksStarted === 1 ? 'book' : 'books'} started · {stats.chaptersRead} {stats.chaptersRead === 1 ? 'chapter' : 'chapters'} read
          </Text>
        </View>

        <View style={styles.list}>
          {INCLUDED.map((item) => (
            <Text key={item} style={styles.bullet}>• {item}</Text>
          ))}
        </View>

        <Chiclet
          testID="paywall-unlock"
          label={access.busy ? 'PLEASE WAIT' : `Unlock Forever — ${price}`}
          tone="green"
          disabled={access.busy}
          onPress={() => {
            access.unlock().catch(() => undefined);
          }}
        />
        <Chiclet
          testID="paywall-restore"
          label="Restore Purchase"
          tone="white"
          disabled={access.busy}
          onPress={() => {
            access.restore().catch(() => undefined);
          }}
        />
        {access.feedback ? <Text style={styles.feedback} testID="paywall-feedback">{access.feedback}</Text> : null}
        {!access.locked ? (
          <Chiclet testID="paywall-close" label="NOT NOW" tone="white" onPress={() => router.back()} />
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 20, paddingBottom: 36, gap: 12 },
  mascot: { width: 132, height: 132, alignSelf: 'center' },
  kicker: { fontFamily: 'Nunito_800ExtraBold', fontSize: 13, color: colors.greenShadow, textAlign: 'center', textTransform: 'uppercase' },
  title: { fontFamily: 'Nunito_800ExtraBold', fontSize: 32, color: colors.ink, textAlign: 'center' },
  lead: { fontFamily: 'Nunito_800ExtraBold', fontSize: 18, lineHeight: 26, color: colors.ink, textAlign: 'center' },
  recap: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    padding: 16,
    gap: 6,
  },
  recapTitle: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, color: colors.ink, marginBottom: 4 },
  stat: { fontFamily: 'Nunito_700Bold', fontSize: 15, lineHeight: 22, color: colors.ink },
  list: { gap: 6, marginBottom: 4 },
  bullet: { fontFamily: 'Nunito_700Bold', fontSize: 15, lineHeight: 22, color: colors.ink },
  feedback: { fontFamily: 'Nunito_700Bold', fontSize: 14, lineHeight: 20, color: colors.muted, textAlign: 'center' },
});
