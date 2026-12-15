import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII } from '../theme/theme';

interface StatusBadgeProps {
  label: string;
  tone?: 'teal' | 'red' | 'amber' | 'navy' | 'sky';
}

const TONE_MAP = {
  teal: { bg: COLORS.teal50, border: COLORS.teal500, text: COLORS.teal700 },
  red: { bg: COLORS.red50, border: COLORS.red500, text: COLORS.red600 },
  amber: { bg: COLORS.amber50, border: COLORS.amber600, text: COLORS.amber600 },
  navy: { bg: COLORS.navy800, border: COLORS.navy700, text: COLORS.white },
  sky: { bg: COLORS.sky100, border: COLORS.sky600, text: COLORS.sky600 },
};

export function StatusBadge({ label, tone = 'teal' }: StatusBadgeProps) {
  const palette = TONE_MAP[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg, borderColor: palette.border }]}>
      <Text style={[styles.text, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
