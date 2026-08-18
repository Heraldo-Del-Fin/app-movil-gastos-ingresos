// ─────────────────────────────────────────────
//  Tipos core de la app de finanzas
// ─────────────────────────────────────────────

export type MovementType = 'income' | 'expense' | 'transfer';
export type AccountType = 'checking' | 'savings' | 'cash' | 'credit';
export type BudgetPeriod = 'monthly' | 'weekly' | 'yearly';
export type Currency = 'COP' | 'USD' | 'EUR' | 'MXN' | 'ARS' | 'BRL' | 'PEN';

// ─── Cuenta ───────────────────────────────────
export interface Account {
  id: string;
  name: string;
  type: AccountType;
  currency: Currency;
  initialBalance: number;
  color: string;
  icon: string;
  createdAt: string;
}

// Cuenta con balance calculado desde movimientos
export interface AccountWithBalance extends Account {
  balance: number;
  totalIncome: number;
  totalExpenses: number;
}

// ─── Categoría ────────────────────────────────
export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense' | 'both';
  icon: string;
  color: string;
  isDefault: boolean;
}

// ─── Movimiento ───────────────────────────────
export interface Movement {
  id: string;
  accountId: string;
  categoryId: string;
  type: MovementType;
  amount: number;
  description: string;
  date: string; // ISO date string YYYY-MM-DD
  notes?: string;
  transferToAccountId?: string; // solo para transferencias
  createdAt: string;
  updatedAt: string;
}

// Movimiento enriquecido con datos relacionados
export interface MovementWithDetails extends Movement {
  accountName: string;
  accountColor: string;
  accountCurrency: Currency;
  transferToAccountName?: string;
  transferToAccountColor?: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
}

// ─── Presupuesto ──────────────────────────────
export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  period: BudgetPeriod;
  startDate: string;
  endDate?: string;
}

// Presupuesto con gasto calculado
export interface BudgetWithSpending extends Budget {
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  spent: number;
  remaining: number;
  percentage: number;
  isOverBudget: boolean;
  isNearLimit: boolean; // >= 80%
}

// ─── Dashboard ────────────────────────────────
export interface DashboardSummary {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySavings: number;
  savingsRate: number;
  recentMovements: MovementWithDetails[];
  accounts: AccountWithBalance[];
  weeklyData: WeeklyDataPoint[];
}

export interface WeeklyDataPoint {
  day: string;
  income: number;
  expense: number;
  date: string;
}

// ─── Reportes ─────────────────────────────────
export interface CategoryReport {
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  total: number;
  percentage: number;
  movementsCount: number;
}

export interface MonthlyReport {
  month: string; // 'YYYY-MM'
  income: number;
  expenses: number;
  savings: number;
}

export interface ReportsData {
  expensesByCategory: CategoryReport[];
  incomeByCategory: CategoryReport[];
  monthlyTrend: MonthlyReport[];
  totalIncome: number;
  totalExpenses: number;
  period: { start: string; end: string };
}

// ─── Formularios ──────────────────────────────
export interface MovementFormData {
  type: MovementType;
  amount: string;
  accountId: string;
  categoryId: string;
  description: string;
  date: string;
  notes?: string;
  transferToAccountId?: string;
}

export interface AccountFormData {
  name: string;
  type: AccountType;
  currency: Currency;
  initialBalance: string;
  color: string;
  icon: string;
}

export interface BudgetFormData {
  categoryId: string;
  amount: string;
  period: BudgetPeriod;
  startDate: string;
}

// ─── Filtros ──────────────────────────────────
export interface MovementFilters {
  type?: MovementType;
  accountId?: string;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

// ─── Currencies ───────────────────────────────
export const CURRENCIES: Record<Currency, { symbol: string; name: string; locale: string }> = {
  COP: { symbol: '$', name: 'Peso Colombiano', locale: 'es-CO' },
  USD: { symbol: '$', name: 'Dólar Estadounidense', locale: 'en-US' },
  EUR: { symbol: '€', name: 'Euro', locale: 'de-DE' },
  MXN: { symbol: '$', name: 'Peso Mexicano', locale: 'es-MX' },
  ARS: { symbol: '$', name: 'Peso Argentino', locale: 'es-AR' },
  BRL: { symbol: 'R$', name: 'Real Brasileño', locale: 'pt-BR' },
  PEN: { symbol: 'S/', name: 'Sol Peruano', locale: 'es-PE' },
};
