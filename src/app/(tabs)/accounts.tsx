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
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedView } from '../../components/ui/ThemedView';
import { ThemedText } from '../../components/ui/ThemedText';
import { AccountCard } from '../../components/cards/AccountCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { useAccounts } from '../../hooks/useAccounts';
import { SPACING, RADIUS, FONT_SIZE, FONT_WEIGHT } from '../../constants/theme';
import { formatCurrency } from '../../services/calculations';
import { AccountFormData } from '../../types/finance';
import { AccountForm } from '../../components/forms/AccountForm';
import { useTheme } from '../../context/ThemeContext';

export default function AccountsScreen() {
  const { accounts, loading, refresh, addAccount, removeAccount, totalBalance } = useAccounts();
  const { colors } = useTheme();
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  async function handleAddAccount(data: AccountFormData) {
    setFormLoading(true);
    try {
      await addAccount(data);
      setShowForm(false);
    } finally {
      setFormLoading(false);
    }
  }

  function handleDeleteAccount(id: string) {
    Alert.alert(
      'Eliminar cuenta',
      'Al eliminar esta cuenta se eliminarán todos sus movimientos. ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => removeAccount(id) },
      ]
    );
  }

  return (
    <ThemedView style={{ flex: 1 }}>
      {/* Balance total */}
      <View
        style={[
          styles.balanceHeader,
          {
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <ThemedText variant="caption" style={styles.balanceLabel}>Balance total</ThemedText>
        <ThemedText style={styles.balanceAmount}>
          {formatCurrency(totalBalance, 'COP')}
        </ThemedText>
      </View>

      <FlatList
        data={accounts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AccountCard
            account={item}
            onPress={() => router.push(`/accounts/${item.id}`)}
          />
        )}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon="wallet-outline"
              title="Sin cuentas"
              description="Agrega tu primera cuenta para empezar a gestionar tus finanzas"
              action={
                <Button
                  title="Agregar cuenta"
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

      {/* Modal de nueva cuenta */}
      <Modal
        visible={showForm}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowForm(false)}
      >
        <ThemedView style={{ flex: 1 }}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <ThemedText variant="subheading">Nueva cuenta</ThemedText>
            <TouchableOpacity onPress={() => setShowForm(false)}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <AccountForm
            onSubmit={handleAddAccount}
            onCancel={() => setShowForm(false)}
            isLoading={formLoading}
          />
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  balanceHeader: {
    padding: SPACING.lg,
    alignItems: 'center',
    borderBottomWidth: 1,
    gap: SPACING.xs,
  },
  balanceLabel: {
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  balanceAmount: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: -1,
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
