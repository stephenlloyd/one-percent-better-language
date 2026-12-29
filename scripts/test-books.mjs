import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { coveragePercent, fullCurriculumKnown, highlightSentence, knownLemmas } from '../src/books/coverage.ts';
import { upsertBookCard } from '../src/books/deck.ts';
import { foldLemma, isPunctuationToken, joinTokens, tokenDisplay } from '../src/books/text.ts';
import { cardsFromLesson } from '../src/srs/cards.ts';
import { schedule } from '../src/srs/sm2.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const manifest = {
  books: [...read('src/data/books/books-manifest.json').books, ...read('src/data/books/books-manifest-it-de.json').books],
};
const bridges = [...read('src/data/books/bridge-lessons.json').lessons, ...read('src/data/books/bridge-lessons-it-de.json').lessons];
const vocab = { ...read('src/data/books/vocab-index.json'), ...read('src/data/books/vocab-index-it-de.json') };
const curriculum = { ...read('src/data/curriculum.json'), ...read('src/data/curriculum-it-de.json') };
const sounds = { ...read('src/data/sounds.json'), ...read('src/data/sounds-it-de.json') };

function loadBook(id) {
  return read(`src/data/books/books/${id}.json`);
}

function completedCurriculum(lang) {
  const progress = {};
  for (const hit of Object.values(vocab[lang].lemmas)) {
    progress[`${lang}:${hit.lv}:${hit.ls}`] = { passed: true };
  }
  return progress;
}

test('bridge lessons match the lesson record shape', () => {
  assert.equal(bridges.length, 232);
  assert.equal(manifest.books.length, 10);
  for (const lesson of bridges) {
    assert.ok(lesson.id && lesson.bookId && lesson.language);
    assert.equal(lesson.kind, 'full');
    assert.ok(lesson.items.length > 0);
    assert.ok(lesson.lemmas.length > 0);
    for (const item of lesson.items) {
      assert.ok(item.id && item.target && item.en);
    }
  }
});

test('coverage reaches 80 percent after curriculum and bridge lessons', () => {
  for (const book of manifest.books) {
    const file = loadBook(book.id);
    const progress = completedCurriculum(book.language);
    const before = knownLemmas({
      lang: book.language,
      vocab: vocab[book.language],
      progress,
      bridges,
      userKnown: {},
      masteredLemmas: [],
    });
    const baseline = coveragePercent(file, before, progress);
    for (const id of book.bridgeLessonIds) progress[`bridge:${id}`] = { passed: true };
    const after = knownLemmas({
      lang: book.language,
      vocab: vocab[book.language],
      progress,
      bridges,
      userKnown: {},
      masteredLemmas: [],
    });
    const ready = coveragePercent(file, after, progress);
    assert.ok(ready > baseline, `${book.id} bridge lessons did not raise coverage`);
    assert.ok(ready >= 80, `${book.id} coverage ${ready} stayed under 80`);
  }
});

test('highlighting skips punctuation and marks known phrase spans', () => {
  const file = loadBook('pt-o-tesouro');
  const sentence = file.chapters.flatMap((chapter) => chapter.paragraphs.flatMap((paragraph) => paragraph.sentences)).find((item) => item.knownPhraseSpans.length);
  assert.ok(sentence, 'expected a known phrase span');
  const known = new Set(['o', 'a', 'de']);
  const marks = highlightSentence(sentence, known, {}, 'all');
  for (const item of marks) {
    if (isPunctuationToken(item.token)) assert.equal(item.mark, 'plain');
  }
  const [start, end] = sentence.knownPhraseSpans[0];
  const spanMarks = marks.slice(start, end + 1).filter((item) => !isPunctuationToken(item.token));
  assert.ok(spanMarks.length > 0);
  const progress = {};
  const phraseId = sentence.knownPhraseSpans[0][2];
  const match = phraseId.match(/^(pt-PT)-(\d+)-(\d+)-/);
  progress[`${match[1]}:${match[2]}:${match[3]}`] = { passed: true };
  const knownSpan = highlightSentence(sentence, new Set(), progress, 'all').slice(start, end + 1);
  assert.ok(knownSpan.filter((item) => !isPunctuationToken(item.token)).every((item) => item.mark === 'known'));
  const clean = highlightSentence(sentence, known, progress, 'clean');
  assert.ok(clean.every((item) => item.mark === 'plain'));
  const onlyNew = highlightSentence(sentence, known, {}, 'new');
  assert.ok(onlyNew.every((item) => item.mark !== 'known'));
});

test('marking a lemma known flips every matching token and dedupes flashcards', () => {
  const file = loadBook('es-capitan-veneno');
  const sentence = file.chapters[0].paragraphs[0].sentences[0];
  const target = sentence.tokens.find((token) => token.p === 'NOUN' || token.p === 'VERB');
  assert.ok(target);
  const lemma = foldLemma(target.l);
  const before = highlightSentence(sentence, new Set(), {}, 'all').filter((item) => foldLemma(item.token.l) === lemma);
  assert.ok(before.every((item) => item.mark === 'new'));
  const after = highlightSentence(sentence, new Set([lemma]), {}, 'all').filter((item) => foldLemma(item.token.l) === lemma);
  assert.ok(after.every((item) => item.mark === 'known'));

  const card = { id: `book:es-ES:${lemma}`, lang: 'es-ES', level: 0, lesson: 0, target: target.t, en: target.g, lemma: target.l };
  const once = upsertBookCard([], card);
  const twice = upsertBookCard(once, { ...card, target: target.t.toUpperCase() });
  assert.equal(once.length, 1);
  assert.equal(twice.length, 1);

  const learning = highlightSentence(sentence, new Set([lemma]), {}, 'all', new Set([lemma])).filter((item) => foldLemma(item.token.l) === lemma);
  assert.ok(learning.every((item) => item.mark === 'new'));
});

test('reader text joins punctuation and elisions without stray spaces', () => {
  const tokens = [
    { t: 'Di', l: 'di', p: 'ADP' },
    { t: 'settembre', l: 'settembre', p: 'NOUN' },
    { t: ',', l: ',', p: 'PUNCT', k: 1 },
    { t: 'su', l: 'su', p: 'ADP' },
    { t: "quell'", l: 'quello', p: 'DET' },
    { t: 'altipiano', l: 'altipiano', p: 'NOUN' },
    { t: "d'", l: 'di', p: 'ADP' },
    { t: 'aride', l: 'arido', p: 'ADJ' },
    { t: '.', l: '.', p: 'PUNCT', k: 1 },
  ];
  assert.equal(joinTokens(tokens), "Di settembre, su quell'altipiano d'aride.");
});

test('Japanese reader renders all four script modes', () => {
  const file = loadBook('ja-chumon');
  const token = file.chapters[0].paragraphs[0].sentences[0].tokens.find((item) => item.t !== item.r && /[\u4E00-\u9FFF]/.test(item.t));
  assert.ok(token?.r && token?.rm);
  assert.equal(tokenDisplay(token, 'furigana').main, token.t);
  assert.equal(tokenDisplay(token, 'furigana').ruby, token.r);
  assert.equal(tokenDisplay(token, 'kana').main, token.r);
  assert.equal(tokenDisplay(token, 'romaji').main, token.rm);
  const both = tokenDisplay(token, 'both');
  assert.equal(both.main, token.r);
  assert.equal(both.sub, token.rm);
});

test('existing lesson and flashcard decks still build', () => {
  for (const lang of ['pt-PT', 'es-ES', 'ja-JP', 'fr-FR', 'it-IT', 'de-DE']) {
    const lesson = curriculum[lang]['1'].lessons.find((item) => item.n === 1);
    const cards = cardsFromLesson(lang, 1, lesson);
    assert.ok(cards.length > 0, `${lang} lesson 1 deck is empty`);
  }
  const good = schedule(null, 'good', new Date('2026-12-26T12:00:00.000Z'));
  assert.equal(good.interval, 1);
  assert.ok(fullCurriculumKnown(vocab['fr-FR']).size > 100);
});

test('Italian and German curriculum, sounds, and books load cleanly', () => {
  for (const lang of ['it-IT', 'de-DE']) {
    assert.deepEqual(Object.keys(curriculum[lang]), ['1', '2', '3', '4']);
    for (const level of ['1', '2', '3', '4']) {
      const lessons = curriculum[lang][level].lessons;
      assert.equal(lessons.length, 30, `${lang} level ${level} lesson count`);
      assert.equal(lessons[0].n, 1);
      assert.ok(lessons[0].items.length > 0, `${lang} level ${level} lesson 1 is empty`);
    }
    assert.ok(sounds[lang].cards.length >= 8, `${lang} sounds guide is incomplete`);
    assert.ok(vocab[lang].lemmas && Object.keys(vocab[lang].lemmas).length > 40);
    const books = manifest.books.filter((book) => book.language === lang);
    assert.equal(books.length, 2, `${lang} should ship two books`);
    for (const book of books) {
      const file = loadBook(book.id);
      assert.equal(file.language, lang);
      assert.ok(file.chapters.length > 0, `${book.id} has no chapters`);
      assert.ok(book.postBridgeCoveragePct >= 80, `${book.id} manifest coverage ${book.postBridgeCoveragePct}`);
    }
  }
  assert.equal(curriculum['it-IT']['1'].lessons[0].items[0].target, 'Buongiorno.');
  assert.equal(curriculum['de-DE']['1'].lessons[0].items[0].target, 'Guten Morgen.');
  assert.ok(sounds['it-IT'].cards.some((card) => card.symbol === 'gli'));
  assert.ok(sounds['de-DE'].cards.some((card) => card.symbol === 'ß'));
});
