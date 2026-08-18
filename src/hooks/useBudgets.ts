import { useState, useEffect, useCallback } from 'react';
import { BudgetWithSpending, BudgetFormData } from '../types/finance';
import {
  getAllBudgetsWithSpending,
  createBudget,
  updateBudget,
  deleteBudget,
} from '../database/repositories/budgets';

export function useBudgets() {
  const [budgets, setBudgets] = useState<BudgetWithSpending[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getAllBudgetsWithSpending();
      setBudgets(result);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addBudget = useCallback(async (data: BudgetFormData) => {
    await createBudget(data);
    await refresh();
  }, [refresh]);

  const editBudget = useCallback(async (id: string, data: Partial<BudgetFormData>) => {
    await updateBudget(id, data);
    await refresh();
  }, [refresh]);

  const removeBudget = useCallback(async (id: string) => {
    await deleteBudget(id);
    await refresh();
  }, [refresh]);

  return { budgets, loading, error, refresh, addBudget, editBudget, removeBudget };
}
