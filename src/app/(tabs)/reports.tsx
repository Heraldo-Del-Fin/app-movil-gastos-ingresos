import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedView } from '../../components/ui/ThemedView';
import { ThemedText } from '../../components/ui/ThemedText';
import { SummaryCard } from '../../components/cards/SummaryCard';
import { SPACING, RADIUS, FONT_SIZE, FONT_WEIGHT } from '../../constants/theme';
import { getReportsData } from '../../services/reports';
import { formatCurrency } from '../../services/calculations';
import { ReportsData, CategoryReport } from '../../types/finance';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useTheme } from '../../context/ThemeContext';

export default function ReportsScreen() {
  const [data, setData] = useState<ReportsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'expenses' | 'income'>('expenses');
  const { colors } = useTheme();

  useFocusEffect(
    useCallback(() => {
      loadReports();
    }, [])
  );

  async function loadReports() {
    setLoading(true);
    try {
      const result = await getReportsData();
      setData(result);
    } finally {
      setLoading(false);
    }
  }

  const categories = activeTab === 'expenses'
    ? data?.expensesByCategory ?? []
    : data?.incomeByCategory ?? [];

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
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadReports} tintColor={colors.primary} />
        }
      >
        {/* Resumen */}
        <View style={styles.summaryRow}>
          <SummaryCard
            title="Total ingresos"
            amount={data?.totalIncome ?? 0}
            icon="arrow-down-circle"
            color={colors.income}
          />
          <SummaryCard
            title="Total gastos"
            amount={data?.totalExpenses ?? 0}
            icon="arrow-up-circle"
            color={colors.expense}
          />
        </View>

        {/* Tendencia mensual */}
        {data?.monthlyTrend && data.monthlyTrend.length > 0 && (
          <View style={styles.section}>
            <ThemedText variant="label" style={{ color: colors.textTertiary }}>Tendencia mensual</ThemedText>
            <View
              style={[
                styles.trendChart,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              {data.monthlyTrend.map((month, i) => {
                const maxVal = Math.max(
                  ...data.monthlyTrend.map((m) => Math.max(m.income, m.expenses)), 1
                );
                const incH = Math.max(4, (month.income / maxVal) * 80);
                const expH = Math.max(4, (month.expenses / maxVal) * 80);
                const [year, mon] = month.month.split('-');
                const label = format(new Date(parseInt(year), parseInt(mon) - 1), 'MMM', { locale: es });

                return (
                  <View key={i} style={styles.monthColumn}>
                    <View style={styles.monthBars}>
                      <View style={[styles.monthBar, { height: incH, backgroundColor: colors.income }]} />
                      <View style={[styles.monthBar, { height: expH, backgroundColor: colors.expense }]} />
                    </View>
                    <ThemedText style={[styles.monthLabel, { color: colors.textTertiary }]}>{label}</ThemedText>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Tabs */}
        <View
          style={[
            styles.tabs,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          {(['expenses', 'income'] as const).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, isActive && { backgroundColor: colors.primary }]}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.8}
              >
                <ThemedText
                  style={[
                    styles.tabText,
                    { color: isActive ? '#FFFFFF' : colors.textTertiary },
                    isActive && { fontWeight: FONT_WEIGHT.bold },
                  ]}
                >
                  {tab === 'expenses' ? 'Gastos' : 'Ingresos'}
                </ThemedText>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Categorías */}
        <View style={styles.section}>
          {categories.length === 0 ? (
            <ThemedText variant="caption" style={{ textAlign: 'center', padding: SPACING.lg, color: colors.textTertiary }}>
              Sin datos para este período
            </ThemedText>
          ) : (
            categories.map((cat, i) => (
              <CategoryRow key={cat.categoryId} category={cat} colors={colors} />
            ))
          )}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

function CategoryRow({ category, colors }: { category: CategoryReport; colors: any }) {
  return (
    <View style={[catStyles.container, { borderBottomColor: colors.border }]}>
      <View style={[catStyles.icon, { backgroundColor: category.categoryColor + '22' }]}>
        <Ionicons name={category.categoryIcon as any} size={18} color={category.categoryColor} />
      </View>
      <View style={catStyles.info}>
        <View style={catStyles.header}>
          <ThemedText style={catStyles.name}>{category.categoryName}</ThemedText>
          <ThemedText style={catStyles.amount}>
            {formatCurrency(category.total, 'COP')}
          </ThemedText>
        </View>
        <View style={[catStyles.progressBg, { backgroundColor: colors.surfaceElevated }]}>
          <View
            style={[
              catStyles.progressFill,
              {
                width: `${category.percentage}%`,
                backgroundColor: category.categoryColor,
              },
            ]}
          />
        </View>
        <View style={catStyles.meta}>
          <ThemedText variant="caption" style={{ color: colors.textTertiary }}>
            {category.movementsCount} movimiento{category.movementsCount !== 1 ? 's' : ''}
          </ThemedText>
          <ThemedText variant="caption" style={{ color: category.categoryColor, fontWeight: FONT_WEIGHT.semibold }}>
            {category.percentage.toFixed(1)}%
          </ThemedText>
        </View>
      </View>
    </View>
  );
}

const catStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 2,
  },
  info: { flex: 1, gap: SPACING.xs },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.medium },
  amount: { fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold },
  progressBg: {
    height: 4,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: RADIUS.full },
  meta: { flexDirection: 'row', justifyContent: 'space-between' },
});

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: SPACING.md, gap: SPACING.lg, paddingBottom: 40 },
  summaryRow: { flexDirection: 'row', gap: SPACING.sm },
  section: { gap: SPACING.sm },
  trendChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    height: 130,
    borderWidth: 1,
  },
  monthColumn: { flex: 1, alignItems: 'center', gap: SPACING.xs },
  monthBars: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 90 },
  monthBar: { width: 8, borderRadius: RADIUS.sm },
  monthLabel: { fontSize: 10 },
  tabs: {
    flexDirection: 'row',
    borderRadius: RADIUS.md,
    padding: 4,
    borderWidth: 1,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: RADIUS.sm - 2,
  },
  tabText: { fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.medium },
});
