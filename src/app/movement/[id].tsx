import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ThemedView } from '../../components/ui/ThemedView';
import { ThemedText } from '../../components/ui/ThemedText';
import { MovementForm } from '../../components/forms/MovementForm';
import { getMovementById, updateMovement, deleteMovement } from '../../database/repositories/movements';
import { MovementFormData, MovementWithDetails } from '../../types/finance';
import { SPACING } from '../../constants/theme';
import { Button } from '../../components/ui/Button';
import { useTheme } from '../../context/ThemeContext';

export default function EditMovementScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [movement, setMovement] = useState<MovementWithDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const { colors } = useTheme();

  useEffect(() => {
    if (id) {
      getMovementById(id).then((m) => {
        setMovement(m);
        setFetching(false);
      });
    }
  }, [id]);

  async function handleSubmit(data: MovementFormData) {
    if (!id) return;
    setLoading(true);
    try {
      await updateMovement(id, data);
      router.back();
    } catch {
      Alert.alert('Error', 'No se pudo actualizar el movimiento.');
    } finally {
      setLoading(false);
    }
  }

  function handleDelete() {
    Alert.alert('Eliminar', '¿Eliminar este movimiento?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await deleteMovement(id!);
          router.back();
        },
      },
    ]);
  }

  if (fetching) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </ThemedView>
    );
  }

  if (!movement) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Movimiento no encontrado</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={{ flex: 1 }}>
      <MovementForm
        initialData={{
          type: movement.type,
          amount: movement.amount.toString(),
          accountId: movement.accountId,
          categoryId: movement.categoryId,
          description: movement.description,
          date: movement.date,
          notes: movement.notes,
        }}
        onSubmit={handleSubmit}
        onCancel={() => router.back()}
        isLoading={loading}
      />
      <View style={styles.deleteBtn}>
        <Button
          title="Eliminar movimiento"
          variant="danger"
          fullWidth
          onPress={handleDelete}
        />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  deleteBtn: { padding: SPACING.md, paddingBottom: SPACING.xl },
});
