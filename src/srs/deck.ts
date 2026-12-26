import { languageMeta, lessonFor, lessonsFor } from '../data';
import type { LanguageId } from '../data/types';
import { cardsFromLesson, dueQueue, studiedLessonKeys, type FlashCard, type LessonProgressMap } from './cards';
import type { SrsState } from './sm2';

export type { FlashCard } from './cards';
export { DUE_CAP, cardsFromLesson, dueQueue, lessonKey, studiedLessonKeys } from './cards';

export type DeckLesson = {
  level: number;
  n: number;
  kind: string;
  focus: string;
  count: number;
};

function languageLessons(lang: LanguageId) {
  const rows: { level: number; lesson: ReturnType<typeof lessonsFor>[number]; cards: FlashCard[] }[] = [];
  for (const level of languageMeta(lang).levels) {
    for (const lesson of lessonsFor(lang, level)) {
      rows.push({ level, lesson, cards: cardsFromLesson(lang, level, lesson) });
    }
  }
  return rows;
}

export function cardsForLanguage(lang: LanguageId): FlashCard[] {
  return languageLessons(lang).flatMap((row) => row.cards);
}

export function cardsForLesson(lang: LanguageId, level: number, n: number): FlashCard[] {
  const lesson = lessonFor(lang, level, n);
  if (!lesson) return [];
  return cardsFromLesson(lang, level, lesson);
}

export function deckLessons(lang: LanguageId, level: number): DeckLesson[] {
  return lessonsFor(lang, level)
    .map((lesson) => ({
      level,
      n: lesson.n,
      kind: lesson.kind,
      focus: lesson.focus,
      count: cardsFromLesson(lang, level, lesson).length,
    }))
    .filter((lesson) => lesson.count > 0);
}

export function dueForLanguage(
  lang: LanguageId,
  progress: LessonProgressMap,
  srs: Record<string, SrsState>,
  now = new Date(),
): FlashCard[] {
  const rows = languageLessons(lang);
  const studied = studiedLessonKeys(lang, rows, progress, srs);
  return dueQueue(
    rows.flatMap((row) => row.cards),
    studied,
    srs,
    now,
  );
}

export function studiedCount(lang: LanguageId, progress: LessonProgressMap, srs: Record<string, SrsState>): number {
  return studiedLessonKeys(lang, languageLessons(lang), progress, srs).size;
}
