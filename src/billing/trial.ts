export const TRIAL_DAYS = 30;
export const DAY_MS = 24 * 60 * 60 * 1000;
export const FALLBACK_PRICE = '£15.99';
export const LOCAL_PRICES = { gbp: '£15.99', eur: '€17.99', usd: '$16.99' } as const;

export function fallbackPriceFor(locale?: string | null): string {
  const value = (locale ?? '').toLowerCase();
  if (value.startsWith('en-gb') || value === 'en-gb' || value.startsWith('en_gb')) return LOCAL_PRICES.gbp;
  if (value.startsWith('en-us') || value.startsWith('en_us')) return LOCAL_PRICES.usd;
  if (/^(pt|es|fr|it|de|en-ie|nl|fi|el)/.test(value)) return LOCAL_PRICES.eur;
  if (value.startsWith('ja')) return LOCAL_PRICES.usd;
  return LOCAL_PRICES.gbp;
}
export const LIFETIME_ENTITLEMENT = 'lifetime_unlock';
export const LIFETIME_PACKAGE = '$rc_lifetime';
export const LIFETIME_PRODUCT = 'onepercentbetter_lifetime_unlock';

export type TrialSnapshot = {
  trialDay: number;
  daysLeft: number;
  active: boolean;
  showReminder: boolean;
  locked: boolean;
};

export function parseInstant(value: string | null | undefined): number | null {
  if (!value) return null;
  const time = Date.parse(value);
  if (!Number.isFinite(time) || time <= 0) return null;
  return time;
}

export function earliestInstant(values: Array<string | null | undefined>, now = Date.now()): string | null {
  const times = values
    .map((value) => parseInstant(value))
    .filter((value): value is number => value != null && value <= now + DAY_MS);
  if (!times.length) return null;
  return new Date(Math.min(...times)).toISOString();
}

export function trialDayNumber(startedAt: string, now = Date.now()): number {
  const start = parseInstant(startedAt);
  if (start == null) return 1;
  const elapsed = Math.max(0, now - start);
  return Math.floor(elapsed / DAY_MS) + 1;
}

export function trialSnapshot(startedAt: string, lifetime: boolean, now = Date.now(), trialDayOverride?: number | null): TrialSnapshot {
  const trialDay = trialDayOverride && trialDayOverride > 0 ? Math.floor(trialDayOverride) : trialDayNumber(startedAt, now);
  const daysLeft = Math.max(0, TRIAL_DAYS - trialDay + 1);
  const active = trialDay <= TRIAL_DAYS;
  return {
    trialDay,
    daysLeft: active ? daysLeft : 0,
    active,
    showReminder: !lifetime && active && trialDay >= 24,
    locked: !lifetime && !active,
  };
}

export function trialStatusLabel(snapshot: TrialSnapshot, lifetime: boolean): string {
  if (lifetime) return 'Lifetime Member ✓';
  if (!snapshot.active) return 'Free month ended';
  const unit = snapshot.daysLeft === 1 ? 'day' : 'days';
  return `Free month · ${snapshot.daysLeft} ${unit} left`;
}
