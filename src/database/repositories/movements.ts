import { executeQuery, executeRun, executeFirst } from '../database';
import { Movement, MovementWithDetails, MovementFormData, MovementFilters } from '../../types/finance';
import { generateId } from '../../utils/uuid';

// ─────────────────────────────────────────────
//  Repositorio de Movimientos
// ─────────────────────────────────────────────

interface MovementRow {
  id: string;
  account_id: string;
  category_id: string;
  type: string;
  amount: number;
  description: string;
  date: string;
  notes: string | null;
  transfer_to_account_id: string | null;
  created_at: string;
  updated_at: string;
  account_name: string;
  account_color: string;
  account_currency: string;
  transfer_to_account_name: string | null;
  transfer_to_account_color: string | null;
  category_name: string;
  category_icon: string;
  category_color: string;
}

const WITH_DETAILS_QUERY = `
  SELECT
    m.*,
    a.name AS account_name,
    a.color AS account_color,
    a.currency AS account_currency,
    t_to.name AS transfer_to_account_name,
    t_to.color AS transfer_to_account_color,
    c.name AS category_name,
    c.icon AS category_icon,
    c.color AS category_color
  FROM movements m
  JOIN accounts a ON a.id = m.account_id
  LEFT JOIN accounts t_to ON t_to.id = m.transfer_to_account_id
  JOIN categories c ON c.id = m.category_id
`;

function mapRow(row: MovementRow): MovementWithDetails {
  return {
    id: row.id,
    accountId: row.account_id,
    categoryId: row.category_id,
    type: row.type as Movement['type'],
    amount: row.amount,
    description: row.description,
    date: row.date,
    notes: row.notes ?? undefined,
    transferToAccountId: row.transfer_to_account_id ?? undefined,
    transferToAccountName: row.transfer_to_account_name ?? undefined,
    transferToAccountColor: row.transfer_to_account_color ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    accountName: row.account_name,
    accountColor: row.account_color,
    accountCurrency: row.account_currency as MovementWithDetails['accountCurrency'],
    categoryName: row.category_name,
    categoryIcon: row.category_icon,
    categoryColor: row.category_color,
  };
}

export async function getAllMovements(filters?: MovementFilters): Promise<MovementWithDetails[]> {
  const conditions: string[] = [];
  const params: (string | number | null)[] = [];

  if (filters?.type) { conditions.push('m.type = ?'); params.push(filters.type); }
  if (filters?.accountId) {
    conditions.push('(m.account_id = ? OR m.transfer_to_account_id = ?)');
    params.push(filters.accountId, filters.accountId);
  }
  if (filters?.categoryId) { conditions.push('m.category_id = ?'); params.push(filters.categoryId); }
  if (filters?.startDate) { conditions.push('m.date >= ?'); params.push(filters.startDate); }
  if (filters?.endDate) { conditions.push('m.date <= ?'); params.push(filters.endDate); }
  if (filters?.search) {
    conditions.push('(m.description LIKE ? OR m.notes LIKE ?)');
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await executeQuery<MovementRow>(
    `${WITH_DETAILS_QUERY} ${where} ORDER BY m.date DESC, m.created_at DESC`,
    params
  );

  return rows.map(mapRow);
}

export async function getMovementById(id: string): Promise<MovementWithDetails | null> {
  const row = await executeFirst<MovementRow>(
    `${WITH_DETAILS_QUERY} WHERE m.id = ?`,
    [id]
  );
  return row ? mapRow(row) : null;
}

export async function getRecentMovements(limit = 10): Promise<MovementWithDetails[]> {
  const rows = await executeQuery<MovementRow>(
    `${WITH_DETAILS_QUERY} ORDER BY m.date DESC, m.created_at DESC LIMIT ?`,
    [limit]
  );
  return rows.map(mapRow);
}

export async function getMovementsByAccount(accountId: string): Promise<MovementWithDetails[]> {
  return getAllMovements({ accountId });
}

export async function createMovement(data: MovementFormData): Promise<Movement> {
  const id = generateId();
  const now = new Date().toISOString();
  const amount = parseFloat(data.amount) || 0;

  await executeRun(
    `INSERT INTO movements
       (id, account_id, category_id, type, amount, description, date, notes, transfer_to_account_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id, data.accountId, data.categoryId, data.type, amount,
      data.description, data.date, data.notes ?? null,
      data.transferToAccountId ?? null, now, now,
    ]
  );

  return {
    id,
    accountId: data.accountId,
    categoryId: data.categoryId,
    type: data.type,
    amount,
    description: data.description,
    date: data.date,
    notes: data.notes,
    transferToAccountId: data.transferToAccountId,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateMovement(id: string, data: Partial<MovementFormData>): Promise<void> {
  const now = new Date().toISOString();
  const fields: string[] = ['updated_at = ?'];
  const params: (string | number | null)[] = [now];

  if (data.type !== undefined) { fields.push('type = ?'); params.push(data.type); }
  if (data.amount !== undefined) { fields.push('amount = ?'); params.push(parseFloat(data.amount)); }
  if (data.accountId !== undefined) { fields.push('account_id = ?'); params.push(data.accountId); }
  if (data.categoryId !== undefined) { fields.push('category_id = ?'); params.push(data.categoryId); }
  if (data.description !== undefined) { fields.push('description = ?'); params.push(data.description); }
  if (data.date !== undefined) { fields.push('date = ?'); params.push(data.date); }
  if (data.notes !== undefined) { fields.push('notes = ?'); params.push(data.notes ?? null); }
  if (data.transferToAccountId !== undefined) { fields.push('transfer_to_account_id = ?'); params.push(data.transferToAccountId ?? null); }

  params.push(id);
  await executeRun(`UPDATE movements SET ${fields.join(', ')} WHERE id = ?`, params);
}

export async function deleteMovement(id: string): Promise<void> {
  await executeRun('DELETE FROM movements WHERE id = ?', [id]);
}

// ── Queries de agregación (para dashboards y reportes) ──
export async function getMonthlyTotals(
  year: number,
  month: number
): Promise<{ income: number; expenses: number }> {
  const monthStr = `${year}-${String(month).padStart(2, '0')}`;
  const row = await executeFirst<{ income: number; expenses: number }>(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses
    FROM movements
    WHERE strftime('%Y-%m', date) = ?
  `, [monthStr]);

  return row ?? { income: 0, expenses: 0 };
}

export async function getWeeklyData(
  startDate: string,
  endDate: string
): Promise<Array<{ date: string; income: number; expense: number }>> {
  return executeQuery<{ date: string; income: number; expense: number }>(`
    SELECT
      date,
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expense
    FROM movements
    WHERE date BETWEEN ? AND ?
    GROUP BY date
    ORDER BY date ASC
  `, [startDate, endDate]);
}

export async function getCategoryTotals(
  type: 'income' | 'expense',
  startDate: string,
  endDate: string
): Promise<Array<{ categoryId: string; total: number; count: number }>> {
  return executeQuery(`
    SELECT
      category_id AS categoryId,
      SUM(amount) AS total,
      COUNT(*) AS count
    FROM movements
    WHERE type = ? AND date BETWEEN ? AND ?
    GROUP BY category_id
    ORDER BY total DESC
  `, [type, startDate, endDate]);
}

export async function getMonthlyTrend(months = 6): Promise<Array<{ month: string; income: number; expenses: number }>> {
  return executeQuery(`
    SELECT
      strftime('%Y-%m', date) AS month,
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses
    FROM movements
    WHERE date >= date('now', '-${months} months')
    GROUP BY month
    ORDER BY month ASC
  `);
}
