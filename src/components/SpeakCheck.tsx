import {
  AudioModule,
  createAudioPlayer,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import React, { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { playClip } from '../audio/player';
import { scriptLabel } from '../data/script';
import type { LanguageId, Phrase, ScriptMode, VoiceId } from '../data/types';
import { speechMatches } from '../speech/match';
import { listenOnce, speechRecognitionAvailable } from '../speech/recognize';
import { colors, radius } from '../theme';
import { AudioButtons } from './AudioButtons';
import { Chiclet } from './Chiclet';

export function SpeakCheck({
  lang,
  voice,
  phrase,
  scriptMode = 'both',
  onDone,
}: {
  lang: LanguageId;
  voice: VoiceId;
  phrase: Phrase;
  scriptMode?: ScriptMode;
  onDone: (result: { skipped: boolean; ok: boolean }) => void;
}) {
  const recorder = useAudioRecorder(RecordingPresets.LOW_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  const [status, setStatus] = useState('Hear the model, then say the phrase.');
  const [heard, setHeard] = useState('');
  const [busy, setBusy] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const webRecognition = Platform.OS === 'web' && speechRecognitionAvailable();

  async function hearModel() {
    await playClip(lang, voice, phrase.id, 1, phrase.target);
  }

  async function speakNow() {
    setBusy(true);
    setStatus('Listening…');
    try {
      const result = await listenOnce(lang);
      setHeard(result.transcript);
      const ok = speechMatches(result.transcript, phrase.target) || Boolean(phrase.romaji && speechMatches(result.transcript, phrase.romaji));
      setStatus(ok ? 'That matched the model.' : 'Not quite yet. Try again or skip the mic.');
      if (ok) onDone({ skipped: false, ok: true });
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not hear that. Try again or skip.');
    } finally {
      setBusy(false);
    }
  }

  async function toggleRecord() {
    setBusy(true);
    try {
      if (recorderState.isRecording) {
        await recorder.stop();
        setRecorded(true);
        setStatus('Play your recording, compare it with the model, then rate yourself.');
        await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
      } else {
        const permission = await AudioModule.requestRecordingPermissionsAsync();
        if (!permission.granted) {
          setStatus('Microphone permission is off. You can still compare by ear and rate yourself.');
          setRecorded(true);
          return;
        }
        await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
        await recorder.prepareToRecordAsync();
        recorder.record();
        setStatus('Recording… tap again when you finish.');
      }
    } catch {
      setStatus('Recording is unavailable here. Hear the model, say the phrase, then rate yourself.');
      setRecorded(true);
    } finally {
      setBusy(false);
    }
  }

  async function playMine() {
    if (!recorder.uri) {
      setStatus('No recording yet. You can still rate yourself after saying the phrase.');
      return;
    }
    const mine = createAudioPlayer(recorder.uri);
    mine.play();
  }

  return (
    <View style={styles.wrap} testID="speak-check">
      <Text style={styles.kicker}>Speak & Check</Text>
      <Text style={styles.target} testID="speak-target">
        {lang === 'ja-JP' ? scriptLabel(phrase.target, phrase.romaji, scriptMode) : phrase.target}
      </Text>
      {phrase.en ? <Text style={styles.gloss}>{phrase.en}</Text> : null}
      <AudioButtons lang={lang} voice={voice} phraseId={phrase.id} text={phrase.target} />
      <Text style={styles.status} testID="speak-status">
        {status}
      </Text>
      {heard ? (
        <Text style={styles.heard} testID="speak-heard">
          Heard: {heard}
        </Text>
      ) : null}

      {webRecognition ? (
        <Chiclet testID="speak-listen" label={busy ? 'LISTENING…' : 'SPEAK'} tone="blue" disabled={busy} onPress={speakNow} />
      ) : (
        <>
          <Chiclet
            testID="speak-record"
            label={recorderState.isRecording ? 'STOP RECORDING' : 'TAP TO RECORD'}
            tone="blue"
            disabled={busy}
            onPress={toggleRecord}
          />
          {recorded ? <Chiclet testID="speak-playback" label="PLAY MY RECORDING" tone="white" onPress={playMine} /> : null}
          {recorded ? (
            <View style={styles.rates}>
              <Chiclet testID="speak-got-it" label="Got it" tone="green" onPress={() => onDone({ skipped: false, ok: true })} />
              <Chiclet testID="speak-almost" label="Almost" tone="gold" onPress={() => onDone({ skipped: false, ok: true })} />
              <Chiclet testID="speak-again" label="Not yet" tone="white" onPress={() => setStatus('Hear the model and try once more.')} />
            </View>
          ) : null}
        </>
      )}

      <Chiclet testID="speak-model" label="HEAR MODEL" tone="white" compact onPress={() => hearModel().catch(() => undefined)} />
      <Chiclet testID="speak-skip" label="Skip mic" tone="gray" onPress={() => onDone({ skipped: true, ok: true })} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
  },
  kicker: { fontFamily: 'SourceSans3_600SemiBold', color: colors.accent, fontSize: 13, letterSpacing: 0.3 },
  target: { fontFamily: 'Fraunces_600SemiBold', color: colors.ink, fontSize: 28, lineHeight: 34, letterSpacing: -0.5 },
  romaji: { fontFamily: 'SourceSans3_600SemiBold', color: colors.muted, fontSize: 15 },
  gloss: { fontFamily: 'SourceSans3_600SemiBold', color: colors.ink, fontSize: 15 },
  status: { fontFamily: 'SourceSans3_600SemiBold', color: colors.muted, fontSize: 14, lineHeight: 20 },
  heard: { fontFamily: 'SourceSans3_700Bold', color: colors.ink, fontSize: 15 },
  rates: { gap: 8 },
});
