import { executeQuery, executeRun, executeFirst } from '../database';
import { Account, AccountWithBalance, AccountFormData, Currency } from '../../types/finance';
import { generateId } from '../../utils/uuid';

// ─────────────────────────────────────────────
//  Repositorio de Cuentas
//  Nota: El saldo se calcula dinámicamente:
//  saldo = saldo_inicial + ingresos - gastos - transferencias_salida + transferencias_entrada
// ─────────────────────────────────────────────

interface AccountRow {
  id: string;
  name: string;
  type: string;
  currency: string;
  initial_balance: number;
  color: string;
  icon: string;
  created_at: string;
}

interface AccountBalanceRow extends AccountRow {
  balance: number;
  total_income: number;
  total_expenses: number;
}

function mapRow(row: AccountRow): Account {
  return {
    id: row.id,
    name: row.name,
    type: row.type as Account['type'],
    currency: row.currency as Account['currency'],
    initialBalance: row.initial_balance,
    color: row.color,
    icon: row.icon,
    createdAt: row.created_at,
  };
}

const ACCOUNT_BALANCE_QUERY = `
  SELECT
    a.*,
    a.initial_balance 
    + COALESCE(inc.total_income, 0)
    - COALESCE(exp.total_expenses, 0)
    - COALESCE(tr_out.total_out, 0)
    + COALESCE(tr_in.total_in, 0) AS balance,
    COALESCE(inc.total_income, 0) AS total_income,
    COALESCE(exp.total_expenses, 0) AS total_expenses
  FROM accounts a
  LEFT JOIN (
    SELECT account_id, SUM(amount) AS total_income
    FROM movements WHERE type = 'income' GROUP BY account_id
  ) inc ON inc.account_id = a.id
  LEFT JOIN (
    SELECT account_id, SUM(amount) AS total_expenses
    FROM movements WHERE type = 'expense' GROUP BY account_id
  ) exp ON exp.account_id = a.id
  LEFT JOIN (
    SELECT account_id, SUM(amount) AS total_out
    FROM movements WHERE type = 'transfer' GROUP BY account_id
  ) tr_out ON tr_out.account_id = a.id
  LEFT JOIN (
    SELECT transfer_to_account_id, SUM(amount) AS total_in
    FROM movements WHERE type = 'transfer' AND transfer_to_account_id IS NOT NULL GROUP BY transfer_to_account_id
  ) tr_in ON tr_in.transfer_to_account_id = a.id
`;

// Obtener todas las cuentas con balance calculado desde movimientos
export async function getAllAccountsWithBalance(): Promise<AccountWithBalance[]> {
  const rows = await executeQuery<AccountBalanceRow>(`
    ${ACCOUNT_BALANCE_QUERY}
    ORDER BY a.created_at DESC
  `);

  return rows.map((row) => ({
    ...mapRow(row),
    balance: row.balance,
    totalIncome: row.total_income,
    totalExpenses: row.total_expenses,
  }));
}

// Obtener una cuenta por ID con balance
export async function getAccountById(id: string): Promise<AccountWithBalance | null> {
  const row = await executeFirst<AccountBalanceRow>(`
    ${ACCOUNT_BALANCE_QUERY}
    WHERE a.id = ?
  `, [id]);

  if (!row) return null;

  return {
    ...mapRow(row),
    balance: row.balance,
    totalIncome: row.total_income,
    totalExpenses: row.total_expenses,
  };
}

/**
 * Obtiene la cuenta de efectivo existente o crea una nueva por defecto
 */
export async function getOrCreateCashAccount(currency: Currency = 'COP'): Promise<Account> {
  const existing = await executeFirst<AccountRow>(
    `SELECT * FROM accounts WHERE type = 'cash' OR LOWER(name) = 'efectivo' LIMIT 1`
  );

  if (existing) {
    return mapRow(existing);
  }

  return createAccount({
    name: 'Efectivo',
    type: 'cash',
    currency,
    initialBalance: '0',
    color: '#06D6A0',
    icon: 'wallet',
  });
}

export async function createAccount(data: AccountFormData): Promise<Account> {
  const id = generateId();
  const now = new Date().toISOString();
  const initialBalance = parseFloat(data.initialBalance) || 0;

  await executeRun(
    `INSERT INTO accounts (id, name, type, currency, initial_balance, color, icon, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, data.name, data.type, data.currency, initialBalance, data.color, data.icon, now]
  );

  return {
    id,
    name: data.name,
    type: data.type,
    currency: data.currency,
    initialBalance,
    color: data.color,
    icon: data.icon,
    createdAt: now,
  };
}

export async function updateAccount(id: string, data: Partial<AccountFormData>): Promise<void> {
  const fields: string[] = [];
  const params: (string | number | null)[] = [];

  if (data.name !== undefined) { fields.push('name = ?'); params.push(data.name); }
  if (data.type !== undefined) { fields.push('type = ?'); params.push(data.type); }
  if (data.currency !== undefined) { fields.push('currency = ?'); params.push(data.currency); }
  if (data.initialBalance !== undefined) { fields.push('initial_balance = ?'); params.push(parseFloat(data.initialBalance)); }
  if (data.color !== undefined) { fields.push('color = ?'); params.push(data.color); }
  if (data.icon !== undefined) { fields.push('icon = ?'); params.push(data.icon); }

  if (fields.length === 0) return;

  params.push(id);
  await executeRun(`UPDATE accounts SET ${fields.join(', ')} WHERE id = ?`, params);
}

export async function deleteAccount(id: string): Promise<void> {
  await executeRun('DELETE FROM accounts WHERE id = ?', [id]);
}
