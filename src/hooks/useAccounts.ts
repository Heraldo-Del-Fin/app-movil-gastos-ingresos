import { useState, useEffect, useCallback } from 'react';
import { AccountWithBalance, AccountFormData } from '../types/finance';
import {
  getAllAccountsWithBalance,
  createAccount,
  updateAccount,
  deleteAccount,
} from '../database/repositories/accounts';

export function useAccounts() {
  const [accounts, setAccounts] = useState<AccountWithBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getAllAccountsWithBalance();
      setAccounts(result);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addAccount = useCallback(async (data: AccountFormData) => {
    await createAccount(data);
    await refresh();
  }, [refresh]);

  const editAccount = useCallback(async (id: string, data: Partial<AccountFormData>) => {
    await updateAccount(id, data);
    await refresh();
  }, [refresh]);

  const removeAccount = useCallback(async (id: string) => {
    await deleteAccount(id);
    await refresh();
  }, [refresh]);

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  return { accounts, loading, error, refresh, addAccount, editAccount, removeAccount, totalBalance };
}
