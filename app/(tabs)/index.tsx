import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chiclet } from '../../src/components/Chiclet';
import { languageMeta } from '../../src/data';
import { useStore } from '../../src/state/store';
import { colors, radius } from '../../src/theme';

const NODES = [
  { n: 1, title: 'Lesson 1', shift: -36 },
  { n: 2, title: 'Lesson 2', shift: 52 },
  { n: 3, title: 'Lesson 3', shift: -20 },
  { n: 4, title: 'Lesson 4', shift: -64 },
  { n: 5, title: 'Lesson 5', shift: 28 },
];

export default function LearnScreen() {
  const store = useStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const meta = languageMeta(store.language);
  const unlocked = store.freeBrowse || store.passed[store.language];
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]} testID="home-learn">
      <View style={styles.header}>
        <Pressable
          testID="language-badge"
          accessibilityRole="button"
          accessibilityLabel={meta.label}
          onPress={() => router.push('/settings')}
          style={styles.badge}
        >
          <Text style={styles.badgeText}>{meta.badge}</Text>
        </Pressable>
        <View style={styles.stat}>
          <Text style={styles.statIcon}>🔥</Text>
          <Text style={styles.statValue} testID="streak-value">{store.streak}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statIcon}>⭐</Text>
          <Text style={styles.statValue} testID="xp-value">{store.xp}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statIcon}>❤️</Text>
          <Text style={styles.statValue} testID="hearts-value">{store.hearts}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Image source={require('../../assets/mascot/quokka-happy.png')} style={styles.mascot} />
          <View style={styles.bubble}>
            <Text style={styles.kicker}>Unit 1</Text>
            <Text style={styles.title}>First conversations</Text>
            <Text style={styles.sub}>{meta.label} · Lesson 1</Text>
          </View>
        </View>

        <View style={styles.path}>
          {NODES.map((node) => {
            const active = node.n === 1;
            const locked = node.n > 1 && !unlocked;
            return (
              <View key={node.n} style={[styles.nodeRow, { transform: [{ translateX: node.shift }] }]}>
                <Pressable
                  testID={node.n === 1 ? 'lesson-1' : `lesson-${node.n}`}
                  accessibilityRole="button"
                  accessibilityLabel={locked ? `${node.title} locked` : node.title}
                  onPress={() => {
                    if (node.n === 1) {
                      router.push('/lesson');
                      return;
                    }
                    if (locked) {
                      setNotice('Pass Lesson 1 mastery to unlock this lesson.');
                      return;
                    }
                    setNotice(`${node.title} opens after this Lesson 1 prototype.`);
                  }}
                  style={[
                    styles.node,
                    active && styles.nodeActive,
                    locked && styles.nodeLocked,
                  ]}
                >
                  <Text style={[styles.nodeNum, active && styles.nodeNumOn, locked && styles.nodeNumLocked]}>
                    {locked ? '🔒' : node.n}
                  </Text>
                </Pressable>
                <Text style={styles.nodeLabel}>{node.title}</Text>
              </View>
            );
          })}
        </View>

        {notice ? (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>{notice}</Text>
            <Chiclet label="OK" tone="green" compact onPress={() => setNotice(null)} />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: {
    height: 64,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderBottomWidth: 2,
    borderBottomColor: colors.line,
  },
  badge: {
    minWidth: 48,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.blue,
    borderBottomWidth: 4,
    borderBottomColor: colors.blueShadow,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  badgeText: {
    fontFamily: 'Nunito_800ExtraBold',
    color: colors.white,
    fontSize: 16,
  },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statIcon: { fontSize: 16 },
  statValue: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, color: colors.ink },
  body: { padding: 16, paddingBottom: 32 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  mascot: { width: 88, height: 88 },
  bubble: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    padding: 12,
  },
  kicker: { fontFamily: 'Nunito_800ExtraBold', color: colors.greenShadow, fontSize: 13 },
  title: { fontFamily: 'Nunito_800ExtraBold', color: colors.ink, fontSize: 20, marginTop: 2 },
  sub: { fontFamily: 'Nunito_700Bold', color: colors.muted, fontSize: 13, marginTop: 4 },
  path: { alignItems: 'center', gap: 16, paddingVertical: 8 },
  nodeRow: { alignItems: 'center', gap: 8 },
  node: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.line,
    borderBottomWidth: 4,
    borderBottomColor: '#D0D5DD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeActive: {
    backgroundColor: colors.green,
    borderColor: colors.green,
    borderBottomColor: colors.greenShadow,
  },
  nodeLocked: {
    backgroundColor: colors.locked,
    borderBottomColor: colors.grayShadow,
  },
  nodeNum: { fontFamily: 'Nunito_800ExtraBold', fontSize: 22, color: colors.muted },
  nodeNumOn: { color: colors.white },
  nodeNumLocked: { color: colors.muted },
  nodeLabel: { fontFamily: 'Nunito_800ExtraBold', color: colors.ink, fontSize: 14 },
  notice: {
    marginTop: 16,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    padding: 16,
    gap: 12,
  },
  noticeText: { fontFamily: 'Nunito_700Bold', color: colors.ink, fontSize: 15, lineHeight: 22 },
});
