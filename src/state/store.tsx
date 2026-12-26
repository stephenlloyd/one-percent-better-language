import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { LanguageId, MasteryGate, VoiceId } from '../data/types';

const KEY = 'opb-state-v1';

export type AppState = {
  language: LanguageId;
  voice: VoiceId;
  mastery: MasteryGate;
  freeBrowse: boolean;
  xp: number;
  streak: number;
  hearts: number;
  passed: Record<LanguageId, boolean>;
};

const DEFAULTS: AppState = {
  language: 'pt-PT',
  voice: 'female',
  mastery: 90,
  freeBrowse: false,
  xp: 0,
  streak: 0,
  hearts: 5,
  passed: { 'pt-PT': false, 'es-ES': false, 'ja-JP': false, 'fr-FR': false },
};

type Store = AppState & {
  ready: boolean;
  setLanguage: (language: LanguageId) => void;
  setVoice: (voice: VoiceId) => void;
  setMastery: (mastery: MasteryGate) => void;
  setFreeBrowse: (freeBrowse: boolean) => void;
  setHearts: (hearts: number) => void;
  recordResult: (input: { passed: boolean; xpGain: number }) => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!alive || !raw) return;
        const parsed = JSON.parse(raw) as Partial<AppState>;
        setState({ ...DEFAULTS, ...parsed, passed: { ...DEFAULTS.passed, ...parsed.passed } });
      })
      .catch(() => undefined)
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => undefined);
  }, [ready, state]);

  const value = useMemo<Store>(
    () => ({
      ...state,
      ready,
      setLanguage: (language) => setState((prev) => ({ ...prev, language })),
      setVoice: (voice) => setState((prev) => ({ ...prev, voice })),
      setMastery: (mastery) => setState((prev) => ({ ...prev, mastery })),
      setFreeBrowse: (freeBrowse) => setState((prev) => ({ ...prev, freeBrowse })),
      setHearts: (hearts) => setState((prev) => ({ ...prev, hearts })),
      recordResult: ({ passed, xpGain }) =>
        setState((prev) => ({
          ...prev,
          xp: prev.xp + xpGain,
          streak: passed ? prev.streak + 1 : prev.streak,
          hearts: 5,
          passed: passed ? { ...prev.passed, [prev.language]: true } : prev.passed,
        })),
    }),
    [ready, state],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const value = useContext(Ctx);
  if (!value) throw new Error('Store missing');
  return value;
}
