import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AudioButtons } from '../src/components/AudioButtons';
import { Chiclet } from '../src/components/Chiclet';
import { playClip } from '../src/audio/player';
import { lessonSteps, phraseFor, shuffle } from '../src/data';
import type { Drill } from '../src/data/types';
import { useStore } from '../src/state/store';
import { colors, radius } from '../src/theme';

function solutionFor(step: Drill): string {
  if (step.type === 'build') return step.tokens.join(' ');
  if (step.type === 'match') return step.pairs.map((pair) => `${pair.left} = ${pair.right}`).join(' · ');
  if (step.type === 'cloze') return `${step.before} ${step.answer} ${step.after}`.replace(/\s+/g, ' ').trim();
  return step.answer;
}

export default function LessonScreen() {
  const store = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const steps = useMemo(() => lessonSteps(store.language), [store.language]);
  const [index, setIndex] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [correctCount, setCorrectCount] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [built, setBuilt] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [pickLeft, setPickLeft] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<null | { ok: boolean; text: string }>(null);
  const [done, setDone] = useState(false);
  const [failedOut, setFailedOut] = useState(false);
  const banner = useRef(new Animated.Value(180)).current;
  const progress = useRef(new Animated.Value(0)).current;

  const step = steps[index];
  const phrase = step ? phraseFor(store.language, step.type === 'match' ? step.pairs[0].phraseId : step.phraseId) : null;
  const total = steps.length;
  const progressValue = done ? 1 : index / total;

  useEffect(() => {
    Animated.timing(progress, { toValue: progressValue, duration: 240, useNativeDriver: false }).start();
  }, [progress, progressValue]);

  useEffect(() => {
    if (!feedback) {
      banner.setValue(180);
      return;
    }
    Animated.timing(banner, { toValue: 0, duration: 220, useNativeDriver: true }).start();
  }, [banner, feedback]);

  useEffect(() => {
    if (!step || done) return;
    if (step.type === 'listen-pick' || step.type === 'recall' || step.type === 'cloze') {
      playClip(store.language, store.voice, step.phraseId, 1).catch(() => undefined);
    }
  }, [done, index, step, store.language, store.voice]);

  const bank = useMemo(() => {
    if (!step || step.type !== 'build') return [];
    return shuffle([...step.tokens, ...step.extras], index + 11);
  }, [index, step]);

  const choiceOrder = useMemo(() => {
    if (!step || step.type === 'build' || step.type === 'match') return [];
    return shuffle(step.choices, index + 3);
  }, [index, step]);

  const matchLeft = useMemo(() => {
    if (!step || step.type !== 'match') return [];
    return shuffle(step.pairs.map((pair) => pair.left), index + 5);
  }, [index, step]);

  const matchRight = useMemo(() => {
    if (!step || step.type !== 'match') return [];
    return shuffle(step.pairs.map((pair) => pair.right), index + 9);
  }, [index, step]);

  const canCheck = (() => {
    if (!step || feedback) return false;
    if (step.type === 'build') return built.length === step.tokens.length;
    if (step.type === 'match') return matched.length === step.pairs.length;
    return selected != null;
  })();

  function resetStep() {
    setSelected(null);
    setBuilt([]);
    setMatched([]);
    setPickLeft(null);
    setFeedback(null);
  }

  function grade(): boolean {
    if (!step) return false;
    if (step.type === 'build') return built.join(' ') === step.tokens.join(' ');
    if (step.type === 'match') return matched.length === step.pairs.length;
    if (step.type === 'cloze') return selected === step.answer;
    return selected === step.answer;
  }

  function onCheck() {
    if (!canCheck || !step) return;
    const ok = grade();
    setAnswered((n) => n + 1);
    if (ok) {
      setCorrectCount((n) => n + 1);
      setFeedback({ ok: true, text: 'Nice!' });
    } else {
      const nextHearts = Math.max(0, hearts - 1);
      setHearts(nextHearts);
      store.setHearts(nextHearts);
      setFeedback({ ok: false, text: `Correct solution: ${solutionFor(step)}` });
      if (nextHearts === 0) setFailedOut(true);
    }
  }

  function finish(finalCorrect: number, finalAnswered: number, outOfHearts: boolean) {
    const accuracy = finalAnswered === 0 ? 0 : Math.round((finalCorrect / finalAnswered) * 100);
    const passed = !outOfHearts && accuracy >= store.mastery;
    const xpGain = finalCorrect * 10 + (passed ? 20 : 0);
    store.recordResult({ passed, xpGain });
    setDone(true);
  }

  function onContinue() {
    if (failedOut) {
      finish(correctCount, answered, true);
      return;
    }
    if (index + 1 >= total) {
      finish(correctCount, answered, false);
      return;
    }
    setIndex((n) => n + 1);
    resetStep();
  }

  if (done) {
    const accuracy = answered === 0 ? 0 : Math.round((correctCount / answered) * 100);
    const passed = !failedOut && accuracy >= store.mastery;
    const xpGain = correctCount * 10 + (passed ? 20 : 0);
    return (
      <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]} testID="lesson-complete">
        <View style={styles.complete}>
          <Image
            source={
              passed
                ? require('../assets/mascot/quokka-celebrate.png')
                : require('../assets/mascot/quokka-encourage.png')
            }
            style={styles.completeMascot}
          />
          <Text style={styles.completeTitle}>{passed ? 'Lesson complete!' : 'Keep going'}</Text>
          <Text style={styles.completeSub} testID="accuracy-value">
            Accuracy {accuracy}%
          </Text>
          <Text style={styles.completeSub} testID="xp-gained">
            +{xpGain} XP
          </Text>
          <Text style={styles.completeSub} testID="progress-complete">
            Progress 100%
          </Text>
          <Text style={[styles.gate, passed ? styles.pass : styles.retry]} testID="mastery-result">
            {passed ? `Passed the ${store.mastery}% mastery gate` : `Need ${store.mastery}% to pass`}
          </Text>
          <Chiclet
            testID="complete-continue"
            label={passed ? 'CONTINUE' : 'RETRY'}
            tone={passed ? 'green' : 'gold'}
            onPress={() => {
              if (passed) router.replace('/');
              else {
                setIndex(0);
                setHearts(5);
                store.setHearts(5);
                setCorrectCount(0);
                setAnswered(0);
                setDone(false);
                setFailedOut(false);
                resetStep();
              }
            }}
          />
        </View>
      </View>
    );
  }

  if (!step || !phrase) return null;

  const remaining = bank.filter((token, tokenIndex) => {
    const used = built.filter((item) => item === token).length;
    const seen = bank.slice(0, tokenIndex + 1).filter((item) => item === token).length;
    return seen > used;
  });

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]} testID="lesson-screen">
      <View style={styles.top}>
        <Pressable testID="lesson-close" accessibilityLabel="Close" onPress={() => router.back()} style={styles.close}>
          <Text style={styles.closeText}>✕</Text>
        </Pressable>
        <View style={styles.track}>
          <Animated.View
            testID="progress-bar"
            style={[
              styles.fill,
              {
                width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
              },
            ]}
          />
        </View>
        <Text style={styles.hearts} testID="lesson-hearts">
          ❤️ {hearts}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {index >= 10 ? <Text style={styles.masteryTag}>Mastery test</Text> : <Text style={styles.masteryTag}>Lesson 1</Text>}

        {(step.type === 'listen-pick' || step.type === 'recall') && (
          <View style={styles.promptRow}>
            <Image source={require('../assets/mascot/quokka-happy.png')} style={styles.mascot} />
            <View style={styles.speech}>
              <Text style={styles.prompt}>{step.type === 'listen-pick' ? step.prompt : 'Which phrase did you hear?'}</Text>
              {store.language === 'ja-JP' && step.type === 'listen-pick' ? (
                <Text style={styles.romaji}>{phrase.romaji}</Text>
              ) : null}
            </View>
          </View>
        )}

        {(step.type === 'listen-pick' || step.type === 'recall' || step.type === 'cloze') && (
          <AudioButtons lang={store.language} voice={store.voice} phraseId={step.phraseId} />
        )}

        {step.type === 'build' && (
          <>
            <Text style={styles.prompt}>{step.prompt}</Text>
            <View style={styles.tray} testID="sentence-tray">
              {built.length === 0 ? <Text style={styles.trayHint}>Tap the words to build the sentence</Text> : null}
              <View style={styles.wrap}>
                {built.map((token, tokenIndex) => (
                  <Pressable
                    key={`${token}-${tokenIndex}`}
                    testID={`tray-${tokenIndex}`}
                    onPress={() => setBuilt((prev) => prev.filter((_, i) => i !== tokenIndex))}
                    style={styles.tile}
                  >
                    <Text style={styles.tileText}>{token}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={styles.wrap}>
              {remaining.map((token, tokenIndex) => (
                <Pressable
                  key={`${token}-${tokenIndex}`}
                  testID={`bank-${token}`}
                  onPress={() => setBuilt((prev) => [...prev, token])}
                  style={styles.tile}
                >
                  <Text style={styles.tileText}>{token}</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

        {step.type === 'cloze' && (
          <>
            <Text style={styles.prompt}>Fill in the missing word</Text>
            <Text style={styles.cloze} testID="cloze-sentence">
              {step.before} <Text style={styles.blank}>{selected ?? '____'}</Text> {step.after}
            </Text>
            {store.language === 'ja-JP' ? <Text style={styles.romaji}>{phrase.romaji}</Text> : null}
          </>
        )}

        {step.type === 'match' && (
          <>
            <Text style={styles.prompt}>Match the pairs</Text>
            <View style={styles.matchRow}>
              <View style={styles.matchCol}>
                {matchLeft.map((left) => {
                  const locked = matched.includes(left);
                  return (
                    <Pressable
                      key={left}
                      testID={`match-left-${left}`}
                      disabled={locked || !!feedback}
                      onPress={() => setPickLeft(left)}
                      style={[styles.matchCell, pickLeft === left && styles.matchOn, locked && styles.matchLocked]}
                    >
                      <Text style={styles.matchText}>{left}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <View style={styles.matchCol}>
                {matchRight.map((right) => {
                  const pair = step.pairs.find((item) => item.right === right);
                  const locked = pair ? matched.includes(pair.left) : false;
                  return (
                    <Pressable
                      key={right}
                      testID={`match-right-${right}`}
                      disabled={locked || !!feedback}
                      onPress={() => {
                        if (!pickLeft || !pair) return;
                        if (pair.left === pickLeft) {
                          setMatched((prev) => [...prev, pickLeft]);
                          playClip(store.language, store.voice, pair.phraseId, 1).catch(() => undefined);
                        }
                        setPickLeft(null);
                      }}
                      style={[styles.matchCell, locked && styles.matchLocked]}
                    >
                      <Text style={styles.matchText}>{right}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </>
        )}

        {(step.type === 'listen-pick' || step.type === 'recall' || step.type === 'cloze') && (
          <View style={styles.choices}>
            {choiceOrder.map((choice, choiceIndex) => (
              <Chiclet
                key={choice}
                testID={`choice-${choiceIndex}`}
                label={choice}
                tone={selected === choice ? 'selected' : 'white'}
                onPress={() => setSelected(choice)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {!feedback ? (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Chiclet
            testID="check-button"
            label="CHECK"
            tone={canCheck ? 'green' : 'gray'}
            disabled={!canCheck}
            onPress={onCheck}
          />
        </View>
      ) : (
        <Animated.View
          testID="feedback-banner"
          style={[
            styles.banner,
            {
              backgroundColor: feedback.ok ? colors.greenSoft : colors.redSoft,
              paddingBottom: Math.max(insets.bottom, 16),
              transform: [{ translateY: banner }],
            },
          ]}
        >
          <Text style={[styles.bannerText, { color: feedback.ok ? '#2B6B00' : '#9B1C1C' }]}>{feedback.text}</Text>
          <Chiclet
            testID="continue-button"
            label="CONTINUE"
            tone={feedback.ok ? 'green' : 'red'}
            onPress={onContinue}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  top: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  close: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 20, color: colors.muted, fontFamily: 'Nunito_800ExtraBold' },
  track: {
    flex: 1,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.gray,
    overflow: 'hidden',
  },
  fill: { height: 16, backgroundColor: colors.green, borderRadius: 8 },
  hearts: { fontFamily: 'Nunito_800ExtraBold', color: colors.red, fontSize: 16, minWidth: 48, textAlign: 'right' },
  body: { padding: 16, paddingBottom: 140, gap: 16 },
  masteryTag: { fontFamily: 'Nunito_800ExtraBold', color: colors.muted, fontSize: 13, textTransform: 'uppercase' },
  promptRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mascot: { width: 84, height: 84 },
  speech: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    padding: 12,
  },
  prompt: { fontFamily: 'Nunito_800ExtraBold', fontSize: 20, color: colors.ink, lineHeight: 26 },
  romaji: { fontFamily: 'Nunito_700Bold', fontSize: 14, color: colors.muted, marginTop: 4 },
  choices: { gap: 8 },
  tray: {
    minHeight: 88,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.white,
    padding: 12,
  },
  trayHint: { fontFamily: 'Nunito_700Bold', color: colors.grayText, fontSize: 14 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: {
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.line,
    borderBottomWidth: 4,
    borderBottomColor: '#D0D5DD',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tileText: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, color: colors.ink },
  cloze: { fontFamily: 'Nunito_800ExtraBold', fontSize: 22, color: colors.ink, lineHeight: 32 },
  blank: { color: colors.blue, textDecorationLine: 'underline' },
  matchRow: { flexDirection: 'row', gap: 8 },
  matchCol: { flex: 1, gap: 8 },
  matchCell: {
    minHeight: 64,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.line,
    borderBottomWidth: 4,
    borderBottomColor: '#D0D5DD',
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  matchOn: { borderColor: colors.blue, backgroundColor: colors.blueSoft },
  matchLocked: { borderColor: colors.green, backgroundColor: colors.greenSoft, borderBottomColor: colors.greenShadow },
  matchText: { fontFamily: 'Nunito_800ExtraBold', fontSize: 14, color: colors.ink, textAlign: 'center' },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    backgroundColor: colors.bg,
  },
  banner: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    gap: 12,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  bannerText: { fontFamily: 'Nunito_800ExtraBold', fontSize: 18, lineHeight: 24 },
  complete: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 12 },
  completeMascot: { width: 180, height: 180 },
  completeTitle: { fontFamily: 'Nunito_800ExtraBold', fontSize: 28, color: colors.ink, textAlign: 'center' },
  completeSub: { fontFamily: 'Nunito_800ExtraBold', fontSize: 18, color: colors.ink },
  gate: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, textAlign: 'center', marginBottom: 8 },
  pass: { color: colors.greenShadow },
  retry: { color: colors.red },
});
