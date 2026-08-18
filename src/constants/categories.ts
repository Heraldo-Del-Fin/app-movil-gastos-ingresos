import { Category } from '../types/finance';

// ─────────────────────────────────────────────
//  Categorías predefinidas con iconos y colores
// ─────────────────────────────────────────────

export const DEFAULT_CATEGORIES: Category[] = [
  // ── GASTOS ────────────────────────────────
  {
    id: 'cat-food',
    name: 'Alimentación',
    type: 'expense',
    icon: 'restaurant',
    color: '#FF6B6B',
    isDefault: true,
  },
  {
    id: 'cat-transport',
    name: 'Transporte',
    type: 'expense',
    icon: 'car',
    color: '#4ECDC4',
    isDefault: true,
  },
  {
    id: 'cat-housing',
    name: 'Vivienda',
    type: 'expense',
    icon: 'home',
    color: '#45B7D1',
    isDefault: true,
  },
  {
    id: 'cat-health',
    name: 'Salud',
    type: 'expense',
    icon: 'medical',
    color: '#96CEB4',
    isDefault: true,
  },
  {
    id: 'cat-entertainment',
    name: 'Entretenimiento',
    type: 'expense',
    icon: 'game-controller',
    color: '#FFEAA7',
    isDefault: true,
  },
  {
    id: 'cat-education',
    name: 'Educación',
    type: 'expense',
    icon: 'school',
    color: '#DDA0DD',
    isDefault: true,
  },
  {
    id: 'cat-clothing',
    name: 'Ropa',
    type: 'expense',
    icon: 'shirt',
    color: '#F0A500',
    isDefault: true,
  },
  {
    id: 'cat-technology',
    name: 'Tecnología',
    type: 'expense',
    icon: 'phone-portrait',
    color: '#6C63FF',
    isDefault: true,
  },
  {
    id: 'cat-services',
    name: 'Servicios',
    type: 'expense',
    icon: 'flash',
    color: '#A8E6CF',
    isDefault: true,
  },
  {
    id: 'cat-personal',
    name: 'Personal',
    type: 'expense',
    icon: 'person',
    color: '#FF8B94',
    isDefault: true,
  },
  {
    id: 'cat-other-expense',
    name: 'Otros gastos',
    type: 'expense',
    icon: 'ellipsis-horizontal',
    color: '#95A5A6',
    isDefault: true,
  },

  // ── INGRESOS ──────────────────────────────
  {
    id: 'cat-salary',
    name: 'Salario',
    type: 'income',
    icon: 'briefcase',
    color: '#00B4D8',
    isDefault: true,
  },
  {
    id: 'cat-freelance',
    name: 'Freelance',
    type: 'income',
    icon: 'laptop',
    color: '#06D6A0',
    isDefault: true,
  },
  {
    id: 'cat-investment',
    name: 'Inversiones',
    type: 'income',
    icon: 'trending-up',
    color: '#FFB347',
    isDefault: true,
  },
  {
    id: 'cat-gift',
    name: 'Regalos',
    type: 'income',
    icon: 'gift',
    color: '#FF69B4',
    isDefault: true,
  },
  {
    id: 'cat-rental',
    name: 'Arriendo',
    type: 'income',
    icon: 'business',
    color: '#87CEEB',
    isDefault: true,
  },
  {
    id: 'cat-other-income',
    name: 'Otros ingresos',
    type: 'income',
    icon: 'cash',
    color: '#98FB98',
    isDefault: true,
  },
  // ── TRANSFERENCIAS / RETIROS ──────────────
  {
    id: 'cat-transfer',
    name: 'Transferencia / Retiro',
    type: 'both',
    icon: 'swap-horizontal',
    color: '#FFB347',
    isDefault: true,
  },
];

export const EXPENSE_CATEGORIES = DEFAULT_CATEGORIES.filter(
  (c) => c.type === 'expense'
);

export const INCOME_CATEGORIES = DEFAULT_CATEGORIES.filter(
  (c) => c.type === 'income'
);

export const getCategoryById = (id: string): Category | undefined =>
  DEFAULT_CATEGORIES.find((c) => c.id === id);

// Colores de cuentas predefinidos
export const ACCOUNT_COLORS = [
  '#6C63FF', // Violeta
  '#00B4D8', // Azul cian
  '#06D6A0', // Verde menta
  '#FFB347', // Naranja
  '#FF6B6B', // Rojo coral
  '#FF69B4', // Rosa
  '#87CEEB', // Azul cielo
  '#DDA0DD', // Lavanda
  '#98FB98', // Verde claro
  '#F0A500', // Dorado
];

// Iconos de cuentas disponibles (todos válidos en Ionicons)
export const ACCOUNT_ICONS = [
  'wallet',
  'card',
  'cash',
  'storefront',
  'business',
  'home',
  'phone-portrait',
  'star',
  'heart',
  'diamond',
];
