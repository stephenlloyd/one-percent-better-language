import type { BookToken, ReaderScript } from './types';

const KANJI = /[\u4E00-\u9FFF]/;

export function foldLemma(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

export function lemmaKey(lang: string, lemma: string): string {
  return `${lang}:${foldLemma(lemma)}`;
}

export function isPunctuationToken(token: BookToken): boolean {
  if (token.k === 1 || token.p === 'PUNCT' || token.p === 'SYM') return true;
  return !/[\p{L}\p{N}]/u.test(token.t);
}

export function spaceBeforeToken(previous: BookToken | null | undefined, token: BookToken): boolean {
  if (!previous) return false;
  if (isPunctuationToken(token)) return false;
  if (/['’]$/.test(previous.t) || /^['’]/.test(token.t)) return false;
  if (/^[-–—]/.test(token.t) || /[-–—]$/.test(previous.t)) return false;
  return true;
}

export function joinTokens(tokens: BookToken[]): string {
  let text = '';
  let previous: BookToken | null = null;
  for (const token of tokens) {
    if (spaceBeforeToken(previous, token)) text += ' ';
    text += token.t;
    previous = token;
  }
  return text.trim();
}

export function tokenForms(token: BookToken): string[] {
  return [token.l, token.t, token.r].filter((value): value is string => Boolean(value && value.trim())).map(foldLemma);
}

export function tokenKnown(token: BookToken, known: Set<string>, blocked: Set<string> = new Set()): boolean {
  if (blocked.has(foldLemma(token.l))) return false;
  return tokenForms(token).some((form) => known.has(form));
}

export function phraseLessonKey(phraseId: string): string | null {
  const match = phraseId.match(/^(pt-PT|es-ES|fr-FR|ja-JP|it-IT|de-DE)-(\d+)-(\d+)-/);
  if (!match) return null;
  return `${match[1]}:${match[2]}:${match[3]}`;
}

export function tokenDisplay(token: BookToken, mode: ReaderScript): { main: string; ruby: string; sub: string } {
  const kana = token.r?.trim() || token.t;
  const romaji = token.rm?.trim() || '';
  if (mode === 'romaji') return { main: romaji || kana, ruby: '', sub: '' };
  if (mode === 'kana') return { main: kana, ruby: '', sub: '' };
  if (mode === 'both') return { main: kana, ruby: '', sub: romaji && romaji !== kana ? romaji : '' };
  const needsRuby = Boolean(token.r && token.r !== token.t && KANJI.test(token.t));
  return { main: token.t, ruby: needsRuby ? token.r ?? '' : '', sub: '' };
}
