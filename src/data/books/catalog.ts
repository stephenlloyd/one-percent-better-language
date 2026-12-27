import bridgeJson from './bridge-lessons.json';
import manifestJson from './books-manifest.json';
import vocabJson from './vocab-index.json';
import type { LanguageId } from '../types';
import type { BookMeta, BridgeLesson, VocabIndex } from '../../books/types';

const MANIFEST = manifestJson as { version: number; books: BookMeta[] };
const BRIDGES = bridgeJson as { version: number; lessons: BridgeLesson[] };
const VOCAB = vocabJson as VocabIndex;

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
