import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useStore } from '../state/store';
import { configureBilling, listenForBilling, purchaseLifetime, restoreLifetime, type PurchaseResult, type RestoreResult } from './purchases';
import { readQaOverride } from './qa';
import { collectProgressStats } from './collect';
import { FALLBACK_PRICE, trialSnapshot, trialStatusLabel, type TrialSnapshot } from './trial';
import type { ProgressSummary } from './stats';

type Access = TrialSnapshot & {
  ready: boolean;
  lifetime: boolean;
  priceString: string;
  statusLabel: string;
  stats: ProgressSummary;
  busy: boolean;
  feedback: string | null;
  unlock: () => Promise<PurchaseResult>;
  restore: () => Promise<RestoreResult>;
};

const Ctx = createContext<Access | null>(null);

export function AccessProvider({ children }: { children: React.ReactNode }) {
  const store = useStore();
  const [billingReady, setBillingReady] = useState(false);
  const [nativeLifetime, setNativeLifetime] = useState(false);
  const [priceString, setPriceString] = useState(FALLBACK_PRICE);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const qa = useMemo(() => readQaOverride(), []);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!store.ready) return;
    if (!store.trialStartedAt) store.startTrial(new Date().toISOString());
  }, [store.ready, store.trialStartedAt]);

  useEffect(() => {
    let alive = true;
    const timeout = setTimeout(() => {
      if (alive) setBillingReady(true);
    }, 4000);
    configureBilling()
      .then((snapshot) => {
        if (!alive) return;
        setNativeLifetime(snapshot.lifetime);
        setPriceString(snapshot.priceString || FALLBACK_PRICE);
        if (snapshot.lifetime) store.setLifetimeUnlocked(true);
        if (snapshot.firstSeen) store.startTrial(snapshot.firstSeen);
      })
      .catch(() => undefined)
      .finally(() => {
        clearTimeout(timeout);
        if (alive) setBillingReady(true);
      });
    const stop = listenForBilling((snapshot) => {
      setNativeLifetime(snapshot.lifetime);
      if (snapshot.priceString) setPriceString(snapshot.priceString);
      if (snapshot.lifetime) store.setLifetimeUnlocked(true);
    });
    return () => {
      alive = false;
      clearTimeout(timeout);
      stop();
    };
    // Billing starts once the store is ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.ready]);

  const lifetime = qa.lifetime || nativeLifetime || store.lifetimeUnlocked;
  const startedAt = store.trialStartedAt ?? new Date().toISOString();
  const snapshot = trialSnapshot(startedAt, lifetime, now, qa.trialDay);
  const stats = useMemo(
    () =>
      collectProgressStats({
        progress: store.progress,
        srs: store.srs,
        knownLemmas: store.knownLemmas,
        bookCards: store.bookCards,
        bookProgress: store.bookProgress,
        streak: store.streak,
        bestStreak: store.bestStreak,
      }),
    [store.bestStreak, store.bookCards, store.bookProgress, store.knownLemmas, store.progress, store.srs, store.streak],
  );

  const value = useMemo<Access>(
    () => ({
      ...snapshot,
      ready: store.ready && billingReady && Boolean(store.trialStartedAt),
      lifetime,
      priceString,
      statusLabel: trialStatusLabel(snapshot, lifetime),
      stats,
      busy,
      feedback,
      unlock: async () => {
        setBusy(true);
        setFeedback(null);
        const result = await purchaseLifetime();
        setBusy(false);
        if (result.kind === 'purchased') {
          store.setLifetimeUnlocked(true);
          setNativeLifetime(true);
          setFeedback('Lifetime unlock is active.');
        } else if (result.kind === 'cancelled') {
          setFeedback(null);
        } else {
          setFeedback(result.message);
        }
        return result;
      },
      restore: async () => {
        setBusy(true);
        setFeedback(null);
        const result = await restoreLifetime();
        setBusy(false);
        if (result.kind === 'restored') {
          store.setLifetimeUnlocked(true);
          setNativeLifetime(true);
          setFeedback('Lifetime purchase restored.');
        } else {
          setFeedback(result.message);
        }
        return result;
      },
    }),
    [billingReady, busy, feedback, lifetime, priceString, snapshot, stats, store],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAccess() {
  const value = useContext(Ctx);
  if (!value) throw new Error('Access missing');
  return value;
}
