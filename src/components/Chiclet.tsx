import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius } from '../theme';

type Tone = 'green' | 'blue' | 'white' | 'gray' | 'gold' | 'red' | 'selected' | 'correct' | 'wrong';

const TONES: Record<Tone, { bg: string; shadow: string; text: string; border: string }> = {
  green: { bg: colors.green, shadow: colors.greenShadow, text: colors.white, border: colors.green },
  blue: { bg: colors.blue, shadow: colors.blueShadow, text: colors.white, border: colors.blue },
  white: { bg: colors.white, shadow: '#D0D5DD', text: colors.ink, border: colors.line },
  gray: { bg: colors.gray, shadow: colors.grayShadow, text: colors.grayText, border: colors.gray },
  gold: { bg: colors.gold, shadow: colors.goldShadow, text: colors.ink, border: colors.gold },
  red: { bg: colors.red, shadow: colors.redShadow, text: colors.white, border: colors.red },
  selected: { bg: colors.blueSoft, shadow: colors.blueShadow, text: '#0B6E99', border: colors.blue },
  correct: { bg: colors.greenSoft, shadow: colors.greenShadow, text: '#2B6B00', border: colors.green },
  wrong: { bg: colors.redSoft, shadow: colors.redShadow, text: '#9B1C1C', border: colors.red },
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
  const down = pressed && !disabled;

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
            borderBottomColor: palette.shadow,
            borderBottomWidth: down ? 2 : 4,
            transform: [{ translateY: down ? 2 : 0 }],
          },
        ]}
      >
        <Text style={[styles.label, compact && styles.compactLabel, { color: palette.text }]} numberOfLines={3}>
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
    borderWidth: 2,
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
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  compactLabel: {
    fontSize: 15,
    lineHeight: 20,
  },
});
