import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../ui/ThemedText';
import { SPACING, RADIUS, FONT_WEIGHT, FONT_SIZE } from '../../constants/theme';
import { AccountWithBalance } from '../../types/finance';
import { formatCurrency, formatCompact } from '../../services/calculations';
import { useTheme } from '../../context/ThemeContext';

interface AccountCardProps {
  account: AccountWithBalance;
  onPress?: () => void;
  compact?: boolean;
}

export function AccountCard({ account, onPress, compact = false }: AccountCardProps) {
  const { colors } = useTheme();
  const isNegative = account.balance < 0;

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        compact && styles.compact,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.iconWrapper, { backgroundColor: account.color + '22' }]}>
          <Ionicons name={account.icon as any} size={20} color={account.color} />
        </View>
        <View style={styles.headerText}>
          <ThemedText style={styles.accountName} numberOfLines={1}>
            {account.name}
          </ThemedText>
          <ThemedText variant="caption" style={{ color: colors.textTertiary }}>
            {ACCOUNT_TYPE_LABELS[account.type]} · {account.currency}
          </ThemedText>
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
      </View>

      {/* Balance */}
      <ThemedText
        style={[
          styles.balance,
          { color: isNegative ? colors.expense : colors.textPrimary },
        ]}
      >
        {formatCurrency(account.balance, account.currency)}
      </ThemedText>

      {/* Stats (solo en modo completo) */}
      {!compact && (
        <View style={[styles.stats, { borderTopColor: colors.border }]}>
          <View style={styles.stat}>
            <Ionicons name="arrow-down-circle" size={14} color={colors.income} />
            <ThemedText variant="caption" style={{ color: colors.income }}>
              {formatCompact(account.totalIncome, account.currency)}
            </ThemedText>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.stat}>
            <Ionicons name="arrow-up-circle" size={14} color={colors.expense} />
            <ThemedText variant="caption" style={{ color: colors.expense }}>
              {formatCompact(account.totalExpenses, account.currency)}
            </ThemedText>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  checking: 'Corriente',
  savings: 'Ahorros',
  cash: 'Efectivo',
  credit: 'Crédito',
};

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.sm,
    borderWidth: 1,
  },
  compact: {
    padding: SPACING.sm + 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  accountName: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
  },
  balance: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: -0.5,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingTop: SPACING.xs,
    borderTopWidth: 1,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 16,
  },
});
