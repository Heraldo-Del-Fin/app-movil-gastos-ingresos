import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedView } from '../../components/ui/ThemedView';
import { ThemedText } from '../../components/ui/ThemedText';
import { BudgetCard } from '../../components/cards/BudgetCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { useBudgets } from '../../hooks/useBudgets';
import { SPACING, RADIUS, FONT_SIZE, FONT_WEIGHT } from '../../constants/theme';
import { BudgetFormData } from '../../types/finance';
import { BudgetForm } from '../../components/forms/BudgetForm';
import { useTheme } from '../../context/ThemeContext';

export default function BudgetsScreen() {
  const { budgets, loading, refresh, addBudget, removeBudget } = useBudgets();
  const { colors } = useTheme();
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const overBudgetCount = budgets.filter((b) => b.isOverBudget).length;
  const nearLimitCount = budgets.filter((b) => b.isNearLimit).length;

  async function handleAddBudget(data: BudgetFormData) {
    setFormLoading(true);
    try {
      await addBudget(data);
      setShowForm(false);
    } finally {
      setFormLoading(false);
    }
  }

  return (
    <ThemedView style={{ flex: 1 }}>
      {/* Resumen alertas */}
      {(overBudgetCount > 0 || nearLimitCount > 0) && (
        <View
          style={[
            styles.alertBanner,
            {
              backgroundColor: colors.transferBg,
              borderColor: colors.warning + '44',
            },
          ]}
        >
          <Ionicons name="warning" size={16} color={colors.warning} />
          <ThemedText style={[styles.alertText, { color: colors.warning }]}>
            {overBudgetCount > 0
              ? `${overBudgetCount} presupuesto${overBudgetCount > 1 ? 's' : ''} excedido${overBudgetCount > 1 ? 's' : ''}`
              : `${nearLimitCount} presupuesto${nearLimitCount > 1 ? 's' : ''} cerca del límite`}
          </ThemedText>
        </View>
      )}

      <FlatList
        data={budgets}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BudgetCard
            budget={item}
            onDelete={() => {
              Alert.alert('Eliminar presupuesto', '¿Deseas eliminar este presupuesto?', [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Eliminar', style: 'destructive', onPress: () => removeBudget(item.id) },
              ]);
            }}
          />
        )}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon="pie-chart-outline"
              title="Sin presupuestos"
              description="Crea presupuestos por categoría para controlar tus gastos"
              action={
                <Button
                  title="Crear presupuesto"
                  variant="primary"
                  size="sm"
                  onPress={() => setShowForm(true)}
                />
              }
            />
          ) : null
        }
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.primary} />
        }
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity
        style={[
          styles.fab,
          {
            backgroundColor: colors.primary,
            shadowColor: colors.primary,
          },
        ]}
        onPress={() => setShowForm(true)}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <Modal visible={showForm} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowForm(false)}>
        <ThemedView style={{ flex: 1 }}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <ThemedText variant="subheading">Nuevo presupuesto</ThemedText>
            <TouchableOpacity onPress={() => setShowForm(false)}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <BudgetForm
            onSubmit={handleAddBudget}
            onCancel={() => setShowForm(false)}
            isLoading={formLoading}
          />
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    margin: SPACING.md,
    marginBottom: 0,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  alertText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },
  list: {
    padding: SPACING.md,
    paddingBottom: 100,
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
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
  },
});
