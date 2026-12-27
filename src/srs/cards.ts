import type { LanguageId, LessonRecord, Phrase } from '../data/types';
import { isDue, type SrsState } from './sm2';

export const DUE_CAP = 20;

const KANJI = /[\u4E00-\u9FFF]/;

export type FlashCard = {
  id: string;
  lang: LanguageId;
  level: number;
  lesson: number;
  target: string;
  en: string;
  romaji?: string;
  lemma?: string;
};

export type LessonProgressMap = Record<string, { passed?: boolean; completedAt?: string } | undefined>;

function usable(phrase: Phrase, lang: LanguageId): boolean {
  const target = phrase.target?.trim() ?? '';
  const en = phrase.en?.trim() ?? '';
  if (!target || !en) return false;
  if (lang === 'ja-JP' && (KANJI.test(target) || KANJI.test(phrase.romaji ?? '') || KANJI.test(en))) return false;
  return true;
}

function dedupeKey(phrase: Phrase): string {
  return `${phrase.target.trim().toLowerCase()}|${phrase.en.trim().toLowerCase()}`;
}

export function cardsFromLesson(lang: LanguageId, level: number, lesson: LessonRecord): FlashCard[] {
  if (lesson.kind === 'soon') return [];
  const seen = new Set<string>();
  const cards: FlashCard[] = [];
  for (const phrase of [...lesson.items, ...lesson.reading]) {
    if (!usable(phrase, lang)) continue;
    const key = dedupeKey(phrase);
    if (seen.has(key)) continue;
    seen.add(key);
    cards.push({
      id: phrase.id,
      lang,
      level,
      lesson: lesson.n,
      target: phrase.target.trim(),
      en: phrase.en.trim(),
      romaji: phrase.romaji?.trim() || undefined,
    });
  }
  return cards;
}

export function lessonKey(lang: LanguageId, level: number, lesson: number): string {
  return `${lang}:${level}:${lesson}`;
}

export function studiedLessonKeys(
  lang: LanguageId,
  lessons: { level: number; lesson: LessonRecord; cards: FlashCard[] }[],
  progress: LessonProgressMap,
  srs: Record<string, SrsState>,
): Set<string> {
  const studied = new Set<string>();
  for (const entry of lessons) {
    const key = lessonKey(lang, entry.level, entry.lesson.n);
    if (progress[key]?.completedAt || progress[key]?.passed) {
      studied.add(key);
      continue;
    }
    if (entry.cards.some((card) => srs[card.id])) studied.add(key);
  }
  return studied;
}

export function dueQueue(
  cards: FlashCard[],
  studied: Set<string>,
  srs: Record<string, SrsState>,
  now = new Date(),
  cap = DUE_CAP,
): FlashCard[] {
  const due = cards.filter((card) => studied.has(lessonKey(card.lang, card.level, card.lesson)) && isDue(srs[card.id], now));
  due.sort((a, b) => {
    const aState = srs[a.id];
    const bState = srs[b.id];
    const aNew = aState ? 1 : 0;
    const bNew = bState ? 1 : 0;
    if (aNew !== bNew) return aNew - bNew;
    const aDue = aState ? Date.parse(aState.due) : 0;
    const bDue = bState ? Date.parse(bState.due) : 0;
    if (aDue !== bDue) return aDue - bDue;
    return a.id.localeCompare(b.id);
  });
  return due.slice(0, cap);
}
