import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAccess } from '../billing/AccessProvider';
import { colors } from '../theme';

export function TrialBanner() {
  const access = useAccess();
  const router = useRouter();
  if (!access.showReminder) return null;
  const unit = access.daysLeft === 1 ? 'day' : 'days';
  return (
    <View style={styles.banner} testID="trial-banner">
      <Text style={styles.text}>
        {access.daysLeft} {unit} left in your free month.
      </Text>
      <Pressable testID="trial-banner-unlock" onPress={() => router.push('/unlock')} style={styles.button}>
        <Text style={styles.buttonText}>Unlock Lifetime — {access.priceString}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#FFF8E1',
    borderBottomWidth: 2,
    borderBottomColor: '#F3E2A8',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  text: { fontFamily: 'Nunito_700Bold', fontSize: 14, color: colors.ink },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: colors.gold,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  buttonText: { fontFamily: 'Nunito_800ExtraBold', fontSize: 13, color: colors.ink },
});
