import * as SQLite from 'expo-sqlite';
import { DEFAULT_CATEGORIES } from '../constants/categories';

// ─────────────────────────────────────────────
//  Seed inicial y migraciones de datos
//  Modo Producción: Inicia limpio sin datos de prueba
// ─────────────────────────────────────────────

const SEED_KEY = 'seed_v2_clean_done';

export async function seedDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  // 1. Crear tabla de meta (idempotente)
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // 2. Verificar si ya se inicializó el seed de categorías
  const alreadySeeded = await db.getFirstAsync<{ value: string }>(
    `SELECT value FROM app_meta WHERE key = ? LIMIT 1`,
    [SEED_KEY]
  );

  if (alreadySeeded) return;

  // ── Insertar categorías predefinidas únicamente ──
  for (const cat of DEFAULT_CATEGORIES) {
    await db.runAsync(
      `INSERT OR IGNORE INTO categories (id, name, type, icon, color, is_default)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [cat.id, cat.name, cat.type, cat.icon, cat.color, cat.isDefault ? 1 : 0]
    );
  }

  // ── Marcar inicialización limpia como hecha ─────
  await db.runAsync(
    `INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)`,
    [SEED_KEY, 'true']
  );
}

/**
 * Elimina todos los movimientos, cuentas y presupuestos,
 * restaurando la base de datos a un estado limpio de fábrica.
 */
export async function resetAllData(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    DELETE FROM movements;
    DELETE FROM budgets;
    DELETE FROM accounts;
  `);

  // Re-asegurar categorías predefinidas
  for (const cat of DEFAULT_CATEGORIES) {
    await db.runAsync(
      `INSERT OR IGNORE INTO categories (id, name, type, icon, color, is_default)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [cat.id, cat.name, cat.type, cat.icon, cat.color, cat.isDefault ? 1 : 0]
    );
  }
}
