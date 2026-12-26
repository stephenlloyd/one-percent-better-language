import lessonsJson from './lessons.json';
import phrasesJson from './phrases.json';
import soundsJson from './sounds.json';
import type { Drill, LanguageId, LanguageMeta, Phrase } from './types';

export const LANGUAGES: LanguageMeta[] = [
  { id: 'pt-PT', label: 'European Portuguese', short: 'Portuguese', badge: 'PT' },
  { id: 'es-ES', label: 'Castilian Spanish', short: 'Spanish', badge: 'ES' },
  { id: 'ja-JP', label: 'Japanese', short: 'Japanese', badge: 'JA' },
  { id: 'fr-FR', label: 'French', short: 'French', badge: 'FR' },
];

export function languageMeta(id: LanguageId): LanguageMeta {
  return LANGUAGES.find((item) => item.id === id) ?? LANGUAGES[0];
}

export function phrasesFor(lang: LanguageId): Record<string, Phrase> {
  return (phrasesJson as Record<LanguageId, Record<string, Phrase>>)[lang];
}

export function phraseFor(lang: LanguageId, id: string): Phrase {
  const phrase = phrasesFor(lang)[id];
  if (!phrase) {
    throw new Error(`Missing phrase ${lang} ${id}`);
  }
  return phrase;
}

export function lessonSteps(lang: LanguageId): Drill[] {
  const pack = (lessonsJson as Record<LanguageId, { lesson: Drill[]; mastery: Drill[] }>)[lang];
  return [...pack.lesson, ...pack.mastery];
}

export function soundsFor(lang: LanguageId) {
  return (soundsJson as Record<LanguageId, {
    title: string;
    intro: string;
    cards: { id: string; symbol: string; title: string; tip: string; example: string; gloss: string }[];
  }>)[lang];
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
