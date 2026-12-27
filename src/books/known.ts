import { allBridgeLessons, vocabFor } from '../data/books/catalog';
import type { LanguageId } from '../data/types';
import type { FlashCard } from '../srs/cards';
import type { SrsState } from '../srs/sm2';
import { knownLemmas, learningLemmas } from './coverage';
import { foldLemma } from './text';

export function masteredLemmasFromCards(
  lang: LanguageId,
  cards: FlashCard[],
  srs: Record<string, SrsState>,
): string[] {
  const lemmas: string[] = [];
  for (const card of cards) {
    if (card.lang !== lang) continue;
    const state = srs[card.id];
    if (!state || state.repetitions < 1) continue;
    if (state.lastGrade !== 'good' && state.lastGrade !== 'easy') continue;
    lemmas.push(card.lemma || card.target);
    for (const part of card.target.split(/\s+/)) {
      if (part.trim()) lemmas.push(part);
    }
  }
  return lemmas;
}

export function knownSetFor(
  lang: LanguageId,
  progress: Record<string, { passed?: boolean } | undefined>,
  userKnown: Record<string, boolean>,
  cards: FlashCard[],
  srs: Record<string, SrsState>,
): { known: Set<string>; blocked: Set<string> } {
  return {
    known: knownLemmas({
      lang,
      vocab: vocabFor(lang),
      progress,
      bridges: allBridgeLessons(),
      userKnown,
      masteredLemmas: masteredLemmasFromCards(lang, cards, srs),
    }),
    blocked: learningLemmas(lang, userKnown),
  };
}

export function cardIdFor(lang: LanguageId, lemma: string): string {
  return `book:${lang}:${foldLemma(lemma)}`;
}

export { upsertBookCard } from './deck';
