import { lessonFor, shuffle } from './index';
import { japaneseChips } from './script';
import type { Drill, LanguageId, LessonRecord, Phrase } from './types';

function unique(items: Phrase[]): Phrase[] {
  const seen = new Set<string>();
  const next: Phrase[] = [];
  for (const item of items) {
    const key = item.target.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    next.push(item);
  }
  return next;
}

function meaningOf(item: Phrase): string {
  if (item.en.trim() && item.en.trim() !== item.target) return item.en.trim();
  if (item.romaji?.trim() && item.romaji.trim() !== item.target) return item.romaji.trim();
  return item.target;
}

function tokensOf(value: string): string[] {
  return value
    .replace(/[¿?¡!.,;:…]/g, ' ')
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

function drillSource(item: Phrase, lang: LanguageId): { source: string; tokens: string[]; joiner: string; chips?: { id: string; kana: string; romaji: string }[] } {
  if (lang === 'ja-JP') {
    const chips = japaneseChips(item);
    if (chips.length >= 2 && chips.length <= 12) {
      return { source: item.target, tokens: chips.map((chip) => chip.id), joiner: ' ', chips };
    }
  }
  const spaced = tokensOf(item.target);
  if (spaced.length >= 2) return { source: item.target, tokens: spaced, joiner: ' ' };
  return { source: item.target, tokens: spaced, joiner: ' ' };
}

function pickChoices(pool: Phrase[], answer: string, seed: number, label: (item: Phrase) => string): string[] {
  const choices = [answer];
  for (const item of shuffle(pool, seed)) {
    const value = label(item);
    if (!value || choices.includes(value)) continue;
    choices.push(value);
    if (choices.length === 4) break;
  }
  return shuffle(choices, seed + 17);
}

function glossChoices(pool: Phrase[], item: Phrase): boolean {
  return Boolean(item.en.trim()) && pool.some((candidate) => candidate.en.trim() && candidate.en.trim() !== item.en.trim());
}

function matchPairs(pool: Phrase[], seed: number): Drill | null {
  const chosen = shuffle(pool, seed).slice(0, Math.min(4, pool.length));
  if (chosen.length < 2) return null;
  const pairs = chosen.map((item) => ({
    left: item.target,
    right: meaningOf(item),
    phraseId: item.id,
  }));
  const rights = new Set(pairs.map((pair) => pair.right));
  const lefts = new Set(pairs.map((pair) => pair.left));
  if (rights.size !== pairs.length || lefts.size !== pairs.length) return null;
  return { type: 'match', pairs };
}

function buildStep(item: Phrase, pool: Phrase[], lang: LanguageId, seed: number): Drill | null {
  const built = drillSource(item, lang);
  if (built.tokens.length < 2 || built.tokens.length > 12) return null;
  const extras: string[] = [];
  for (const other of shuffle(pool, seed)) {
    for (const token of drillSource(other, lang).tokens) {
      if (built.tokens.includes(token) || extras.includes(token)) continue;
      extras.push(token);
      if (extras.length === 2) break;
    }
    if (extras.length === 2) break;
  }
  return {
    type: 'build',
    prompt: item.en.trim() || item.target,
    phraseId: item.id,
    tokens: built.tokens,
    extras,
    joiner: built.joiner,
    chips: built.chips,
  };
}

function clozeStep(item: Phrase, pool: Phrase[], lang: LanguageId, seed: number): Drill | null {
  const built = drillSource(item, lang);
  if (built.tokens.length < 2) return null;
  const answer = built.tokens[Math.min(1, built.tokens.length - 1)];
  const choices = [answer];
  const chipBank = [...(built.chips ?? [])];
  for (const other of shuffle(pool, seed)) {
    const otherSource = drillSource(other, lang);
    for (const chip of otherSource.chips ?? []) {
      if (!chipBank.some((itemChip) => itemChip.id === chip.id)) chipBank.push(chip);
    }
    for (const token of otherSource.tokens) {
      if (choices.includes(token)) continue;
      choices.push(token);
      if (choices.length === 4) break;
    }
    if (choices.length === 4) break;
  }
  if (built.chips) {
    const index = built.tokens.indexOf(answer);
    return {
      type: 'cloze',
      phraseId: item.id,
      before: built.chips.slice(0, index).map((chip) => chip.kana).join(''),
      after: built.chips.slice(index + 1).map((chip) => chip.kana).join(''),
      answer,
      choices: shuffle(choices, seed + 3),
      chips: chipBank,
    };
  }
  const at = built.source.indexOf(answer);
  if (at < 0) return null;
  return {
    type: 'cloze',
    phraseId: item.id,
    before: built.source.slice(0, at).trim(),
    after: built.source.slice(at + answer.length).trim(),
    answer,
    choices: shuffle(choices, seed + 3),
  };
}

function listenStep(item: Phrase, pool: Phrase[], seed: number, prompt: string): Drill {
  const useGloss = glossChoices(pool, item);
  const answer = useGloss ? item.en.trim() : item.target;
  const label = (candidate: Phrase) => (useGloss ? candidate.en.trim() || candidate.target : candidate.target);
  return {
    type: 'listen-pick',
    prompt,
    phraseId: item.id,
    choices: pickChoices(pool, answer, seed, label),
    answer,
  };
}

function recallStep(item: Phrase, pool: Phrase[], seed: number): Drill {
  return {
    type: 'recall',
    phraseId: item.id,
    choices: pickChoices(pool, item.target, seed, (candidate) => candidate.target),
    answer: item.target,
  };
}

function readStep(item: Phrase, pool: Phrase[], seed: number): Drill {
  const useGloss = glossChoices(pool, item);
  const answer = useGloss ? item.en.trim() : item.romaji?.trim() || item.target;
  const label = (candidate: Phrase) =>
    useGloss ? candidate.en.trim() || candidate.target : candidate.romaji?.trim() || candidate.target;
  return {
    type: 'read',
    phraseId: item.id,
    choices: pickChoices(pool, answer, seed, label),
    answer,
  };
}

export function buildDrills(
  lang: LanguageId,
  level: number,
  n: number,
  lessonOverride?: LessonRecord | null,
): { lesson: LessonRecord; steps: Drill[] } | null {
  const lesson = lessonOverride ?? lessonFor(lang, level, n);
  if (!lesson || lesson.kind === 'soon') return null;
  const pool = unique(lesson.items);
  if (pool.length === 0) return null;
  const seed = level * 1000 + n * 17;
  const at = (index: number) => pool[index % pool.length];
  const steps: Drill[] = [];

  if (lesson.kind === 'reading') {
    steps.push(listenStep(at(0), pool, seed + 1, 'What did you hear?'));
    steps.push(readStep(at(1), pool, seed + 2));
    const match = matchPairs(pool, seed + 3);
    if (match) steps.push(match);
    steps.push(recallStep(at(2), pool, seed + 4));
    steps.push(listenStep(at(3), pool, seed + 5, 'What did you hear?'));
    steps.push(readStep(at(4), pool, seed + 6));
    const matchAgain = matchPairs(pool, seed + 7);
    if (matchAgain) steps.push(matchAgain);
    steps.push(recallStep(at(5), pool, seed + 8));
    return { lesson, steps };
  }

  steps.push(listenStep(at(0), pool, seed + 1, 'What does this mean?'));
  steps.push(listenStep(at(1), pool, seed + 2, 'What does this mean?'));
  if (lesson.reading[0]) {
    const readingPool = unique([...lesson.items, ...lesson.reading]);
    steps.push(readStep(lesson.reading[0], readingPool, seed + 12));
  }
  steps.push(buildStep(at(2), pool, lang, seed + 3) ?? listenStep(at(2), pool, seed + 3, 'What does this mean?'));
  steps.push(clozeStep(at(3), pool, lang, seed + 4) ?? recallStep(at(3), pool, seed + 4));
  const match = matchPairs(pool, seed + 5);
  if (match) steps.push(match);
  steps.push(recallStep(at(4), pool, seed + 6));
  steps.push(listenStep(at(5), pool, seed + 7, 'What does this mean?'));
  steps.push(
    buildStep(at(6), pool, lang, seed + 8) ?? clozeStep(at(6), pool, lang, seed + 8) ?? recallStep(at(6), pool, seed + 8),
  );
  steps.push({ type: 'speak', phraseId: at(7).id });
  steps.push(recallStep(at(8), pool, seed + 9));
  steps.push(listenStep(at(9), pool, seed + 10, 'Mastery: what does this mean?'));
  steps.push(recallStep(at(0), pool, seed + 11));
  return { lesson, steps };
}
