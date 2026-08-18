import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import { getCategoryTotals, getMonthlyTrend } from '../database/repositories/movements';
import { getAllCategories } from '../database/repositories/categories';
import { ReportsData, CategoryReport, MonthlyReport } from '../types/finance';

// ─────────────────────────────────────────────
//  Servicio de Reportes
// ─────────────────────────────────────────────

export async function getReportsData(
  startDate?: string,
  endDate?: string
): Promise<ReportsData> {
  const now = new Date();
  const from = startDate ?? format(startOfMonth(now), 'yyyy-MM-dd');
  const to = endDate ?? format(endOfMonth(now), 'yyyy-MM-dd');

  const [categories, expenseTotals, incomeTotals, monthlyTrend] = await Promise.all([
    getAllCategories(),
    getCategoryTotals('expense', from, to),
    getCategoryTotals('income', from, to),
    getMonthlyTrend(6),
  ]);

  const catMap = new Map(categories.map((c) => [c.id, c]));

  const totalExpenses = expenseTotals.reduce((s, r) => s + r.total, 0);
  const totalIncome = incomeTotals.reduce((s, r) => s + r.total, 0);

  const expensesByCategory: CategoryReport[] = expenseTotals
    .map((row) => {
      const cat = catMap.get(row.categoryId);
      return {
        categoryId: row.categoryId,
        categoryName: cat?.name ?? 'Sin categoría',
        categoryIcon: cat?.icon ?? 'ellipsis-horizontal',
        categoryColor: cat?.color ?? '#95A5A6',
        total: row.total,
        percentage: totalExpenses > 0 ? (row.total / totalExpenses) * 100 : 0,
        movementsCount: row.count,
      };
    })
    .sort((a, b) => b.total - a.total);

  const incomeByCategory: CategoryReport[] = incomeTotals
    .map((row) => {
      const cat = catMap.get(row.categoryId);
      return {
        categoryId: row.categoryId,
        categoryName: cat?.name ?? 'Sin categoría',
        categoryIcon: cat?.icon ?? 'cash',
        categoryColor: cat?.color ?? '#98FB98',
        total: row.total,
        percentage: totalIncome > 0 ? (row.total / totalIncome) * 100 : 0,
        movementsCount: row.count,
      };
    })
    .sort((a, b) => b.total - a.total);

  const trend: MonthlyReport[] = monthlyTrend.map((row) => ({
    month: row.month,
    income: row.income,
    expenses: row.expenses,
    savings: row.income - row.expenses,
  }));

  return {
    expensesByCategory,
    incomeByCategory,
    monthlyTrend: trend,
    totalIncome,
    totalExpenses,
    period: { start: from, end: to },
  };
}
