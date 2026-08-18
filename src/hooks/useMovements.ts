import { useState, useEffect, useCallback } from 'react';
import { MovementWithDetails, MovementFilters, MovementFormData } from '../types/finance';
import {
  getAllMovements,
  createMovement,
  updateMovement,
  deleteMovement,
} from '../database/repositories/movements';

export function useMovements(filters?: MovementFilters) {
  const [movements, setMovements] = useState<MovementWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getAllMovements(filters);
      setMovements(result);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addMovement = useCallback(async (data: MovementFormData) => {
    await createMovement(data);
    await refresh();
  }, [refresh]);

  const editMovement = useCallback(async (id: string, data: Partial<MovementFormData>) => {
    await updateMovement(id, data);
    await refresh();
  }, [refresh]);

  const removeMovement = useCallback(async (id: string) => {
    await deleteMovement(id);
    await refresh();
  }, [refresh]);

  return { movements, loading, error, refresh, addMovement, editMovement, removeMovement };
}
