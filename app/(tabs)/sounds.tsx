import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AudioButtons } from '../../src/components/AudioButtons';
import { KanaCourse } from '../../src/components/KanaCourse';
import { ScriptToggle } from '../../src/components/ScriptToggle';
import { languageMeta, soundsFor } from '../../src/data';
import { useStore } from '../../src/state/store';
import { colors, radius } from '../../src/theme';

export default function SoundsScreen() {
  const store = useStore();
  const insets = useSafeAreaInsets();
  const pack = soundsFor(store.language);
  const meta = languageMeta(store.language);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]} testID="sounds-screen">
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Sounds</Text>
          <Text style={styles.headerSub}>{meta.label}</Text>
        </View>
        <ScriptToggle />
      </View>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {store.language === 'ja-JP' ? (
          <KanaCourse />
        ) : (
          <>
            <Text style={styles.title}>Reading & Sounds Guide</Text>
            <Text style={styles.intro}>{pack.intro}</Text>
            {pack.cards.map((card) => (
              <View key={card.id} style={styles.card} testID={`sound-card-${card.id}`}>
                <View style={styles.symbolWrap}>
                  <Text style={styles.symbol}>{card.symbol}</Text>
                </View>
                <View style={styles.copy}>
                  <Text style={styles.cardTitle}>{card.title}</Text>
                  <Text style={styles.example}>{card.example}</Text>
                  <Text style={styles.gloss}>{card.gloss}</Text>
                  <Text style={styles.tip}>{card.tip}</Text>
                  <AudioButtons lang={store.language} voice={store.voice} phraseId={card.id} text={card.example} />
                </View>
              </View>
            ))}
          </>
        )}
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
  title: { fontFamily: 'SourceSans3_700Bold', fontSize: 20, color: colors.ink },
  intro: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 15, lineHeight: 22, color: colors.muted, marginBottom: 4 },
  card: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 12,
  },
  symbolWrap: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbol: { fontFamily: 'Fraunces_600SemiBold', fontSize: 26, color: colors.accent },
  copy: { flex: 1, gap: 4 },
  cardTitle: { fontFamily: 'SourceSans3_700Bold', fontSize: 16, color: colors.ink },
  example: { fontFamily: 'SourceSans3_700Bold', fontSize: 18, color: colors.ink },
  gloss: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 13, color: colors.muted },
  tip: { fontFamily: 'SourceSans3_600SemiBold', fontSize: 14, lineHeight: 20, color: colors.ink, marginBottom: 8 },
});
