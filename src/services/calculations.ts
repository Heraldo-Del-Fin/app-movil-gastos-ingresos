import { Currency, CURRENCIES } from '../types/finance';

// ─────────────────────────────────────────────
//  Utilidades de cálculos financieros
// ─────────────────────────────────────────────

/**
 * Formatear un monto como moneda
 */
export function formatCurrency(amount: number, currency: Currency = 'COP'): string {
  const { locale } = CURRENCIES[currency];

  // Para COP, mostrar sin decimales por ser montos grandes
  if (currency === 'COP' || currency === 'ARS') {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formatear número compacto (ej: 1.5M, 300K)
 */
export function formatCompact(amount: number, currency: Currency = 'COP'): string {
  const { symbol } = CURRENCIES[currency];
  const abs = Math.abs(amount);

  if (abs >= 1_000_000_000) {
    return `${symbol}${(amount / 1_000_000_000).toFixed(1)}B`;
  }
  if (abs >= 1_000_000) {
    return `${symbol}${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${symbol}${(amount / 1_000).toFixed(0)}K`;
  }

  return formatCurrency(amount, currency);
}

/**
 * Calcular tasa de ahorro
 */
export function calculateSavingsRate(income: number, expenses: number): number {
  if (income <= 0) return 0;
  const savings = income - expenses;
  return Math.max(0, (savings / income) * 100);
}

/**
 * Calcular porcentaje de cambio entre dos valores
 */
export function calculatePercentageChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / Math.abs(previous)) * 100;
}

/**
 * Redondear a 2 decimales
 */
export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Sumar un array de números
 */
export function sum(numbers: number[]): number {
  return numbers.reduce((acc, n) => acc + n, 0);
}

/**
 * Calcular balance desde movimientos (sin guardar en BD)
 */
export function calculateBalance(
  initialBalance: number,
  movements: Array<{ type: string; amount: number }>
): number {
  return movements.reduce((balance, mov) => {
    if (mov.type === 'income') return balance + mov.amount;
    if (mov.type === 'expense') return balance - mov.amount;
    return balance;
  }, initialBalance);
}

/**
 * Parsear string de monto a número (manejo de comas y puntos)
 */
export function parseAmount(value: string): number {
  // Eliminar cualquier carácter que no sea dígito, punto o coma
  const cleaned = value.replace(/[^\d.,]/g, '');

  // Si tiene coma como separador decimal (formato colombiano: 1.500,50)
  if (cleaned.includes(',')) {
    return parseFloat(cleaned.replace(/\./g, '').replace(',', '.')) || 0;
  }

  return parseFloat(cleaned.replace(/,/g, '')) || 0;
}
