import bridgeJson from './bridge-lessons.json';
import bridgeItDeJson from './bridge-lessons-it-de.json';
import manifestJson from './books-manifest.json';
import manifestItDeJson from './books-manifest-it-de.json';
import vocabJson from './vocab-index.json';
import vocabItDeJson from './vocab-index-it-de.json';
import type { LanguageId } from '../types';
import type { BookMeta, BridgeLesson, VocabIndex } from '../../books/types';

const MANIFEST = {
  version: 1,
  books: [...(manifestJson as { books: BookMeta[] }).books, ...(manifestItDeJson as { books: BookMeta[] }).books],
};
const BRIDGES = {
  version: 1,
  lessons: [...(bridgeJson as { lessons: BridgeLesson[] }).lessons, ...(bridgeItDeJson as { lessons: BridgeLesson[] }).lessons],
};
const VOCAB = { ...(vocabJson as unknown as VocabIndex), ...(vocabItDeJson as unknown as VocabIndex) };

export function booksFor(lang: LanguageId): BookMeta[] {
  return MANIFEST.books.filter((book) => book.language === lang);
}

export function bookMeta(id: string): BookMeta | null {
  return MANIFEST.books.find((book) => book.id === id) ?? null;
}

export function allBooks(): BookMeta[] {
  return MANIFEST.books;
}

export function bridgeLessonsFor(bookId: string): BridgeLesson[] {
  return BRIDGES.lessons.filter((lesson) => lesson.bookId === bookId).sort((a, b) => a.n - b.n);
}

export function bridgeLesson(id: string): BridgeLesson | null {
  return BRIDGES.lessons.find((lesson) => lesson.id === id) ?? null;
}

export function allBridgeLessons(): BridgeLesson[] {
  return BRIDGES.lessons;
}

export function vocabFor(lang: LanguageId): VocabIndex[LanguageId] {
  return VOCAB[lang];
}

export function bridgeProgressKey(id: string): string {
  return `bridge:${id}`;
}
