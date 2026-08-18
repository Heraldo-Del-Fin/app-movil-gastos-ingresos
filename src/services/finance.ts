import { format, startOfWeek, endOfWeek, eachDayOfInterval, subDays } from 'date-fns';
import { es } from 'date-fns/locale';
import { getAllAccountsWithBalance } from '../database/repositories/accounts';
import { getRecentMovements, getMonthlyTotals, getWeeklyData } from '../database/repositories/movements';
import { DashboardSummary, WeeklyDataPoint } from '../types/finance';
import { calculateSavingsRate } from './calculations';

// ─────────────────────────────────────────────
//  Servicio de finanzas (lógica de negocio)
// ─────────────────────────────────────────────

export async function getDashboardData(): Promise<DashboardSummary> {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  // Ejecutar queries en paralelo
  const [accounts, monthlyTotals, recentMovements] = await Promise.all([
    getAllAccountsWithBalance(),
    getMonthlyTotals(year, month),
    getRecentMovements(5),
  ]);

  // Balance total = suma de balances de todas las cuentas
  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  // Datos de la semana actual
  const weekStart = format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const weekEnd = format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const weeklyRaw = await getWeeklyData(weekStart, weekEnd);

  // Rellenar días sin movimientos con 0
  const weekDays = eachDayOfInterval({
    start: startOfWeek(now, { weekStartsOn: 1 }),
    end: endOfWeek(now, { weekStartsOn: 1 }),
  });

  const weeklyData: WeeklyDataPoint[] = weekDays.map((day) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const existing = weeklyRaw.find((w) => w.date === dateStr);
    return {
      day: format(day, 'EEE', { locale: es }),
      date: dateStr,
      income: existing?.income ?? 0,
      expense: existing?.expense ?? 0,
    };
  });

  const savingsRate = calculateSavingsRate(
    monthlyTotals.income,
    monthlyTotals.expenses
  );

  return {
    totalBalance,
    monthlyIncome: monthlyTotals.income,
    monthlyExpenses: monthlyTotals.expenses,
    monthlySavings: monthlyTotals.income - monthlyTotals.expenses,
    savingsRate,
    recentMovements,
    accounts,
    weeklyData,
  };
}
