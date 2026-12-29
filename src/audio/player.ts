import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as FileSystem from 'expo-file-system/legacy';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import bundledText from './bundledText.json';
import { AUDIO, audioKey } from './catalog';
import type { LanguageId, VoiceId } from '../data/types';

let player: AudioPlayer | null = null;
let modeReady = false;

const TEXT_INDEX = bundledText as Partial<Record<LanguageId, Record<string, string>>>;

function mark(ok: boolean, detail: Record<string, unknown>) {
  const g = globalThis as typeof globalThis & {
    __opbAudio?: { plays: number; lastError: string | null; last: Record<string, unknown> | null };
  };
  if (!g.__opbAudio) g.__opbAudio = { plays: 0, lastError: null, last: null };
  if (ok) {
    g.__opbAudio.plays += 1;
    g.__opbAudio.last = detail;
    g.__opbAudio.lastError = null;
  } else {
    g.__opbAudio.lastError = String(detail.error ?? 'audio error');
  }
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\u3040-\u30ff]+/g, ' ')
    .trim();
}

function bundledId(lang: LanguageId, text: string): string | null {
  const table = TEXT_INDEX[lang] ?? {};
  if (table[text]) return table[text];
  const want = normalize(text);
  for (const [phrase, id] of Object.entries(table)) {
    if (normalize(phrase) === want) return id;
  }
  return null;
}

async function ensureMode() {
  if (modeReady) return;
  await setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'mixWithOthers',
  });
  modeReady = true;
}

async function playSource(source: number | string, rate: number) {
  await ensureMode();
  if (!player) player = createAudioPlayer(source);
  else player.replace(source);
  player.shouldCorrectPitch = true;
  player.setPlaybackRate(rate, 'high');
  await player.seekTo(0);
  player.play();
}

function cacheKey(lang: LanguageId, voice: VoiceId, text: string): string {
  return `${lang}-${voice}-${normalize(text).replace(/\s+/g, '-').slice(0, 80)}`;
}

async function cachedUri(lang: LanguageId, voice: VoiceId, text: string): Promise<string | null> {
  const key = cacheKey(lang, voice, text);
  if (Platform.OS === 'web') {
    if (typeof caches === 'undefined') return null;
    const cache = await caches.open('opb-audio');
    const hit = await cache.match(`/opb-audio/${key}.mp3`);
    if (!hit) return null;
    const blob = await hit.blob();
    return URL.createObjectURL(blob);
  }
  const dir = FileSystem.cacheDirectory;
  if (!dir) return null;
  const uri = `${dir}opb-audio/${key}.mp3`;
  const info = await FileSystem.getInfoAsync(uri);
  return info.exists ? uri : null;
}

async function speakFallback(lang: LanguageId, voice: VoiceId, text: string, rate: number) {
  const voices = await Promise.race([
    Speech.getAvailableVoicesAsync().catch(() => []),
    new Promise<Speech.Voice[]>((resolve) => setTimeout(() => resolve([]), 400)),
  ]);
  const locale = lang.toLowerCase();
  const gendered = voices.filter((item) => item.language?.toLowerCase().startsWith(locale.slice(0, 2)));
  const wantFemale = voice === 'female';
  const named = gendered.find((item) => {
    const name = `${item.name} ${item.identifier}`.toLowerCase();
    const female = /female|woman|raquel|elvira|nanami|denise|alice|elsa|anna|hedda|katja|samantha|karen/.test(name);
    const male = /male|man|duarte|alvaro|keita|henri|luca|giorgio|markus|stefan|daniel|thomas/.test(name);
    return item.language?.toLowerCase().startsWith(lang.toLowerCase()) && (wantFemale ? female : male);
  });
  const local = gendered.find((item) => item.language?.toLowerCase() === lang.toLowerCase());
  Speech.stop();
  Speech.speak(text, {
    language: lang,
    rate,
    pitch: wantFemale ? 1.05 : 0.92,
    voice: named?.identifier ?? local?.identifier,
  });
}

let speechGeneration = 0;

export function stopPlayback() {
  speechGeneration += 1;
  Speech.stop();
  try {
    player?.pause();
  } catch {
    // The player may already be released.
  }
}

let cachedVoices: Speech.Voice[] | null = null;

export async function speakUntilDone(
  lang: LanguageId,
  voice: VoiceId,
  text: string,
  rate: number,
): Promise<'done' | 'stopped'> {
  const spoken = text.trim();
  if (!spoken) return 'done';
  stopPlayback();
  const generation = speechGeneration;
  mark(true, { lang, voice, id: 'read-along', rate, source: 'speech', text: spoken.slice(0, 80) });
  if (!cachedVoices) {
    cachedVoices = await Promise.race([
      Speech.getAvailableVoicesAsync().catch(() => []),
      new Promise<Speech.Voice[]>((resolve) => setTimeout(() => resolve([]), 800)),
    ]);
  }
  if (generation !== speechGeneration) return 'stopped';
  const voices = cachedVoices;
  const wantFemale = voice === 'female';
  const named = voices.find((item) => {
    const name = `${item.name} ${item.identifier}`.toLowerCase();
    const female = /female|woman|raquel|elvira|nanami|denise|alice|elsa|anna|hedda|katja|samantha|karen/.test(name);
    const male = /male|man|duarte|alvaro|keita|henri|luca|giorgio|markus|stefan|daniel|thomas/.test(name);
    return item.language?.toLowerCase().startsWith(lang.toLowerCase()) && (wantFemale ? female : male);
  });
  const local = voices.find((item) => item.language?.toLowerCase() === lang.toLowerCase());
  return await new Promise<'done' | 'stopped'>((resolve) => {
    let settled = false;
    const started = Date.now();
    const estimate = Math.min(120000, Math.max(1600, spoken.length * (rate < 1 ? 95 : 58)));
    const finish = (status: 'done' | 'stopped') => {
      if (settled) return;
      settled = true;
      resolve(status);
    };
    const complete = () => {
      if (generation !== speechGeneration) {
        finish('stopped');
        return;
      }
      const elapsed = Date.now() - started;
      if (elapsed < Math.min(700, estimate * 0.35)) {
        setTimeout(() => finish(generation === speechGeneration ? 'done' : 'stopped'), Math.max(0, estimate - elapsed));
        return;
      }
      finish('done');
    };
    const timeout = setTimeout(() => finish(generation === speechGeneration ? 'done' : 'stopped'), estimate + 4000);
    Speech.speak(spoken, {
      language: lang,
      rate,
      pitch: wantFemale ? 1.05 : 0.92,
      voice: named?.identifier ?? local?.identifier,
      onDone: () => {
        clearTimeout(timeout);
        complete();
      },
      onStopped: () => {
        clearTimeout(timeout);
        finish('stopped');
      },
      onError: () => {
        clearTimeout(timeout);
        complete();
      },
    });
  });
}

export async function playClip(
  lang: LanguageId,
  voice: VoiceId,
  id: string,
  rate: number,
  text?: string,
): Promise<void> {
  const spoken = text?.trim() || '';
  try {
    Speech.stop();
    const direct = AUDIO[audioKey(lang, voice, id)];
    if (direct != null) {
      await playSource(direct, rate);
      mark(true, { lang, voice, id, rate, source: 'bundle' });
      return;
    }
    if (spoken) {
      const matched = bundledId(lang, spoken);
      const bundled = matched ? AUDIO[audioKey(lang, voice, matched)] : null;
      if (bundled != null) {
        await playSource(bundled, rate);
        mark(true, { lang, voice, id, rate, source: 'bundle-text' });
        return;
      }
      const cached = await cachedUri(lang, voice, spoken);
      if (cached) {
        await playSource(cached, rate);
        mark(true, { lang, voice, id, rate, source: 'cache' });
        return;
      }
      await speakFallback(lang, voice, spoken, rate);
      mark(true, { lang, voice, id, rate, source: 'speech' });
      return;
    }
    throw new Error(`Missing audio ${lang} ${voice} ${id}`);
  } catch (error) {
    mark(false, { error: error instanceof Error ? error.message : String(error) });
    throw error;
  }
}
