import { LANGUAGES, lessonFor } from '../data';
import { allBridgeLessons, bridgeProgressKey } from '../data/books/catalog';
import type { FlashCard } from '../srs/cards';
import { summarizeProgress, type ProgressSummary } from './stats';

export function collectProgressStats(input: {
  progress: Record<string, { passed?: boolean } | undefined>;
  srs: Record<string, unknown>;
  knownLemmas: Record<string, boolean>;
  bookCards: FlashCard[];
  bookProgress: Record<string, { chapterId: string } | undefined>;
  streak: number;
  bestStreak: number;
}): ProgressSummary {
  const lessonWords: Record<string, string[]> = {};
  for (const lang of LANGUAGES) {
    for (const level of lang.levels) {
      for (let n = 1; n <= 40; n += 1) {
        const lesson = lessonFor(lang.id, level, n);
        if (!lesson) continue;
        lessonWords[`${lang.id}:${level}:${n}`] = [...lesson.items, ...lesson.reading].map((item) => item.target);
      }
    }
  }
  const bridgeWords: Record<string, string[]> = {};
  for (const lesson of allBridgeLessons()) {
    bridgeWords[bridgeProgressKey(lesson.id)] = lesson.lemmas.length ? lesson.lemmas : lesson.items.map((item) => item.target);
  }
  const reviewedTargets = input.bookCards.filter((card) => input.srs[card.id]).map((card) => card.lemma || card.target);
  return summarizeProgress({
    progress: input.progress,
    lessonWords,
    bridgeWords,
    reviewedTargets,
    knownLemmas: input.knownLemmas,
    bookCards: input.bookCards,
    bookProgress: input.bookProgress,
    streak: input.streak,
    bestStreak: input.bestStreak,
  });
}
