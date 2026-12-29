import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, fonts, radius } from '../theme';

type Tone = 'green' | 'blue' | 'white' | 'gray' | 'gold' | 'red' | 'selected' | 'correct' | 'wrong';

const TONES: Record<Tone, { bg: string; text: string; border: string }> = {
  green: { bg: colors.accent, text: colors.paper, border: colors.accent },
  blue: { bg: colors.accent, text: colors.paper, border: colors.accent },
  white: { bg: colors.paper, text: colors.ink, border: colors.line },
  gray: { bg: colors.gray, text: colors.grayText, border: colors.gray },
  gold: { bg: colors.accentSoft, text: colors.accent, border: colors.accentSoft },
  red: { bg: colors.red, text: colors.paper, border: colors.red },
  selected: { bg: colors.accentSoft, text: colors.ink, border: colors.accent },
  correct: { bg: colors.accentSoft, text: colors.accent, border: colors.accent },
  wrong: { bg: colors.redSoft, text: colors.red, border: colors.red },
};

export function Chiclet({
  label,
  onPress,
  tone = 'white',
  disabled,
  testID,
  style,
  compact,
}: {
  label: string;
  onPress?: () => void;
  tone?: Tone;
  disabled?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}) {
  const [pressed, setPressed] = useState(false);
  const palette = TONES[disabled ? 'gray' : tone];

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[styles.wrap, style]}
    >
      <View
        style={[
          styles.face,
          compact && styles.compact,
          {
            backgroundColor: palette.bg,
            borderColor: palette.border,
            opacity: pressed && !disabled ? 0.86 : 1,
          },
        ]}
      >
        <Text style={[styles.label, compact && styles.compactLabel, { color: palette.text }]} numberOfLines={6}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
  face: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: {
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  label: {
    fontFamily: fonts.sansBold,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  compactLabel: {
    fontSize: 15,
    lineHeight: 20,
  },
});
