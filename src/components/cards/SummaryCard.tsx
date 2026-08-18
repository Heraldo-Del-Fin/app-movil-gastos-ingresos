import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../ui/ThemedText';
import { SPACING, RADIUS, FONT_WEIGHT, FONT_SIZE } from '../../constants/theme';
import { formatCurrency } from '../../services/calculations';
import { Currency } from '../../types/finance';
import { useTheme } from '../../context/ThemeContext';

interface SummaryCardProps {
  title: string;
  amount: number;
  currency?: Currency;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  subtitle?: string;
  compact?: boolean;
}

export function SummaryCard({
  title,
  amount,
  currency = 'COP',
  icon,
  color,
  subtitle,
  compact = false,
}: SummaryCardProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderLeftColor: color,
        },
      ]}
    >
      <View style={[styles.iconWrapper, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={compact ? 18 : 22} color={color} />
      </View>
      <View style={styles.content}>
        <ThemedText variant="caption" style={[styles.title, { color: colors.textTertiary }]}>
          {title}
        </ThemedText>
        <ThemedText style={[styles.amount, { color: colors.textPrimary }, compact && styles.amountCompact]}>
          {formatCurrency(amount, currency)}
        </ThemedText>
        {subtitle && (
          <ThemedText variant="caption" style={[styles.subtitle, { color: colors.textTertiary }]}>
            {subtitle}
          </ThemedText>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    borderLeftWidth: 3,
    borderWidth: 1,
    flex: 1,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontSize: FONT_SIZE.xs,
  },
  amount: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
  },
  amountCompact: {
    fontSize: FONT_SIZE.md,
  },
  subtitle: {
    marginTop: 1,
  },
});
