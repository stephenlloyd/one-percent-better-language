import type { LanguageId, LessonRecord } from '../data/types';

export type HighlightMode = 'all' | 'new' | 'clean';
export type ReaderScript = 'romaji' | 'both' | 'kana' | 'furigana';
export type ReaderFont = 's' | 'm' | 'l';

export type BookMeta = {
  id: string;
  language: LanguageId;
  title: string;
  englishTitle: string;
  author: string;
  estimatedPages: number;
  wordCount: number;
  chapterCount: number;
  baselineCoveragePct: number;
  postBridgeCoveragePct: number;
  bridgeLessonIds: string[];
  coverAccentColor: string;
  summary: string;
  licenseNote: string;
};

export type BookToken = {
  t: string;
  l: string;
  p: string;
  k: number;
  g: string;
  r?: string;
  rm?: string;
};

export type BookSentence = {
  id: string;
  text: string;
  englishTranslation: string;
  tokens: BookToken[];
  knownPhraseSpans: [number, number, string][];
};

export type BookChapter = {
  id: string;
  title: string;
  paragraphs: { sentences: BookSentence[] }[];
};

export type BookFile = {
  id: string;
  language: LanguageId;
  title: string;
  englishTitle: string;
  author: string;
  chapters: BookChapter[];
};

export type BridgeLesson = LessonRecord & {
  id: string;
  bookId: string;
  language: LanguageId;
  lemmas: string[];
};

export type VocabHit = { lv: number; ls: number; id: string; en?: string };

export type VocabIndex = Record<
  LanguageId,
  {
    lemmas: Record<string, VocabHit>;
    phrases: Record<string, VocabHit>;
  }
>;

export type ReadingPosition = {
  chapterId: string;
  sentenceId: string;
};
