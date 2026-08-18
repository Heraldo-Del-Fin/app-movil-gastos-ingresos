import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { router, Stack } from 'expo-router';
import { ThemedView } from '../../components/ui/ThemedView';
import { MovementForm } from '../../components/forms/MovementForm';
import { createMovement } from '../../database/repositories/movements';
import { MovementFormData } from '../../types/finance';

export default function NewMovementScreen() {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(data: MovementFormData) {
    setLoading(true);
    try {
      await createMovement(data);
      router.back();
    } catch (e) {
      Alert.alert('Error', 'No se pudo guardar el movimiento. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ThemedView style={{ flex: 1 }}>
      <MovementForm
        onSubmit={handleSubmit}
        onCancel={() => router.back()}
        isLoading={loading}
      />
    </ThemedView>
  );
}
