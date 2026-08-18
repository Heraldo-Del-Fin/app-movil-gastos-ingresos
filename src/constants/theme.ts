// ─────────────────────────────────────────────
//  Design Tokens — Sistema de Temas (Dark / Light)
// ─────────────────────────────────────────────

export interface ThemeColors {
  // Fondos
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceHighlight: string;
  border: string;
  borderLight: string;

  // Acentos
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  secondaryLight: string;

  // Semánticos
  income: string;
  incomeLight: string;
  incomeBg: string;
  expense: string;
  expenseLight: string;
  expenseBg: string;
  transfer: string;
  transferLight: string;
  transferBg: string;

  // Alertas
  warning: string;
  danger: string;
  success: string;

  // Texto
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textDisabled: string;

  // Especiales
  overlay: string;
  card: string;
  gradient1: string;
  gradient2: string;
}

export const DARK_COLORS: ThemeColors = {
  // Fondos
  background: '#0D0D1A',
  surface: '#161628',
  surfaceElevated: '#1E1E35',
  surfaceHighlight: '#252540',
  border: '#2A2A4A',
  borderLight: '#333355',

  // Acentos
  primary: '#6C63FF',
  primaryLight: '#8B84FF',
  primaryDark: '#5548E0',
  secondary: '#00B4D8',
  secondaryLight: '#48CAE4',

  // Semánticos
  income: '#06D6A0',
  incomeLight: '#34EDB8',
  incomeBg: 'rgba(6, 214, 160, 0.12)',
  expense: '#FF6B6B',
  expenseLight: '#FF9090',
  expenseBg: 'rgba(255, 107, 107, 0.12)',
  transfer: '#FFB347',
  transferLight: '#FFC97A',
  transferBg: 'rgba(255, 179, 71, 0.12)',

  // Alertas
  warning: '#FFB347',
  danger: '#FF4757',
  success: '#06D6A0',

  // Texto
  textPrimary: '#FFFFFF',
  textSecondary: '#9999BB',
  textTertiary: '#666688',
  textDisabled: '#44445A',

  // Especiales
  overlay: 'rgba(0, 0, 0, 0.7)',
  card: '#161628',
  gradient1: '#6C63FF',
  gradient2: '#00B4D8',
};

export const LIGHT_COLORS: ThemeColors = {
  // Fondos
  background: '#F4F6FA',
  surface: '#FFFFFF',
  surfaceElevated: '#F8FAFC',
  surfaceHighlight: '#EEF2F6',
  border: '#E2E8F0',
  borderLight: '#CBD5E1',

  // Acentos
  primary: '#5B50E6',
  primaryLight: '#7B72F0',
  primaryDark: '#453BC9',
  secondary: '#0284C7',
  secondaryLight: '#38BDF8',

  // Semánticos
  income: '#10B981',
  incomeLight: '#34D399',
  incomeBg: 'rgba(16, 185, 129, 0.12)',
  expense: '#EF4444',
  expenseLight: '#F87171',
  expenseBg: 'rgba(239, 68, 68, 0.12)',
  transfer: '#F59E0B',
  transferLight: '#FBBF24',
  transferBg: 'rgba(245, 158, 11, 0.12)',

  // Alertas
  warning: '#F59E0B',
  danger: '#EF4444',
  success: '#10B981',

  // Texto
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textTertiary: '#94A3B8',
  textDisabled: '#CBD5E1',

  // Especiales
  overlay: 'rgba(15, 23, 42, 0.5)',
  card: '#FFFFFF',
  gradient1: '#5B50E6',
  gradient2: '#0284C7',
};

// Fallback estático
export const COLORS = DARK_COLORS;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const FONT_SIZE = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  display: 40,
} as const;

export const FONT_WEIGHT = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};
