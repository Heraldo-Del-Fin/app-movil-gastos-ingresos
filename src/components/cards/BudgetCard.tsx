import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../ui/ThemedText';
import { SPACING, RADIUS, FONT_WEIGHT, FONT_SIZE } from '../../constants/theme';
import { BudgetWithSpending } from '../../types/finance';
import { formatCurrency } from '../../services/calculations';
import { useTheme } from '../../context/ThemeContext';

interface BudgetCardProps {
  budget: BudgetWithSpending;
  onPress?: () => void;
  onDelete?: () => void;
}

export function BudgetCard({ budget, onPress, onDelete }: BudgetCardProps) {
  const { colors } = useTheme();

  const progressColor = budget.isOverBudget
    ? colors.danger
    : budget.isNearLimit
    ? colors.warning
    : colors.primary;

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.iconWrapper, { backgroundColor: budget.categoryColor + '22' }]}>
          <Ionicons name={budget.categoryIcon as any} size={20} color={budget.categoryColor} />
        </View>
        <View style={styles.headerText}>
          <ThemedText style={styles.name}>{budget.categoryName}</ThemedText>
          <ThemedText variant="caption">
            Presupuesto {PERIOD_LABELS[budget.period]}
          </ThemedText>
        </View>
        {(budget.isOverBudget || budget.isNearLimit) && (
          <Ionicons
            name={budget.isOverBudget ? 'warning' : 'alert-circle'}
            size={18}
            color={budget.isOverBudget ? colors.danger : colors.warning}
          />
        )}
        {onDelete && (
          <TouchableOpacity onPress={onDelete} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="trash-outline" size={16} color={colors.textTertiary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Barra de progreso */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressBg, { backgroundColor: colors.surfaceElevated }]}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.min(100, budget.percentage)}%`, backgroundColor: progressColor },
            ]}
          />
        </View>
        <ThemedText variant="caption" style={{ color: progressColor, fontWeight: FONT_WEIGHT.medium }}>
          {budget.percentage.toFixed(0)}%
        </ThemedText>
      </View>

      {/* Montos */}
      <View style={styles.amounts}>
        <View>
          <ThemedText variant="caption">Gastado</ThemedText>
          <ThemedText style={[styles.amount, { color: progressColor }]}>
            {formatCurrency(budget.spent, 'COP')}
          </ThemedText>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <ThemedText variant="caption">Presupuestado</ThemedText>
          <ThemedText style={styles.amount}>
            {formatCurrency(budget.amount, 'COP')}
          </ThemedText>
        </View>
      </View>

      {budget.isOverBudget && (
        <View style={[styles.alert, { backgroundColor: colors.expenseBg }]}>
          <Ionicons name="warning" size={12} color={colors.danger} />
          <ThemedText style={[styles.alertText, { color: colors.danger }]}>
            Excedido en {formatCurrency(budget.spent - budget.amount, 'COP')}
          </ThemedText>
        </View>
      )}
    </TouchableOpacity>
  );
}

const PERIOD_LABELS: Record<string, string> = {
  monthly: 'mensual',
  weekly: 'semanal',
  yearly: 'anual',
};

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.md,
    borderWidth: 1,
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
  name: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  progressBg: {
    flex: 1,
    height: 6,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  amounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  amount: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
  },
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.sm,
  },
  alertText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
  },
});
