import * as SQLite from 'expo-sqlite';
import { ALL_CREATE_STATEMENTS } from './schema';
import { seedDatabase } from './migrations';

// ─────────────────────────────────────────────
//  Inicializar y obtener la base de datos
//  Patrón mutex: todas las llamadas comparten
//  la misma promesa de inicialización
// ─────────────────────────────────────────────

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  // Ya inicializada
  if (dbInstance) return dbInstance;

  // Ya hay una inicialización en curso: esperar la misma promesa
  if (!initPromise) {
    initPromise = _initDatabase();
  }

  dbInstance = await initPromise;
  return dbInstance;
}

async function _initDatabase(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync('finanzas.db');

  // Configuración de SQLite
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync('PRAGMA journal_mode = WAL;');

  // Crear tablas
  for (const statement of ALL_CREATE_STATEMENTS) {
    await db.execAsync(statement);
  }

  // Seed inicial (una sola vez)
  await seedDatabase(db);

  return db;
}

// ─── Helpers de query ─────────────────────────

export async function executeQuery<T = unknown>(
  query: string,
  params: (string | number | null)[] = []
): Promise<T[]> {
  const db = await getDatabase();
  return await db.getAllAsync<T>(query, params);
}

export async function executeRun(
  query: string,
  params: (string | number | null)[] = []
): Promise<SQLite.SQLiteRunResult> {
  const db = await getDatabase();
  return await db.runAsync(query, params);
}

export async function executeFirst<T = unknown>(
  query: string,
  params: (string | number | null)[] = []
): Promise<T | null> {
  const db = await getDatabase();
  return await db.getFirstAsync<T>(query, params);
}
