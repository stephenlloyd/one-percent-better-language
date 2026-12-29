import { useRouter } from 'expo-router';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAccess } from '../src/billing/AccessProvider';
import { Chiclet } from '../src/components/Chiclet';
import { colors, fonts, radius } from '../src/theme';

export default function UnlockScreen() {
  const access = useAccess();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const stats = access.stats;
  const price = access.priceString;
  const words = stats.wordsLearned;

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]} testID="paywall-screen">
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Image source={require('../assets/paywall-hero.jpg')} style={styles.hero} />
        <Text style={styles.kicker}>{access.locked ? 'Your free month is complete' : 'Keep every lesson'}</Text>
        <Text style={styles.title}>Lifetime Unlock</Text>
        <Text style={styles.lead} testID="paywall-price">
          One payment of {price}. Own it forever.
        </Text>
        <Text style={styles.lead}>Zero subscriptions, ever.</Text>

        <View style={styles.recap} testID="paywall-recap">
          <Text style={styles.recapTitle}>Your progress stays here</Text>
          <Text style={styles.words} testID="paywall-words-lead">
            You learned {words} {words === 1 ? 'word' : 'words'}
          </Text>
          <Text style={styles.stat} testID="paywall-words">
            {words} {words === 1 ? 'word or phrase' : 'words and phrases'} learned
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
  hero: { width: '100%', height: 180, borderRadius: radius.md },
  kicker: { fontFamily: 'SourceSans3_700Bold', fontSize: 13, color: colors.greenShadow, textAlign: 'center', textTransform: 'uppercase' },
  title: { fontFamily: fonts.display, fontSize: 36, letterSpacing: -0.8, color: colors.ink, textAlign: 'center' },
  lead: { fontFamily: 'SourceSans3_700Bold', fontSize: 18, lineHeight: 26, color: colors.ink, textAlign: 'center' },
  recap: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 6,
  },
  recapTitle: { fontFamily: 'SourceSans3_700Bold', fontSize: 16, color: colors.ink, marginBottom: 4 },
  words: { fontFamily: 'SourceSans3_700Bold', fontSize: 22, lineHeight: 28, color: colors.ink },
  stat: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 15, lineHeight: 22, color: colors.ink },
  feedback: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 14, lineHeight: 20, color: colors.muted, textAlign: 'center' },
});
