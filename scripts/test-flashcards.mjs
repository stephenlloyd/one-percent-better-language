import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { cardsFromLesson, DUE_CAP, dueQueue, lessonKey, studiedLessonKeys } from '../src/srs/cards.ts';
import { isDue, schedule } from '../src/srs/sm2.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const curriculum = {
  ...JSON.parse(fs.readFileSync(path.join(root, 'src/data/curriculum.json'), 'utf8')),
  ...JSON.parse(fs.readFileSync(path.join(root, 'src/data/curriculum-it-de.json'), 'utf8')),
};

const LANGS = ['pt-PT', 'es-ES', 'ja-JP', 'fr-FR', 'it-IT', 'de-DE'];
const LEVELS = {
  'pt-PT': [1, 2],
  'es-ES': [1, 2, 3, 4, 5],
  'ja-JP': [1, 2, 3, 4, 5],
  'fr-FR': [1, 2, 3, 4, 5],
  'it-IT': [1, 2, 3, 4],
  'de-DE': [1, 2, 3, 4],
};
const KANJI = /[\u4E00-\u9FFF]/;

function lessonsOf(lang) {
  const rows = [];
  for (const level of LEVELS[lang]) {
    for (const lesson of curriculum[lang][String(level)].lessons) {
      rows.push({ level, lesson, cards: cardsFromLesson(lang, level, lesson) });
    }
  }
  return rows;
}

test('SM-2 schedules Again, Hard, Good, and Easy', () => {
  const start = new Date('2026-12-26T12:00:00.000Z');
  const again = schedule(null, 'again', start);
  assert.equal(again.repetitions, 0);
  assert.equal(again.interval, 0);
  assert.equal(again.lapses, 1);
  assert.ok(Date.parse(again.due) > start.getTime());
  assert.equal(isDue(again, start), false);
  assert.equal(isDue(again, new Date(start.getTime() + 11 * 60 * 1000)), true);

  const good1 = schedule(null, 'good', start);
  assert.equal(good1.repetitions, 1);
  assert.equal(good1.interval, 1);
  assert.equal(good1.ease, 2.5);
  assert.equal(isDue(good1, start), false);

  const good2 = schedule(good1, 'good', new Date('2026-12-27T12:00:00.000Z'));
  assert.equal(good2.repetitions, 2);
  assert.equal(good2.interval, 6);

  const hard = schedule(null, 'hard', start);
  assert.equal(hard.interval, 1);
  assert.ok(hard.ease < 2.5);

  const easy = schedule(null, 'easy', start);
  assert.ok(easy.interval > good1.interval);
  assert.ok(easy.ease > 2.5);

  let state = null;
  for (let i = 0; i < 8; i += 1) state = schedule(state, 'again', start);
  assert.equal(state.ease, 1.3);
});

test('deck generation uses verified curriculum for all six languages', () => {
  for (const lang of LANGS) {
    const rows = lessonsOf(lang);
    const lesson1 = rows.find((row) => row.level === 1 && row.lesson.n === 1);
    assert.ok(lesson1 && lesson1.cards.length > 0, `${lang} lesson 1 has no cards`);
    const source = new Map();
    for (const row of rows) {
      for (const phrase of [...row.lesson.items, ...row.lesson.reading]) {
        source.set(phrase.id, phrase);
      }
      const seen = new Set();
      for (const card of row.cards) {
        const phrase = source.get(card.id);
        assert.ok(phrase, `${card.id} is not in the curriculum`);
        assert.equal(card.target, phrase.target.trim());
        assert.equal(card.en, phrase.en.trim());
        assert.ok(card.target && card.en, `${card.id} is missing a side`);
        const key = `${card.target.toLowerCase()}|${card.en.toLowerCase()}`;
        assert.equal(seen.has(key), false, `${lang} lesson ${row.lesson.n} repeated ${card.target}`);
        seen.add(key);
        if (lang === 'ja-JP') {
          assert.equal(KANJI.test(card.target) || KANJI.test(card.en) || KANJI.test(card.romaji ?? ''), false);
          assert.ok(card.romaji, `${card.id} is missing Romaji`);
        }
      }
    }
    const total = rows.reduce((sum, row) => sum + row.cards.length, 0);
    assert.ok(total > lesson1.cards.length, `${lang} deck stopped at lesson 1`);
  }
});

test('due queue stays empty until a lesson is studied and then respects the cap', () => {
  const lang = 'pt-PT';
  const rows = lessonsOf(lang);
  const cards = rows.flatMap((row) => row.cards);
  const now = new Date('2026-12-26T12:00:00.000Z');
  const empty = studiedLessonKeys(lang, rows, {}, {});
  assert.equal(dueQueue(cards, empty, {}, now).length, 0);

  const lesson1 = rows.find((row) => row.level === 1 && row.lesson.n === 1);
  assert.ok(lesson1);
  const progress = {
    [lessonKey(lang, 1, 1)]: { passed: true, completedAt: now.toISOString() },
  };
  const studied = studiedLessonKeys(lang, rows, progress, {});
  const due = dueQueue(cards, studied, {}, now);
  assert.ok(due.length > 0);
  assert.ok(due.length <= DUE_CAP);
  assert.ok(due.every((card) => card.lesson === 1 && card.level === 1));

  const many = Array.from({ length: 30 }, (_, index) => ({
    id: `cap-${index}`,
    lang,
    level: 1,
    lesson: 1,
    target: `t${index}`,
    en: `e${index}`,
  }));
  const capped = dueQueue(many, new Set([lessonKey(lang, 1, 1)]), {}, now);
  assert.equal(capped.length, DUE_CAP);

  const graded = schedule(null, 'good', now);
  const later = dueQueue(lesson1.cards, studied, { [lesson1.cards[0].id]: graded }, now);
  assert.equal(later.some((card) => card.id === lesson1.cards[0].id), false);
});

test('practicing a lesson deck marks that lesson studied', () => {
  const lang = 'fr-FR';
  const rows = lessonsOf(lang);
  const lesson1 = rows.find((row) => row.level === 1 && row.lesson.n === 1);
  assert.ok(lesson1?.cards[0]);
  const srs = { [lesson1.cards[0].id]: schedule(null, 'good', new Date('2026-12-26T12:00:00.000Z')) };
  const studied = studiedLessonKeys(lang, rows, {}, srs);
  assert.equal(studied.has(lessonKey(lang, 1, 1)), true);
});
