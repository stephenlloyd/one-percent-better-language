export type ProgressSummary = {
  wordsLearned: number;
  lessonsCompleted: number;
  bridgeLessonsCompleted: number;
  streak: number;
  bestStreak: number;
  booksStarted: number;
  chaptersRead: number;
};

export type ProgressInput = {
  progress: Record<string, { passed?: boolean } | undefined>;
  lessonWords: Record<string, string[]>;
  bridgeWords: Record<string, string[]>;
  reviewedTargets: string[];
  knownLemmas: Record<string, boolean>;
  bookCards: { target: string; lemma?: string }[];
  bookProgress: Record<string, { chapterId: string } | undefined>;
  streak: number;
  bestStreak: number;
};

function remember(words: Set<string>, value: string | undefined) {
  const key = value?.trim().toLowerCase();
  if (key) words.add(key);
}

export function chapterNumber(chapterId: string): number {
  const match = chapterId.match(/(\d+)/);
  return match ? Number(match[1]) : 0;
}

export function summarizeProgress(input: ProgressInput): ProgressSummary {
  const words = new Set<string>();
  let lessonsCompleted = 0;
  let bridgeLessonsCompleted = 0;

  for (const [key, entry] of Object.entries(input.progress)) {
    if (!entry?.passed) continue;
    if (key.startsWith('bridge:')) {
      bridgeLessonsCompleted += 1;
      for (const word of input.bridgeWords[key] ?? []) remember(words, word);
      continue;
    }
    lessonsCompleted += 1;
    for (const word of input.lessonWords[key] ?? []) remember(words, word);
  }

  for (const target of input.reviewedTargets) remember(words, target);
  for (const [key, known] of Object.entries(input.knownLemmas)) {
    if (!known) continue;
    remember(words, key.includes(':') ? key.slice(key.indexOf(':') + 1) : key);
  }
  for (const card of input.bookCards) remember(words, card.lemma || card.target);

  let booksStarted = 0;
  let chaptersRead = 0;
  for (const position of Object.values(input.bookProgress)) {
    if (!position?.chapterId) continue;
    booksStarted += 1;
    chaptersRead += Math.max(1, chapterNumber(position.chapterId));
  }

  return {
    wordsLearned: words.size,
    lessonsCompleted,
    bridgeLessonsCompleted,
    streak: input.streak,
    bestStreak: Math.max(input.bestStreak, input.streak),
    booksStarted,
    chaptersRead,
  };
}
