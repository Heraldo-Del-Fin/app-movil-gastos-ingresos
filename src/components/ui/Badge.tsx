import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemedText } from './ThemedText';
import { COLORS, SPACING, RADIUS, FONT_SIZE, FONT_WEIGHT } from '../../constants/theme';
import { MovementType } from '../../types/finance';

interface BadgeProps {
  type: MovementType | 'neutral';
  label?: string;
  size?: 'sm' | 'md';
}

const TYPE_CONFIG = {
  income: { color: COLORS.income, bg: COLORS.incomeBg, label: 'Ingreso' },
  expense: { color: COLORS.expense, bg: COLORS.expenseBg, label: 'Gasto' },
  transfer: { color: COLORS.transfer, bg: COLORS.transferBg, label: 'Transferencia' },
  neutral: { color: COLORS.textSecondary, bg: COLORS.surfaceElevated, label: '' },
};

export function Badge({ type, label, size = 'md' }: BadgeProps) {
  const config = TYPE_CONFIG[type];
  const displayLabel = label ?? config.label;

  return (
    <View style={[styles.base, { backgroundColor: config.bg }, size === 'sm' && styles.sm]}>
      <View style={[styles.dot, { backgroundColor: config.color }]} />
      <ThemedText
        style={[styles.text, { color: config.color }, size === 'sm' && styles.textSm]}
      >
        {displayLabel}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: 3,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  sm: {
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },
  textSm: {
    fontSize: 10,
  },
});
