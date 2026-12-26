import React from 'react';
import { StyleSheet, View } from 'react-native';
import { playClip } from '../audio/player';
import type { LanguageId, VoiceId } from '../data/types';
import { Chiclet } from './Chiclet';

export function AudioButtons({
  lang,
  voice,
  phraseId,
  text,
}: {
  lang: LanguageId;
  voice: VoiceId;
  phraseId: string;
  text: string;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.half}>
        <Chiclet
          testID="audio-normal"
          label="Normal"
          tone="blue"
          compact
          onPress={() => {
            playClip(lang, voice, phraseId, 1, text).catch(() => undefined);
          }}
        />
      </View>
      <View style={styles.half}>
        <Chiclet
          testID="audio-slow"
          label="Slow"
          tone="blue"
          compact
          onPress={() => {
            playClip(lang, voice, phraseId, 0.72, text).catch(() => undefined);
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  half: {
    flex: 1,
  },
});
