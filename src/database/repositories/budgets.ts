import { executeQuery, executeRun, executeFirst } from '../database';
import { Budget, BudgetWithSpending, BudgetFormData } from '../../types/finance';
import { generateId } from '../../utils/uuid';
import { format, startOfMonth, endOfMonth } from 'date-fns';

interface BudgetRow {
  id: string;
  category_id: string;
  amount: number;
  period: string;
  start_date: string;
  end_date: string | null;
  category_name: string;
  category_icon: string;
  category_color: string;
}

export async function getAllBudgetsWithSpending(): Promise<BudgetWithSpending[]> {
  const now = new Date();
  const monthStart = format(startOfMonth(now), 'yyyy-MM-dd');
  const monthEnd = format(endOfMonth(now), 'yyyy-MM-dd');

  const rows = await executeQuery<BudgetRow & { spent: number }>(`
    SELECT
      b.*,
      c.name AS category_name,
      c.icon AS category_icon,
      c.color AS category_color,
      COALESCE(SUM(m.amount), 0) AS spent
    FROM budgets b
    JOIN categories c ON c.id = b.category_id
    LEFT JOIN movements m
      ON m.category_id = b.category_id
      AND m.type = 'expense'
      AND m.date BETWEEN ? AND ?
    GROUP BY b.id
    ORDER BY b.category_id
  `, [monthStart, monthEnd]);

  return rows.map((row) => {
    const spent = row.spent;
    const remaining = Math.max(0, row.amount - spent);
    const percentage = row.amount > 0 ? Math.min(100, (spent / row.amount) * 100) : 0;

    return {
      id: row.id,
      categoryId: row.category_id,
      amount: row.amount,
      period: row.period as Budget['period'],
      startDate: row.start_date,
      endDate: row.end_date ?? undefined,
      categoryName: row.category_name,
      categoryIcon: row.category_icon,
      categoryColor: row.category_color,
      spent,
      remaining,
      percentage,
      isOverBudget: spent > row.amount,
      isNearLimit: percentage >= 80 && spent <= row.amount,
    };
  });
}

export async function createBudget(data: BudgetFormData): Promise<Budget> {
  const id = generateId();
  const amount = parseFloat(data.amount) || 0;

  await executeRun(
    `INSERT INTO budgets (id, category_id, amount, period, start_date) VALUES (?, ?, ?, ?, ?)`,
    [id, data.categoryId, amount, data.period, data.startDate]
  );

  return {
    id,
    categoryId: data.categoryId,
    amount,
    period: data.period,
    startDate: data.startDate,
  };
}

export async function updateBudget(id: string, data: Partial<BudgetFormData>): Promise<void> {
  const fields: string[] = [];
  const params: (string | number | null)[] = [];

  if (data.amount !== undefined) { fields.push('amount = ?'); params.push(parseFloat(data.amount)); }
  if (data.period !== undefined) { fields.push('period = ?'); params.push(data.period); }
  if (data.categoryId !== undefined) { fields.push('category_id = ?'); params.push(data.categoryId); }

  if (fields.length === 0) return;
  params.push(id);
  await executeRun(`UPDATE budgets SET ${fields.join(', ')} WHERE id = ?`, params);
}

export async function deleteBudget(id: string): Promise<void> {
  await executeRun('DELETE FROM budgets WHERE id = ?', [id]);
}
