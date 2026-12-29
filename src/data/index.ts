import curriculumJson from './curriculum.json';
import curriculumItDeJson from './curriculum-it-de.json';
import soundsJson from './sounds.json';
import soundsItDeJson from './sounds-it-de.json';
import type { LanguageId, LanguageMeta, LessonRecord, Phrase } from './types';

type Curriculum = Record<LanguageId, Record<string, { lessons: LessonRecord[] }>>;
type SoundPack = {
  title: string;
  intro: string;
  cards: { id: string; symbol: string; title: string; tip: string; example: string; gloss: string }[];
};

const CURRICULUM = { ...(curriculumJson as unknown as Curriculum), ...(curriculumItDeJson as unknown as Curriculum) };
const SOUNDS = { ...(soundsJson as Record<string, SoundPack>), ...(soundsItDeJson as Record<string, SoundPack>) };

export const LANGUAGES: LanguageMeta[] = [
  { id: 'pt-PT', label: 'European Portuguese', short: 'Portuguese', badge: 'PT', levels: [1, 2] },
  { id: 'es-ES', label: 'Castilian Spanish', short: 'Spanish', badge: 'ES', levels: [1, 2, 3, 4, 5] },
  { id: 'ja-JP', label: 'Japanese', short: 'Japanese', badge: 'JA', levels: [1, 2, 3, 4, 5] },
  { id: 'fr-FR', label: 'French', short: 'French', badge: 'FR', levels: [1, 2, 3, 4, 5] },
  { id: 'it-IT', label: 'Italian (Italy)', short: 'Italian', badge: 'IT', levels: [1, 2, 3, 4] },
  { id: 'de-DE', label: 'German (Germany)', short: 'German', badge: 'DE', levels: [1, 2, 3, 4] },
];

export function languageMeta(id: LanguageId): LanguageMeta {
  return LANGUAGES.find((item) => item.id === id) ?? LANGUAGES[0];
}

export function levelIsComplete(lang: LanguageId, level: number): boolean {
  const lessons = CURRICULUM[lang]?.[String(level)]?.lessons ?? [];
  return lessons.length === 30 && lessons.every((lesson) => lesson.kind !== 'soon' && lesson.items.length > 0);
}

export function visibleLevels(lang: LanguageId): number[] {
  const ready = languageMeta(lang).levels.filter((level) => levelIsComplete(lang, level));
  return ready.length ? ready : [languageMeta(lang).levels[0]];
}

export function clampLevel(lang: LanguageId, level: number): number {
  const levels = visibleLevels(lang);
  return levels.includes(level) ? level : levels[0];
}

export function lessonsFor(lang: LanguageId, level: number): LessonRecord[] {
  const safe = clampLevel(lang, level);
  return CURRICULUM[lang]?.[String(safe)]?.lessons ?? [];
}

export function lessonFor(lang: LanguageId, level: number, n: number): LessonRecord | null {
  return lessonsFor(lang, level).find((lesson) => lesson.n === n) ?? null;
}

export function phraseIn(lesson: LessonRecord, id: string): Phrase {
  const phrase = lesson.items.find((item) => item.id === id) ?? lesson.reading.find((item) => item.id === id);
  if (!phrase) throw new Error(`Missing phrase ${id}`);
  return phrase;
}

export function curriculumItemCount(): number {
  let total = 0;
  for (const lang of Object.keys(CURRICULUM) as LanguageId[]) {
    for (const pack of Object.values(CURRICULUM[lang])) {
      for (const lesson of pack.lessons) {
        total += lesson.kind === 'full' ? lesson.items.length + lesson.reading.length : lesson.items.length;
      }
    }
  }
  return total;
}

export function soundsFor(lang: LanguageId) {
  return SOUNDS[lang];
}

export function shuffle<T>(items: T[], seed: number): T[] {
  const next = [...items];
  let state = seed || 1;
  for (let i = next.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export function progressKey(lang: LanguageId, level: number, n: number): string {
  return `${lang}:${level}:${n}`;
}

export function playableLessons(lang: LanguageId, level: number): LessonRecord[] {
  return lessonsFor(lang, level).filter((lesson) => lesson.kind !== 'soon');
}

export function previousPlayable(lang: LanguageId, level: number, n: number): LessonRecord | null {
  const playable = playableLessons(lang, level);
  const index = playable.findIndex((lesson) => lesson.n === n);
  if (index <= 0) return null;
  return playable[index - 1];
}
