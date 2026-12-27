import type { FlashCard } from '../srs/cards';
import { foldLemma } from './text';

export function upsertBookCard(cards: FlashCard[], card: FlashCard): FlashCard[] {
  const duplicate = cards.some(
    (item) =>
      item.id === card.id ||
      (item.lang === card.lang && foldLemma(item.lemma || item.target) === foldLemma(card.lemma || card.target)),
  );
  if (duplicate) return cards;
  return [...cards, card];
}
