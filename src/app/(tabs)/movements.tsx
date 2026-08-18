import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedView } from '../../components/ui/ThemedView';
import { ThemedText } from '../../components/ui/ThemedText';
import { MovementCard } from '../../components/cards/MovementCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { useMovements } from '../../hooks/useMovements';
import { SPACING, RADIUS, FONT_SIZE, FONT_WEIGHT } from '../../constants/theme';
import { MovementType } from '../../types/finance';
import { useTheme } from '../../context/ThemeContext';

type FilterType = 'all' | MovementType;

export default function MovementsScreen() {
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const { colors } = useTheme();

  const { movements, loading, refresh, removeMovement } = useMovements(
    filter === 'all' ? { search: search || undefined } : { type: filter, search: search || undefined }
  );

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const handleDelete = useCallback((id: string) => {
    Alert.alert(
      'Eliminar movimiento',
      '¿Estás seguro de que deseas eliminar este movimiento?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => removeMovement(id),
        },
      ]
    );
  }, [removeMovement]);

  const FILTER_OPTIONS: Array<{ value: FilterType; label: string }> = [
    { value: 'all', label: 'Todos' },
    { value: 'expense', label: 'Gastos' },
    { value: 'income', label: 'Ingresos' },
    { value: 'transfer', label: 'Transferencias' },
  ];

  return (
    <ThemedView style={{ flex: 1 }}>
      {/* Barra de búsqueda */}
      <View
        style={[
          styles.searchBar,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <Ionicons name="search-outline" size={18} color={colors.textTertiary} />
        <TextInput
          style={[styles.searchInput, { color: colors.textPrimary }]}
          value={search}
          onChangeText={setSearch}
          placeholder="Buscar movimientos..."
          placeholderTextColor={colors.textDisabled}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filtros */}
      <View style={styles.filters}>
        {FILTER_OPTIONS.map((opt) => {
          const isActive = filter === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.filterBtn,
                {
                  backgroundColor: isActive ? colors.primary + '20' : colors.surface,
                  borderColor: isActive ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setFilter(opt.value)}
              activeOpacity={0.8}
            >
              <ThemedText
                style={[
                  styles.filterText,
                  { color: isActive ? colors.primary : colors.textTertiary },
                  isActive && { fontWeight: FONT_WEIGHT.bold },
                ]}
              >
                {opt.label}
              </ThemedText>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={movements}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MovementCard
            movement={item}
            onPress={() => router.push(`/movement/${item.id}`)}
            onLongPress={() => handleDelete(item.id)}
          />
        )}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              icon="receipt-outline"
              title="Sin movimientos"
              description={
                filter !== 'all'
                  ? `No tienes ${filter === 'expense' ? 'gastos' : 'ingresos'} registrados`
                  : 'Agrega tu primer movimiento con el botón +'
              }
              action={
                <Button
                  title="Agregar movimiento"
                  variant="primary"
                  size="sm"
                  onPress={() => router.push('/movement/new')}
                />
              }
            />
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />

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
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    margin: SPACING.md,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZE.md,
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  filterBtn: {
    paddingVertical: SPACING.xs + 2,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    borderWidth: 1.5,
  },
  filterText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },
  list: {
    paddingHorizontal: SPACING.md,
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
});
