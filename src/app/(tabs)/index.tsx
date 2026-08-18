import React, { useCallback } from 'react';
import {
  ScrollView,
  View,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { ThemedView } from '../../components/ui/ThemedView';
import { ThemedText } from '../../components/ui/ThemedText';
import { SummaryCard } from '../../components/cards/SummaryCard';
import { MovementCard } from '../../components/cards/MovementCard';
import { AccountCard } from '../../components/cards/AccountCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { useDashboard } from '../../hooks/useDashboard';
import { SPACING, RADIUS, FONT_SIZE, FONT_WEIGHT } from '../../constants/theme';
import { formatCurrency } from '../../services/calculations';
import { useTheme } from '../../context/ThemeContext';

export default function DashboardScreen() {
  const { data, loading, error, refresh } = useDashboard();
  const { colors } = useTheme();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const greeting = useCallback(() => {
    const hour = new Date().getHours();
    if (hour < 12) return '¡Buenos días!';
    if (hour < 18) return '¡Buenas tardes!';
    return '¡Buenas noches!';
  }, []);

  const currentMonth = format(new Date(), 'MMMM yyyy', { locale: es });

  if (loading && !data) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <ThemedText variant="caption">{greeting()}</ThemedText>
            <ThemedText variant="heading">Resumen financiero</ThemedText>
          </View>
          <TouchableOpacity
            style={[
              styles.settingsBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            onPress={() => router.push('/settings')}
          >
            <Ionicons name="settings-outline" size={22} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Balance Total */}
        <View style={[styles.balanceCard, { backgroundColor: colors.primary }]}>
          <ThemedText variant="caption" style={styles.balanceLabel}>
            Balance total
          </ThemedText>
          <ThemedText style={styles.balanceAmount}>
            {formatCurrency(data?.totalBalance ?? 0, 'COP')}
          </ThemedText>
          <ThemedText variant="caption" style={styles.balancePeriod}>
            {currentMonth}
          </ThemedText>
        </View>

        {/* Resumen del mes */}
        <View style={styles.summaryRow}>
          <SummaryCard
            title="Ingresos"
            amount={data?.monthlyIncome ?? 0}
            icon="arrow-down-circle"
            color={colors.income}
            subtitle={`${data?.savingsRate.toFixed(0) ?? 0}% ahorro`}
          />
          <SummaryCard
            title="Gastos"
            amount={data?.monthlyExpenses ?? 0}
            icon="arrow-up-circle"
            color={colors.expense}
          />
        </View>

        {/* Gráfica semanal */}
        {data?.weeklyData && data.weeklyData.length > 0 && (
          <View style={styles.section}>
            <ThemedText variant="label" style={{ color: colors.textTertiary }}>Esta semana</ThemedText>
            <View
              style={[
                styles.weekChart,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {data.weeklyData.map((day, i) => {
                const maxVal = Math.max(...data.weeklyData.map((d) => Math.max(d.income, d.expense)), 1);
                const expHeight = Math.max(4, (day.expense / maxVal) * 60);
                const incHeight = Math.max(4, (day.income / maxVal) * 60);
                const isToday = day.date === format(new Date(), 'yyyy-MM-dd');

                return (
                  <View key={i} style={styles.dayColumn}>
                    <View style={styles.barsContainer}>
                      {day.income > 0 && (
                        <View style={[styles.bar, { height: incHeight, backgroundColor: colors.income }]} />
                      )}
                      {day.expense > 0 && (
                        <View style={[styles.bar, { height: expHeight, backgroundColor: colors.expense }]} />
                      )}
                      {day.income === 0 && day.expense === 0 && (
                        <View style={[styles.bar, { height: 4, backgroundColor: colors.border }]} />
                      )}
                    </View>
                    <ThemedText
                      variant="caption"
                      style={[styles.dayLabel, isToday && { color: colors.primary, fontWeight: FONT_WEIGHT.bold }]}
                    >
                      {day.day.charAt(0).toUpperCase() + day.day.slice(1, 2)}
                    </ThemedText>
                  </View>
                );
              })}
            </View>
            <View style={styles.chartLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.income }]} />
                <ThemedText variant="caption">Ingresos</ThemedText>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: colors.expense }]} />
                <ThemedText variant="caption">Gastos</ThemedText>
              </View>
            </View>
          </View>
        )}

        {/* Cuentas */}
        {data?.accounts && data.accounts.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedText variant="label" style={{ color: colors.textTertiary }}>Cuentas</ThemedText>
              <TouchableOpacity onPress={() => router.push('/(tabs)/accounts')}>
                <ThemedText style={[styles.seeAll, { color: colors.primary }]}>Ver todas</ThemedText>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.accountsScroll}>
              {data.accounts.map((acc) => (
                <View key={acc.id} style={styles.accountWrapper}>
                  <AccountCard
                    account={acc}
                    compact
                    onPress={() => router.push(`/accounts/${acc.id}`)}
                  />
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Últimos movimientos */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText variant="label" style={{ color: colors.textTertiary }}>Últimos movimientos</ThemedText>
            <TouchableOpacity onPress={() => router.push('/(tabs)/movements')}>
              <ThemedText style={[styles.seeAll, { color: colors.primary }]}>Ver todos</ThemedText>
            </TouchableOpacity>
          </View>

          {data?.recentMovements && data.recentMovements.length > 0 ? (
            <View style={styles.movementsList}>
              {data.recentMovements.map((mov) => (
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
              description="Agrega tu primer ingreso o gasto"
            />
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={[
          styles.fab,
          {
            backgroundColor: colors.primary,
            shadowColor: colors.primary,
          },
        ]}
        onPress={() => router.push('/movement/new')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { flex: 1 },
  content: { paddingBottom: 100, gap: SPACING.lg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  balanceCard: {
    marginHorizontal: SPACING.md,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.8)',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  balanceAmount: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: FONT_WEIGHT.extrabold,
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  balancePeriod: {
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'capitalize',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  section: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seeAll: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },
  weekChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    paddingBottom: SPACING.sm,
    borderWidth: 1,
    height: 110,
  },
  dayColumn: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: 70,
  },
  bar: {
    width: 6,
    borderRadius: RADIUS.sm,
  },
  dayLabel: {
    fontSize: 10,
  },
  chartLegend: {
    flexDirection: 'row',
    gap: SPACING.md,
    justifyContent: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  accountsScroll: {
    marginHorizontal: -SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  accountWrapper: {
    width: 240,
    marginRight: SPACING.sm,
  },
  movementsList: {
    gap: SPACING.sm,
  },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: SPACING.md,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
});
