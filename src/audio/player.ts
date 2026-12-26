import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { AUDIO, audioKey } from './catalog';
import type { LanguageId, VoiceId } from '../data/types';

let player: AudioPlayer | null = null;
let modeReady = false;

async function ensureMode() {
  if (modeReady) return;
  await setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'mixWithOthers',
  });
  modeReady = true;
}

function mark(ok: boolean, detail: Record<string, unknown>) {
  const g = globalThis as typeof globalThis & {
    __opbAudio?: { plays: number; lastError: string | null; last: Record<string, unknown> | null };
  };
  if (!g.__opbAudio) {
    g.__opbAudio = { plays: 0, lastError: null, last: null };
  }
  if (ok) {
    g.__opbAudio.plays += 1;
    g.__opbAudio.last = detail;
    g.__opbAudio.lastError = null;
  } else {
    g.__opbAudio.lastError = String(detail.error ?? 'audio error');
  }
}

export async function playClip(
  lang: LanguageId,
  voice: VoiceId,
  id: string,
  rate: number,
): Promise<void> {
  const source = AUDIO[audioKey(lang, voice, id)];
  if (source == null) {
    const error = `Missing audio ${lang} ${voice} ${id}`;
    mark(false, { error });
    throw new Error(error);
  }
  try {
    await ensureMode();
    if (!player) {
      player = createAudioPlayer(source);
    } else {
      player.replace(source);
    }
    player.shouldCorrectPitch = true;
    player.setPlaybackRate(rate, 'high');
    await player.seekTo(0);
    player.play();
    mark(true, { lang, voice, id, rate });
  } catch (error) {
    mark(false, { error: error instanceof Error ? error.message : String(error) });
    throw error;
  }
}
