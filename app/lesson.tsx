import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { playClip } from '../src/audio/player';
import { AudioButtons } from '../src/components/AudioButtons';
import { Chiclet } from '../src/components/Chiclet';
import { ScriptToggle } from '../src/components/ScriptToggle';
import { SpeakCheck } from '../src/components/SpeakCheck';
import { clampLevel, phraseIn, progressKey, shuffle } from '../src/data';
import { bridgeLesson, bridgeProgressKey } from '../src/data/books/catalog';
import { buildDrills } from '../src/data/drills';
import { chipLabel, findPhrase, japaneseChips, scriptLabel } from '../src/data/script';
import type { Drill } from '../src/data/types';
import { useStore } from '../src/state/store';
import { colors, radius } from '../src/theme';

function solutionFor(step: Drill): string {
  if (step.type === 'build') return step.tokens.join(step.joiner);
  if (step.type === 'match') return step.pairs.map((pair) => `${pair.left} = ${pair.right}`).join(' · ');
  if (step.type === 'cloze') return `${step.before} ${step.answer} ${step.after}`.replace(/\s+/g, ' ').trim();
  if (step.type === 'speak') return '';
  return step.answer;
}

function answerFor(step: Drill | undefined): string {
  if (!step) return '';
  if (step.type === 'speak') return 'speak';
  if (step.type === 'cloze' || step.type === 'listen-pick' || step.type === 'recall' || step.type === 'read') return step.answer;
  return solutionFor(step);
}

export default function LessonScreen() {
  const store = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ level?: string; n?: string; bridge?: string }>();
  const bridge = params.bridge ? bridgeLesson(String(params.bridge)) : null;
  const level = clampLevel(store.language, Number(params.level ?? store.level) || store.level);
  const lessonNumber = Number(params.n ?? 1) || 1;
  const builtLesson = useMemo(
    () => buildDrills(store.language, level, lessonNumber, bridge && bridge.language === store.language ? bridge : null),
    [bridge, store.language, level, lessonNumber],
  );
  const exitHref = bridge ? `/book?id=${bridge.bookId}&view=prep` : '/';
  const steps = useMemo(() => {
    const all = builtLesson?.steps ?? [];
    return store.quietMode ? all.filter((step) => step.type !== 'speak') : all;
  }, [builtLesson, store.quietMode]);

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
  const recorded = useRef(false);

  const lesson = builtLesson?.lesson ?? null;
  const step = steps[index];
  const phrase = lesson && step ? phraseIn(lesson, step.type === 'match' ? step.pairs[0].phraseId : step.phraseId) : null;
  const total = steps.length;
  const progressValue = done ? 1 : total === 0 ? 0 : index / total;

  useEffect(() => {
    const host = globalThis as typeof globalThis & { __opbLesson?: Record<string, unknown> | null };
    host.__opbLesson = step && !done
      ? {
          type: step.type,
          answer: answerFor(step),
          choices: step.type === 'listen-pick' || step.type === 'recall' || step.type === 'cloze' || step.type === 'read' ? step.choices : [],
          tokens: step.type === 'build' ? step.tokens : [],
          joiner: step.type === 'build' ? step.joiner : ' ',
          pairs: step.type === 'match' ? step.pairs : [],
          phrase: phrase?.target ?? '',
        }
      : null;
  }, [done, phrase, step]);

  useEffect(() => {
    if (!step || !phrase || done) return;
    if (step.type === 'listen-pick' || step.type === 'recall' || step.type === 'cloze' || step.type === 'read') {
      playClip(store.language, store.voice, step.phraseId, 1, phrase.target).catch(() => undefined);
    }
  }, [done, phrase, step, store.language, store.voice]);

  const bank = useMemo(() => {
    if (!step || step.type !== 'build') return [];
    return shuffle([...step.tokens, ...step.extras], index + 11);
  }, [index, step]);

  const choiceOrder = useMemo(() => {
    if (!step || step.type === 'build' || step.type === 'match' || step.type === 'speak') return [];
    return step.choices;
  }, [step]);

  const matchLeft = useMemo(() => {
    if (!step || step.type !== 'match') return [];
    return shuffle(step.pairs.map((pair) => pair.left), index + 5);
  }, [index, step]);

  const matchRight = useMemo(() => {
    if (!step || step.type !== 'match') return [];
    return shuffle(step.pairs.map((pair) => pair.right), index + 9);
  }, [index, step]);

  const canCheck = (() => {
    if (!step || feedback || step.type === 'speak') return false;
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
    if (step.type === 'build') return built.join(step.joiner) === step.tokens.join(step.joiner);
    if (step.type === 'match') return matched.length === step.pairs.length;
    if (step.type === 'speak') return true;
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
      setFeedback({ ok: false, text: `Correct solution: ${visibleSolution(step)}` });
      if (nextHearts === 0) setFailedOut(true);
    }
  }

  function finish(finalCorrect: number, finalAnswered: number, outOfHearts: boolean) {
    if (recorded.current || !lesson) return;
    recorded.current = true;
    const accuracy = finalAnswered === 0 ? 0 : Math.round((finalCorrect / finalAnswered) * 100);
    const passed = !outOfHearts && accuracy >= store.mastery;
    const xpGain = finalCorrect * 10 + (passed ? 20 : 0);
    store.recordLesson({
      key: bridge ? bridgeProgressKey(bridge.id) : progressKey(store.language, level, lesson.n),
      accuracy,
      passed,
      xpGain,
    });
    if (bridge && passed) store.learnLemmas(bridge.language, bridge.lemmas);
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

  function onSpeakDone(result: { skipped: boolean; ok: boolean }) {
    if (!result.skipped) {
      setAnswered((n) => n + 1);
      if (result.ok) setCorrectCount((n) => n + 1);
    }
    setFeedback({ ok: result.ok, text: result.skipped ? 'Mic skipped' : result.ok ? 'Nice!' : 'Keep practicing the sound.' });
  }

  if (params.bridge && (!bridge || bridge.language !== store.language)) {
    return (
      <View style={[styles.screen, styles.complete, { paddingTop: insets.top }]} testID="lesson-unavailable">
        <Text style={styles.completeTitle}>Bridge lesson unavailable</Text>
        <Text style={styles.completeSub}>This prep lesson belongs to another language.</Text>
        <Chiclet testID="complete-continue" label="BACK" tone="green" onPress={() => router.replace('/books')} />
      </View>
    );
  }

  if (!lesson || steps.length === 0) {
    return (
      <View style={[styles.screen, styles.complete, { paddingTop: insets.top }]} testID="lesson-unavailable">
        <Image source={require('../assets/mascot/quokka-encourage.png')} style={styles.completeMascot} />
        <Text style={styles.completeTitle}>Coming Soon</Text>
        <Text style={styles.completeSub}>No verified transcript is loaded for this lesson yet.</Text>
        <Chiclet testID="complete-continue" label="BACK" tone="green" onPress={() => router.replace(exitHref)} />
      </View>
    );
  }

  if (done) {
    const accuracy = answered === 0 ? 100 : Math.round((correctCount / answered) * 100);
    const passed = !failedOut && accuracy >= store.mastery;
    const xpGain = correctCount * 10 + (passed ? 20 : 0);
    return (
      <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]} testID="lesson-complete">
        <View style={styles.complete}>
          <Image
            source={passed ? require('../assets/mascot/quokka-celebrate.png') : require('../assets/mascot/quokka-encourage.png')}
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
              if (passed) router.replace(exitHref);
              else {
                recorded.current = false;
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

  const showGlossPrompt = step.type === 'listen-pick' && step.answer !== phrase.target;
  const pool = [...lesson.items, ...lesson.reading];

  function displayChoice(choice: string): string {
    if (store.language !== 'ja-JP') return choice;
    const found = findPhrase(pool, choice);
    if (found && (choice === found.target || choice === found.romaji)) {
      return scriptLabel(found.target, found.romaji, store.scriptMode);
    }
    return choice;
  }

  const chipMap = new Map<string, { id: string; kana: string; romaji: string }>();
  if (store.language === 'ja-JP') {
    for (const item of pool) {
      for (const chip of japaneseChips(item)) chipMap.set(chip.id, chip);
    }
  }

  function displayChip(id: string): string {
    const chip = chipMap.get(id);
    if (!chip) return id;
    return chipLabel(chip, store.scriptMode);
  }

  const phraseChips = store.language === 'ja-JP' ? japaneseChips(phrase) : [];

  function visibleSolution(current: Drill): string {
    if (store.language !== 'ja-JP') return solutionFor(current);
    if (current.type === 'build') return current.tokens.map((token) => displayChip(token).replace('\n', ' ')).join(' ');
    if (current.type === 'cloze') return displayChip(current.answer).replace('\n', ' ');
    if (current.type === 'match') {
      return current.pairs
        .map((pair) => `${scriptLabel(pair.left, findPhrase(pool, pair.left)?.romaji, store.scriptMode).replace('\n', ' ')} = ${pair.right}`)
        .join(' · ');
    }
    if (current.type === 'speak') return '';
    const found = findPhrase(pool, current.answer);
    if (found) return scriptLabel(found.target, found.romaji, store.scriptMode).replace('\n', ' ');
    return current.answer;
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]} testID="lesson-screen">
      <View style={styles.top}>
        <Pressable testID="lesson-close" accessibilityLabel="Close" onPress={() => router.replace(exitHref)} style={styles.close}>
          <Text style={styles.closeText}>✕</Text>
        </Pressable>
        <View style={styles.track}>
          <View testID="progress-bar" style={[styles.fill, { width: `${Math.round(progressValue * 100)}%` }]} />
        </View>
        <Text style={styles.hearts} testID="lesson-hearts">
          ❤️ {hearts}
        </Text>
      </View>
      {store.language === 'ja-JP' ? (
        <View style={styles.scriptRow}>
          <ScriptToggle />
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.masteryTag} testID="lesson-kind-badge">
          {bridge ? `Book Prep · Lesson ${lesson.n}` : lesson.kind === 'reading' ? 'Reading & Listening' : `Level ${level} · Lesson ${lesson.n}`}
        </Text>

        {(step.type === 'listen-pick' || step.type === 'recall' || step.type === 'read') && (
          <View style={styles.promptRow}>
            <Image source={require('../assets/mascot/quokka-happy.png')} style={styles.mascot} />
            <View style={styles.speech}>
              <Text style={styles.prompt}>
                {step.type === 'listen-pick'
                  ? step.prompt
                  : step.type === 'read'
                    ? 'Read this line, then choose the match.'
                    : 'Which phrase did you hear?'}
              </Text>
              {step.type === 'read' ? (
                <Text style={styles.readLine} testID="reading-line">
                  {store.language === 'ja-JP' ? scriptLabel(phrase.target, phrase.romaji, store.scriptMode) : phrase.target}
                </Text>
              ) : null}
              {store.language === 'ja-JP' && step.type !== 'read' && showGlossPrompt ? (
                <Text style={styles.romaji} testID="lesson-script-line">
                  {scriptLabel(phrase.target, phrase.romaji, store.scriptMode)}
                </Text>
              ) : null}
            </View>
          </View>
        )}

        {(step.type === 'listen-pick' || step.type === 'recall' || step.type === 'cloze' || step.type === 'read') && (
          <AudioButtons lang={store.language} voice={store.voice} phraseId={step.phraseId} text={phrase.target} />
        )}

        {step.type === 'speak' && (
          <SpeakCheck lang={store.language} voice={store.voice} phrase={phrase} scriptMode={store.scriptMode} onDone={onSpeakDone} />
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
                    <Text style={styles.tileText}>{displayChip(token)}</Text>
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
                  <Text style={styles.tileText}>{displayChip(token)}</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

        {step.type === 'cloze' && (
          <>
            <Text style={styles.prompt}>Fill in the missing word</Text>
            <Text style={styles.cloze} testID="cloze-sentence">
              {phraseChips.length > 1
                ? `${phraseChips
                    .slice(0, Math.max(0, phraseChips.findIndex((chip) => chip.id === step.answer)))
                    .map((chip) => chipLabel(chip, store.scriptMode))
                    .join(' ')} `
                : `${step.before} `}
              <Text style={styles.blank}>{selected ? displayChip(selected) : '____'}</Text>
              {phraseChips.length > 1
                ? ` ${phraseChips
                    .slice(phraseChips.findIndex((chip) => chip.id === step.answer) + 1)
                    .map((chip) => chipLabel(chip, store.scriptMode))
                    .join(' ')}`
                : ` ${step.after}`}
            </Text>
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
                      <Text style={styles.matchText}>{displayChoice(left)}</Text>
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
                          const matchedPhrase = phraseIn(lesson, pair.phraseId);
                          playClip(store.language, store.voice, pair.phraseId, 1, matchedPhrase.target).catch(() => undefined);
                        }
                        setPickLeft(null);
                      }}
                      style={[styles.matchCell, locked && styles.matchLocked]}
                    >
                      <Text style={styles.matchText}>
                        {store.language === 'ja-JP' && findPhrase(pool, right)?.romaji === right
                          ? scriptLabel(findPhrase(pool, right)!.target, right, store.scriptMode)
                          : right}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </>
        )}

        {(step.type === 'listen-pick' || step.type === 'recall' || step.type === 'cloze' || step.type === 'read') && (
          <View style={styles.choices}>
            {choiceOrder.map((choice, choiceIndex) => (
              <Chiclet
                key={`${choice}-${choiceIndex}`}
                testID={`choice-${choiceIndex}`}
                label={step.type === 'cloze' && store.language === 'ja-JP' ? displayChip(choice) : displayChoice(choice)}
                tone={selected === choice ? 'selected' : 'white'}
                onPress={() => setSelected(choice)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {step.type !== 'speak' && !feedback ? (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Chiclet testID="check-button" label="CHECK" tone={canCheck ? 'green' : 'gray'} disabled={!canCheck} onPress={onCheck} />
        </View>
      ) : null}

      {feedback ? (
        <View
          testID="feedback-banner"
          style={[
            styles.banner,
            {
              backgroundColor: feedback.ok ? colors.greenSoft : colors.redSoft,
              paddingBottom: Math.max(insets.bottom, 16),
            },
          ]}
        >
          <Text style={[styles.bannerText, { color: feedback.ok ? '#2B6B00' : '#9B1C1C' }]}>{feedback.text}</Text>
          <Chiclet testID="continue-button" label="CONTINUE" tone={feedback.ok ? 'green' : 'red'} onPress={onContinue} />
        </View>
      ) : null}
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
  track: { flex: 1, height: 16, borderRadius: 8, backgroundColor: colors.gray, overflow: 'hidden' },
  fill: { height: 16, backgroundColor: colors.green, borderRadius: 8 },
  hearts: { fontFamily: 'Nunito_800ExtraBold', color: colors.red, fontSize: 16, minWidth: 48, textAlign: 'right' },
  scriptRow: { paddingHorizontal: 16, paddingBottom: 4, alignItems: 'flex-end' },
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
  readLine: { fontFamily: 'Nunito_800ExtraBold', fontSize: 22, color: colors.ink, marginTop: 8, lineHeight: 30 },
  romaji: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, color: colors.ink, marginTop: 6, lineHeight: 22 },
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
  completeSub: { fontFamily: 'Nunito_800ExtraBold', fontSize: 18, color: colors.ink, textAlign: 'center' },
  gate: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, textAlign: 'center', marginBottom: 8 },
  pass: { color: colors.greenShadow },
  retry: { color: colors.red },
});
