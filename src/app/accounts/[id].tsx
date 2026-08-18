import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedView } from '../../components/ui/ThemedView';
import { ThemedText } from '../../components/ui/ThemedText';
import { MovementCard } from '../../components/cards/MovementCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { getAccountById } from '../../database/repositories/accounts';
import { getMovementsByAccount } from '../../database/repositories/movements';
import { AccountWithBalance, MovementWithDetails } from '../../types/finance';
import { SPACING, RADIUS, FONT_SIZE, FONT_WEIGHT } from '../../constants/theme';
import { formatCurrency } from '../../services/calculations';
import { useTheme } from '../../context/ThemeContext';

export default function AccountDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [account, setAccount] = useState<AccountWithBalance | null>(null);
  const [movements, setMovements] = useState<MovementWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const { colors } = useTheme();

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  async function loadData() {
    setLoading(true);
    try {
      const [acc, movs] = await Promise.all([
        getAccountById(id!),
        getMovementsByAccount(id!),
      ]);
      setAccount(acc);
      setMovements(movs);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </ThemedView>
    );
  }

  if (!account) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Cuenta no encontrada</ThemedText>
      </ThemedView>
    );
  }

  const isNegative = account.balance < 0;

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadData} tintColor={colors.primary} />
        }
      >
        {/* Header de cuenta */}
        <View style={[styles.accountHeader, { borderBottomColor: account.color }]}>
          <View style={[styles.accountIcon, { backgroundColor: account.color + '22' }]}>
            <Ionicons name={account.icon as any} size={32} color={account.color} />
          </View>
          <ThemedText variant="heading">{account.name}</ThemedText>
          <ThemedText
            style={[
              styles.balance,
              { color: isNegative ? colors.expense : colors.textPrimary },
            ]}
          >
            {formatCurrency(account.balance, account.currency)}
          </ThemedText>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Ionicons name="arrow-down-circle" size={16} color={colors.income} />
              <ThemedText style={{ color: colors.income, fontWeight: FONT_WEIGHT.semibold }}>
                {formatCurrency(account.totalIncome, account.currency)}
              </ThemedText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <View style={styles.stat}>
              <Ionicons name="arrow-up-circle" size={16} color={colors.expense} />
              <ThemedText style={{ color: colors.expense, fontWeight: FONT_WEIGHT.semibold }}>
                {formatCurrency(account.totalExpenses, account.currency)}
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Lista de movimientos */}
        <View style={styles.movementsSection}>
          <ThemedText variant="label" style={{ color: colors.textTertiary }}>
            Movimientos ({movements.length})
          </ThemedText>
          {movements.length > 0 ? (
            <View style={styles.movementsList}>
              {movements.map((mov) => (
                <MovementCard
                  key={mov.id}
                  movement={mov}
                  onPress={() => router.push(`/movement/${mov.id}`)}
                />
              ))}
            </View>
          ) : (
            <EmptyState
              icon="receipt-outline"
              title="Sin movimientos"
              description="Esta cuenta no tiene movimientos registrados"
            />
          )}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { paddingBottom: 40 },
  accountHeader: {
    alignItems: 'center',
    padding: SPACING.xl,
    gap: SPACING.sm,
    borderBottomWidth: 2,
  },
  accountIcon: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balance: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: -1,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  statDivider: {
    width: 1,
    height: 20,
  },
  movementsSection: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  movementsList: {
    gap: SPACING.sm,
  },
});
