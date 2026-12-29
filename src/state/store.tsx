import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { clampLevel, LANGUAGES } from '../data';
import type { LanguageId, MasteryGate, ScriptMode, VoiceId } from '../data/types';
import { schedule, type Grade, type SrsState } from '../srs/sm2';
import type { FlashCard } from '../srs/cards';
import { lemmaKey } from '../books/text';
import { upsertBookCard } from '../books/deck';
import type { HighlightMode, ReaderFont, ReaderScript, ReadingPosition } from '../books/types';

export type FlashDirection = 'target-en' | 'en-target';

const KEY = 'opb-state-v2';

export type LessonProgress = {
  bestAccuracy: number;
  passed: boolean;
  completedAt: string;
};

export type AppState = {
  language: LanguageId;
  level: number;
  voice: VoiceId;
  mastery: MasteryGate;
  freeBrowse: boolean;
  quietMode: boolean;
  scriptMode: ScriptMode;
  kanaMarks: Record<string, 'practice' | 'got'>;
  kanaSets: Record<string, boolean>;
  xp: number;
  streak: number;
  hearts: number;
  lastStudyDay: string | null;
  weekId: string;
  weekLessons: number;
  progress: Record<string, LessonProgress>;
  srs: Record<string, SrsState>;
  flashDirection: FlashDirection;
  knownLemmas: Record<string, boolean>;
  bookCards: FlashCard[];
  bookProgress: Record<string, ReadingPosition>;
  highlightMode: HighlightMode;
  readerScript: ReaderScript;
  readerFont: ReaderFont;
  showTranslations: boolean;
  trialStartedAt: string | null;
  bestStreak: number;
  lifetimeUnlocked: boolean;
};

function weekIdFor(date = new Date()): string {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

function dayId(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

const DEFAULTS: AppState = {
  language: 'pt-PT',
  level: 1,
  voice: 'female',
  mastery: 90,
  freeBrowse: false,
  quietMode: false,
  scriptMode: 'both',
  kanaMarks: {},
  kanaSets: {},
  xp: 0,
  streak: 0,
  hearts: 5,
  lastStudyDay: null,
  weekId: weekIdFor(),
  weekLessons: 0,
  progress: {},
  srs: {},
  flashDirection: 'target-en',
  knownLemmas: {},
  bookCards: [],
  bookProgress: {},
  highlightMode: 'new',
  readerScript: 'furigana',
  readerFont: 'm',
  showTranslations: false,
  trialStartedAt: null,
  bestStreak: 0,
  lifetimeUnlocked: false,
};

type Store = AppState & {
  ready: boolean;
  setLanguage: (language: LanguageId) => void;
  setLevel: (level: number) => void;
  setVoice: (voice: VoiceId) => void;
  setMastery: (mastery: MasteryGate) => void;
  setFreeBrowse: (freeBrowse: boolean) => void;
  setQuietMode: (quietMode: boolean) => void;
  setScriptMode: (scriptMode: ScriptMode) => void;
  markKana: (id: string, mark: 'practice' | 'got') => void;
  markKanaSet: (id: string) => void;
  setHearts: (hearts: number) => void;
  recordLesson: (input: { key: string; accuracy: number; passed: boolean; xpGain: number }) => void;
  gradeCard: (id: string, grade: Grade) => void;
  setFlashDirection: (flashDirection: FlashDirection) => void;
  markLemma: (lang: LanguageId, lemma: string, known: boolean) => void;
  learnLemmas: (lang: LanguageId, lemmas: string[]) => void;
  addBookCard: (card: FlashCard) => void;
  setBookProgress: (bookId: string, position: ReadingPosition) => void;
  setHighlightMode: (highlightMode: HighlightMode) => void;
  setReaderScript: (readerScript: ReaderScript) => void;
  setReaderFont: (readerFont: ReaderFont) => void;
  setShowTranslations: (showTranslations: boolean) => void;
  startTrial: (trialStartedAt: string) => void;
  setLifetimeUnlocked: (lifetimeUnlocked: boolean) => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!alive || !raw) return;
        const parsed = JSON.parse(raw) as Partial<AppState>;
        const language = LANGUAGES.some((item) => item.id === parsed.language) ? (parsed.language as LanguageId) : DEFAULTS.language;
        const currentWeek = weekIdFor();
        setState({
          ...DEFAULTS,
          ...parsed,
          language,
          level: clampLevel(language, parsed.level ?? 1),
          weekId: currentWeek,
          weekLessons: parsed.weekId === currentWeek ? parsed.weekLessons ?? 0 : 0,
          scriptMode: parsed.scriptMode === 'romaji' || parsed.scriptMode === 'kana' || parsed.scriptMode === 'both' ? parsed.scriptMode : 'both',
          kanaMarks: parsed.kanaMarks ?? {},
          kanaSets: parsed.kanaSets ?? {},
          progress: parsed.progress ?? {},
          srs: parsed.srs ?? {},
          flashDirection: parsed.flashDirection === 'en-target' ? 'en-target' : 'target-en',
          knownLemmas: parsed.knownLemmas ?? {},
          bookCards: Array.isArray(parsed.bookCards) ? parsed.bookCards : [],
          bookProgress: parsed.bookProgress ?? {},
          highlightMode: parsed.highlightMode === 'all' || parsed.highlightMode === 'clean' ? parsed.highlightMode : 'new',
          readerScript:
            parsed.readerScript === 'romaji' || parsed.readerScript === 'kana' || parsed.readerScript === 'both' || parsed.readerScript === 'furigana'
              ? parsed.readerScript
              : 'furigana',
          readerFont: parsed.readerFont === 's' || parsed.readerFont === 'l' ? parsed.readerFont : 'm',
          showTranslations: Boolean(parsed.showTranslations),
          trialStartedAt: typeof parsed.trialStartedAt === 'string' ? parsed.trialStartedAt : null,
          bestStreak: Math.max(parsed.bestStreak ?? 0, parsed.streak ?? 0),
          lifetimeUnlocked: Boolean(parsed.lifetimeUnlocked),
        });
      })
      .catch(() => undefined)
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => undefined);
  }, [ready, state]);

  const value = useMemo<Store>(
    () => ({
      ...state,
      ready,
      setLanguage: (language) =>
        setState((prev) => ({ ...prev, language, level: clampLevel(language, prev.level) })),
      setLevel: (level) => setState((prev) => ({ ...prev, level: clampLevel(prev.language, level) })),
      setVoice: (voice) => setState((prev) => ({ ...prev, voice })),
      setMastery: (mastery) => setState((prev) => ({ ...prev, mastery })),
      setFreeBrowse: (freeBrowse) => setState((prev) => ({ ...prev, freeBrowse })),
      setQuietMode: (quietMode) => setState((prev) => ({ ...prev, quietMode })),
      setScriptMode: (scriptMode) => setState((prev) => ({ ...prev, scriptMode })),
      markKana: (id, mark) => setState((prev) => ({ ...prev, kanaMarks: { ...prev.kanaMarks, [id]: mark } })),
      markKanaSet: (id) => setState((prev) => ({ ...prev, kanaSets: { ...prev.kanaSets, [id]: true } })),
      setHearts: (hearts) => setState((prev) => ({ ...prev, hearts })),
      gradeCard: (id, grade) =>
        setState((prev) => {
          const next = schedule(prev.srs[id] ?? null, grade);
          const card = prev.bookCards.find((item) => item.id === id);
          const knownLemmas = { ...prev.knownLemmas };
          if (card && (grade === 'good' || grade === 'easy') && next.repetitions >= 1) {
            knownLemmas[lemmaKey(card.lang, card.lemma || card.target)] = true;
          }
          return { ...prev, srs: { ...prev.srs, [id]: next }, knownLemmas };
        }),
      setFlashDirection: (flashDirection) => setState((prev) => ({ ...prev, flashDirection })),
      markLemma: (lang, lemma, known) =>
        setState((prev) => ({
          ...prev,
          knownLemmas: { ...prev.knownLemmas, [lemmaKey(lang, lemma)]: known },
        })),
      learnLemmas: (lang, lemmas) =>
        setState((prev) => {
          const next = { ...prev.knownLemmas };
          for (const lemma of lemmas) next[lemmaKey(lang, lemma)] = true;
          return { ...prev, knownLemmas: next };
        }),
      addBookCard: (card) =>
        setState((prev) => {
          const bookCards = upsertBookCard(prev.bookCards, card);
          if (bookCards === prev.bookCards) return prev;
          return { ...prev, bookCards };
        }),
      setBookProgress: (bookId, position) =>
        setState((prev) => ({ ...prev, bookProgress: { ...prev.bookProgress, [bookId]: position } })),
      setHighlightMode: (highlightMode) => setState((prev) => ({ ...prev, highlightMode })),
      setReaderScript: (readerScript) => setState((prev) => ({ ...prev, readerScript })),
      setReaderFont: (readerFont) => setState((prev) => ({ ...prev, readerFont })),
      setShowTranslations: (showTranslations) => setState((prev) => ({ ...prev, showTranslations })),
      startTrial: (trialStartedAt) =>
        setState((prev) => {
          const next = Date.parse(trialStartedAt);
          const current = prev.trialStartedAt ? Date.parse(prev.trialStartedAt) : NaN;
          if (!Number.isFinite(next)) return prev;
          if (Number.isFinite(current) && current <= next) return prev;
          return { ...prev, trialStartedAt: new Date(next).toISOString() };
        }),
      setLifetimeUnlocked: (lifetimeUnlocked) => setState((prev) => ({ ...prev, lifetimeUnlocked })),
      recordLesson: ({ key, accuracy, passed, xpGain }) =>
        setState((prev) => {
          const previous = prev.progress[key];
          const today = dayId();
          const yesterday = dayId(new Date(Date.now() - 86400000));
          let streak = prev.streak;
          if (passed && prev.lastStudyDay !== today) {
            streak = prev.lastStudyDay === yesterday ? prev.streak + 1 : 1;
          }
          const currentWeek = weekIdFor();
          const weekLessons = (prev.weekId === currentWeek ? prev.weekLessons : 0) + (passed ? 1 : 0);
          return {
            ...prev,
            xp: prev.xp + xpGain,
            streak,
            bestStreak: Math.max(prev.bestStreak, streak),
            hearts: 5,
            lastStudyDay: passed ? today : prev.lastStudyDay,
            weekId: currentWeek,
            weekLessons,
            progress: {
              ...prev.progress,
              [key]: {
                bestAccuracy: Math.max(previous?.bestAccuracy ?? 0, accuracy),
                passed: Boolean(previous?.passed || passed),
                completedAt: new Date().toISOString(),
              },
            },
          };
        }),
    }),
    [ready, state],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const value = useContext(Ctx);
  if (!value) throw new Error('Store missing');
  return value;
}
