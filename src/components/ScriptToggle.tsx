import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { ScriptMode } from '../data/types';
import { useStore } from '../state/store';
import { colors } from '../theme';

const ORDER: ScriptMode[] = ['both', 'romaji', 'kana'];

export const SCRIPT_LABEL: Record<ScriptMode, string> = {
  both: 'Kana + Romaji',
  romaji: 'Romaji',
  kana: 'Kana',
};

export function ScriptToggle({ compact }: { compact?: boolean }) {
  const store = useStore();
  if (store.language !== 'ja-JP') return null;
  return (
    <Pressable
      testID="script-toggle"
      accessibilityRole="button"
      accessibilityLabel={`Japanese script ${SCRIPT_LABEL[store.scriptMode]}`}
      onPress={() => {
        const index = ORDER.indexOf(store.scriptMode);
        store.setScriptMode(ORDER[(index + 1) % ORDER.length]);
      }}
      style={[styles.pill, compact && styles.compact]}
    >
      <Text style={styles.text}>{SCRIPT_LABEL[store.scriptMode]}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: 36,
    borderRadius: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F6E7DF',
    borderWidth: 1,
    borderColor: colors.green,
  },
  compact: { minHeight: 32, paddingHorizontal: 8 },
  text: { fontFamily: 'SourceSans3_700Bold', color: colors.greenShadow, fontSize: 12 },
});
