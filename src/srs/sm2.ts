export type Grade = 'again' | 'hard' | 'good' | 'easy';

export type SrsState = {
  ease: number;
  interval: number;
  repetitions: number;
  due: string;
  lapses: number;
  reviews: number;
  lastGrade: Grade;
  updatedAt: string;
};

const QUALITY: Record<Grade, number> = {
  again: 1,
  hard: 3,
  good: 4,
  easy: 5,
};

const DAY_MS = 86400000;
const AGAIN_MS = 10 * 60 * 1000;

export function freshState(now = new Date()): SrsState {
  return {
    ease: 2.5,
    interval: 0,
    repetitions: 0,
    due: now.toISOString(),
    lapses: 0,
    reviews: 0,
    lastGrade: 'good',
    updatedAt: now.toISOString(),
  };
}

export function schedule(previous: SrsState | null, grade: Grade, now = new Date()): SrsState {
  const quality = QUALITY[grade];
  const base = previous ?? freshState(now);
  let ease = base.ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (ease < 1.3) ease = 1.3;

  let repetitions = base.repetitions;
  let interval = base.interval;
  let lapses = base.lapses;
  let dueMs = now.getTime();

  if (quality < 3) {
    repetitions = 0;
    interval = 0;
    lapses += 1;
    dueMs = now.getTime() + AGAIN_MS;
  } else {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 6;
    else interval = Math.max(1, Math.round(interval * ease));
    if (grade === 'hard') interval = Math.max(1, Math.round(interval * 0.8));
    if (grade === 'easy') interval = Math.max(interval + 1, Math.round(interval * 1.3));
    repetitions += 1;
    dueMs = now.getTime() + interval * DAY_MS;
  }

  return {
    ease: Math.round(ease * 100) / 100,
    interval,
    repetitions,
    due: new Date(dueMs).toISOString(),
    lapses,
    reviews: base.reviews + 1,
    lastGrade: grade,
    updatedAt: now.toISOString(),
  };
}

export function isDue(state: SrsState | undefined, now = new Date()): boolean {
  if (!state) return true;
  return Date.parse(state.due) <= now.getTime();
}

export function reviewedOn(state: SrsState | undefined, day: string): boolean {
  return Boolean(state?.updatedAt && state.updatedAt.slice(0, 10) === day);
}
