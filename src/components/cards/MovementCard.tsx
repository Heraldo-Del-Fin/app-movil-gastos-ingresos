import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../ui/ThemedText';
import { SPACING, RADIUS, FONT_WEIGHT, FONT_SIZE } from '../../constants/theme';
import { MovementWithDetails } from '../../types/finance';
import { formatCurrency } from '../../services/calculations';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { useTheme } from '../../context/ThemeContext';

interface MovementCardProps {
  movement: MovementWithDetails;
  onPress?: () => void;
  onLongPress?: () => void;
}

export function MovementCard({ movement, onPress, onLongPress }: MovementCardProps) {
  const { colors } = useTheme();
  const isIncome = movement.type === 'income';
  const isTransfer = movement.type === 'transfer';

  const amountColor = isIncome
    ? colors.income
    : isTransfer
    ? colors.transfer
    : colors.expense;

  const amountPrefix = isIncome ? '+' : isTransfer ? '↔ ' : '-';

  let dateLabel = '';
  try {
    dateLabel = format(parseISO(movement.date), "d 'de' MMM", { locale: es });
  } catch {
    dateLabel = movement.date;
  }

  const transferRouteLabel = isTransfer
    ? `${movement.accountName} → ${movement.transferToAccountName || 'Efectivo'}`
    : movement.accountName;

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
      onLongPress={onLongPress}
      activeOpacity={0.75}
    >
      {/* Icono de categoría */}
      <View
        style={[
          styles.iconWrapper,
          {
            backgroundColor: isTransfer
              ? colors.transfer + '22'
              : movement.categoryColor + '22',
          },
        ]}
      >
        <Ionicons
          name={isTransfer ? 'swap-horizontal' : (movement.categoryIcon as any)}
          size={22}
          color={isTransfer ? colors.transfer : movement.categoryColor}
        />
      </View>

      {/* Info */}
      <View style={styles.info}>
        <ThemedText style={styles.description} numberOfLines={1}>
          {movement.description}
        </ThemedText>
        <View style={styles.meta}>
          {isTransfer ? (
            <ThemedText variant="caption" style={{ color: colors.transfer, fontWeight: FONT_WEIGHT.medium }}>
              {transferRouteLabel}
            </ThemedText>
          ) : (
            <ThemedText variant="caption" style={{ color: colors.textTertiary }}>
              {movement.categoryName}
            </ThemedText>
          )}
          <View style={[styles.dot, { backgroundColor: colors.textTertiary }]} />
          <ThemedText variant="caption">{dateLabel}</ThemedText>
        </View>
      </View>

      {/* Monto */}
      <View style={styles.amountSection}>
        <ThemedText style={[styles.amount, { color: amountColor }]}>
          {amountPrefix}{formatCurrency(movement.amount, movement.accountCurrency)}
        </ThemedText>
        <ThemedText variant="caption" style={{ color: colors.textTertiary, maxWidth: 110 }} numberOfLines={1}>
          {isTransfer ? 'Transferencia' : movement.accountName}
        </ThemedText>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    gap: SPACING.md,
    borderWidth: 1,
  },
  iconWrapper: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  description: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
  },
  amountSection: {
    alignItems: 'flex-end',
    gap: 2,
    flexShrink: 0,
  },
  amount: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.bold,
  },
});
