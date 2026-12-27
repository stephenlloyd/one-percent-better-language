import type { LanguageId } from '../data/types';
import { foldLemma, isPunctuationToken, phraseLessonKey, tokenForms, tokenKnown } from './text';
import type { BookFile, BookSentence, BridgeLesson, HighlightMode, VocabIndex } from './types';

export type ProgressMap = Record<string, { passed?: boolean } | undefined>;

export type KnownInput = {
  lang: LanguageId;
  vocab: VocabIndex[LanguageId];
  progress: ProgressMap;
  bridges: BridgeLesson[];
  userKnown: Record<string, boolean>;
  masteredLemmas: string[];
};

export function knownLemmas(input: KnownInput): Set<string> {
  const known = new Set<string>();
  for (const [lemma, hit] of Object.entries(input.vocab.lemmas)) {
    if (input.progress[`${input.lang}:${hit.lv}:${hit.ls}`]?.passed) known.add(foldLemma(lemma));
  }
  for (const lesson of input.bridges) {
    if (lesson.language !== input.lang) continue;
    if (!input.progress[`bridge:${lesson.id}`]?.passed) continue;
    for (const lemma of lesson.lemmas) known.add(foldLemma(lemma));
  }
  const prefix = `${input.lang}:`;
  const learning = new Set<string>();
  for (const [key, value] of Object.entries(input.userKnown)) {
    if (!key.startsWith(prefix)) continue;
    const lemma = key.slice(prefix.length);
    if (value) known.add(lemma);
    else learning.add(lemma);
  }
  for (const lemma of input.masteredLemmas) known.add(foldLemma(lemma));
  for (const lemma of learning) known.delete(lemma);
  return known;
}

export function learningLemmas(lang: LanguageId, userKnown: Record<string, boolean>): Set<string> {
  const prefix = `${lang}:`;
  const learning = new Set<string>();
  for (const [key, value] of Object.entries(userKnown)) {
    if (!value && key.startsWith(prefix)) learning.add(key.slice(prefix.length));
  }
  return learning;
}

function spanKnown(
  sentence: BookSentence,
  start: number,
  end: number,
  phraseId: string,
  known: Set<string>,
  progress: ProgressMap,
  blocked: Set<string>,
): boolean {
  const lessonKey = phraseLessonKey(phraseId);
  if (lessonKey && progress[lessonKey]?.passed) {
    const blockedInside = sentence.tokens.slice(start, end + 1).some((token) => token && blocked.has(foldLemma(token.l)));
    if (!blockedInside) return true;
  }
  for (let index = start; index <= end; index += 1) {
    const token = sentence.tokens[index];
    if (!token || isPunctuationToken(token)) continue;
    if (!tokenKnown(token, known, blocked)) return false;
  }
  return true;
}

export type TokenMark = 'known' | 'new' | 'plain';

export type HighlightToken = {
  index: number;
  token: BookSentence['tokens'][number];
  mark: TokenMark;
  spanId: string | null;
};

export function highlightSentence(
  sentence: BookSentence,
  known: Set<string>,
  progress: ProgressMap,
  mode: HighlightMode,
  blocked: Set<string> = new Set(),
): HighlightToken[] {
  const spanAt = new Map<number, string>();
  const knownSpans = new Set<string>();
  for (const span of sentence.knownPhraseSpans ?? []) {
    const [start, end, phraseId] = span;
    const id = `${sentence.id}:${start}-${end}`;
    const knownSpan = spanKnown(sentence, start, end, phraseId, known, progress, blocked);
    if (knownSpan) knownSpans.add(id);
    for (let index = start; index <= end; index += 1) spanAt.set(index, id);
  }

  return sentence.tokens.map((token, index) => {
    if (isPunctuationToken(token)) return { index, token, mark: 'plain' as const, spanId: null };
    const spanId = spanAt.get(index) ?? null;
    const knownToken = (spanId != null && knownSpans.has(spanId)) || tokenKnown(token, known, blocked);
    if (mode === 'clean') return { index, token, mark: 'plain' as const, spanId };
    if (knownToken) return { index, token, mark: mode === 'new' ? ('plain' as const) : ('known' as const), spanId };
    return { index, token, mark: 'new' as const, spanId };
  });
}

export function coveragePercent(
  book: BookFile,
  known: Set<string>,
  progress: ProgressMap = {},
  blocked: Set<string> = new Set(),
): number {
  let total = 0;
  let hit = 0;
  for (const chapter of book.chapters) {
    for (const paragraph of chapter.paragraphs) {
      for (const sentence of paragraph.sentences) {
        const marks = highlightSentence(sentence, known, progress, 'all', blocked);
        for (const item of marks) {
          if (item.mark === 'plain' && isPunctuationToken(item.token)) continue;
          if (item.token.p === 'PROPN') continue;
          if (isPunctuationToken(item.token)) continue;
          total += 1;
          if (item.mark === 'known' || tokenKnown(item.token, known, blocked)) hit += 1;
        }
      }
    }
  }
  if (total === 0) return 0;
  return Math.round((hit / total) * 10000) / 100;
}

export function fullCurriculumKnown(vocab: VocabIndex[LanguageId]): Set<string> {
  return new Set(Object.keys(vocab.lemmas).map(foldLemma));
}

export function formsOf(token: BookSentence['tokens'][number]): string[] {
  return tokenForms(token);
}
