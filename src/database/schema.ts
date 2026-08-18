// ─────────────────────────────────────────────
//  Definición del esquema de base de datos
// ─────────────────────────────────────────────

export const TABLES = {
  ACCOUNTS: 'accounts',
  CATEGORIES: 'categories',
  MOVEMENTS: 'movements',
  BUDGETS: 'budgets',
} as const;

export const CREATE_ACCOUNTS_TABLE = `
  CREATE TABLE IF NOT EXISTS ${TABLES.ACCOUNTS} (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'checking',
    currency TEXT NOT NULL DEFAULT 'COP',
    initial_balance REAL NOT NULL DEFAULT 0,
    color TEXT NOT NULL DEFAULT '#6C63FF',
    icon TEXT NOT NULL DEFAULT 'wallet',
    created_at TEXT NOT NULL
  );
`;

export const CREATE_CATEGORIES_TABLE = `
  CREATE TABLE IF NOT EXISTS ${TABLES.CATEGORIES} (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'expense',
    icon TEXT NOT NULL DEFAULT 'ellipsis-horizontal',
    color TEXT NOT NULL DEFAULT '#95A5A6',
    is_default INTEGER NOT NULL DEFAULT 0
  );
`;

export const CREATE_MOVEMENTS_TABLE = `
  CREATE TABLE IF NOT EXISTS ${TABLES.MOVEMENTS} (
    id TEXT PRIMARY KEY NOT NULL,
    account_id TEXT NOT NULL,
    category_id TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'expense',
    amount REAL NOT NULL DEFAULT 0,
    description TEXT NOT NULL DEFAULT '',
    date TEXT NOT NULL,
    notes TEXT,
    transfer_to_account_id TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (account_id) REFERENCES ${TABLES.ACCOUNTS}(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES ${TABLES.CATEGORIES}(id)
  );
`;

export const CREATE_BUDGETS_TABLE = `
  CREATE TABLE IF NOT EXISTS ${TABLES.BUDGETS} (
    id TEXT PRIMARY KEY NOT NULL,
    category_id TEXT NOT NULL,
    amount REAL NOT NULL DEFAULT 0,
    period TEXT NOT NULL DEFAULT 'monthly',
    start_date TEXT NOT NULL,
    end_date TEXT,
    FOREIGN KEY (category_id) REFERENCES ${TABLES.CATEGORIES}(id) ON DELETE CASCADE
  );
`;

export const ALL_CREATE_STATEMENTS = [
  CREATE_ACCOUNTS_TABLE,
  CREATE_CATEGORIES_TABLE,
  CREATE_MOVEMENTS_TABLE,
  CREATE_BUDGETS_TABLE,
];
