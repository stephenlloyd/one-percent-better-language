import assert from 'node:assert/strict';
import test from 'node:test';
import { summarizeProgress } from '../src/billing/stats.ts';
import { DAY_MS, earliestInstant, trialDayNumber, trialSnapshot, trialStatusLabel } from '../src/billing/trial.ts';

const START = '2026-01-01T00:00:00.000Z';
const startMs = Date.parse(START);

function atDay(day) {
  return startMs + (day - 1) * DAY_MS + 60 * 60 * 1000;
}

test('trial window covers day 0, day 23, day 27, day 30, and day 31', () => {
  assert.equal(trialDayNumber(START, startMs), 1);
  assert.equal(trialDayNumber(START, startMs + 1000), 1);

  const day0 = trialSnapshot(START, false, startMs);
  assert.equal(day0.trialDay, 1);
  assert.equal(day0.daysLeft, 30);
  assert.equal(day0.active, true);
  assert.equal(day0.showReminder, false);
  assert.equal(day0.locked, false);
  assert.equal(trialStatusLabel(day0, false), 'Free month · 30 days left');

  const day23 = trialSnapshot(START, false, atDay(23));
  assert.equal(day23.trialDay, 23);
  assert.equal(day23.showReminder, false);
  assert.equal(day23.locked, false);

  const day27 = trialSnapshot(START, false, atDay(27));
  assert.equal(day27.trialDay, 27);
  assert.equal(day27.daysLeft, 4);
  assert.equal(day27.showReminder, true);
  assert.equal(day27.locked, false);

  const day30 = trialSnapshot(START, false, atDay(30));
  assert.equal(day30.trialDay, 30);
  assert.equal(day30.daysLeft, 1);
  assert.equal(day30.active, true);
  assert.equal(day30.locked, false);

  const boundary = trialSnapshot(START, false, startMs + 30 * DAY_MS);
  assert.equal(boundary.trialDay, 31);
  assert.equal(boundary.locked, true);

  const day31 = trialSnapshot(START, false, atDay(31));
  assert.equal(day31.trialDay, 31);
  assert.equal(day31.active, false);
  assert.equal(day31.daysLeft, 0);
  assert.equal(day31.locked, true);
  assert.equal(day31.showReminder, false);
});

test('lifetime unlock bypasses trial expiry immediately', () => {
  const expired = trialSnapshot(START, true, atDay(31));
  assert.equal(expired.locked, false);
  assert.equal(expired.showReminder, false);
  assert.equal(trialStatusLabel(expired, true), 'Lifetime Member ✓');

  const override = trialSnapshot(START, true, startMs, 31);
  assert.equal(override.locked, false);
});

test('earliest valid first-seen date wins', () => {
  const earlier = earliestInstant(['2026-02-01T00:00:00.000Z', '2026-01-10T00:00:00.000Z', 'not-a-date'], Date.parse('2026-03-01T00:00:00.000Z'));
  assert.equal(earlier, '2026-01-10T00:00:00.000Z');
});

test('day 30 progress summary counts lessons, words, streak, and books', () => {
  const summary = summarizeProgress({
    progress: {
      'pt-PT:1:1': { passed: true },
      'pt-PT:1:2': { passed: false },
      'bridge:bridge-pt-o-tesouro-1': { passed: true },
    },
    lessonWords: {
      'pt-PT:1:1': ['Olá', 'obrigado'],
      'pt-PT:1:2': ['adeus'],
    },
    bridgeWords: {
      'bridge:bridge-pt-o-tesouro-1': ['ouro', 'cofre'],
    },
    reviewedTargets: ['obrigado', 'flash'],
    knownLemmas: { 'pt-PT:tesouro': true, 'pt-PT:hidden': false },
    bookCards: [{ target: 'fechadura', lemma: 'fechadura' }],
    bookProgress: {
      'pt-o-tesouro': { chapterId: 'ch-2' },
      'pt-a-aia': { chapterId: 'ch-1' },
    },
    streak: 4,
    bestStreak: 6,
  });

  assert.equal(summary.lessonsCompleted, 1);
  assert.equal(summary.bridgeLessonsCompleted, 1);
  assert.equal(summary.wordsLearned, 7);
  assert.equal(summary.streak, 4);
  assert.equal(summary.bestStreak, 6);
  assert.equal(summary.booksStarted, 2);
  assert.equal(summary.chaptersRead, 3);
});
