export type QaOverride = {
  trialDay: number | null;
  lifetime: boolean;
};

const EMPTY: QaOverride = { trialDay: null, lifetime: false };

function readSearch(): string {
  if (typeof window === 'undefined') return '';
  return window.location?.search ?? '';
}

export function readQaOverride(): QaOverride {
  if (typeof window === 'undefined') return EMPTY;
  try {
    const params = new URLSearchParams(readSearch());
    const trialRaw = params.get('trialDay');
    const lifetimeRaw = params.get('lifetime');
    const trialDay = trialRaw && /^\d+$/.test(trialRaw) ? Number(trialRaw) : null;
    const lifetime = lifetimeRaw === '1' || lifetimeRaw === 'true';
    if (trialDay || lifetime) {
      const next = { trialDay, lifetime };
      window.sessionStorage?.setItem('opb-qa-access', JSON.stringify(next));
      return next;
    }
    const saved = window.sessionStorage?.getItem('opb-qa-access');
    if (!saved) return EMPTY;
    const parsed = JSON.parse(saved) as QaOverride;
    return {
      trialDay: typeof parsed.trialDay === 'number' ? parsed.trialDay : null,
      lifetime: Boolean(parsed.lifetime),
    };
  } catch {
    return EMPTY;
  }
}
