import { executeQuery, executeRun } from '../database';
import { Category } from '../../types/finance';
import { generateId } from '../../utils/uuid';

interface CategoryRow {
  id: string;
  name: string;
  type: string;
  icon: string;
  color: string;
  is_default: number;
}

function mapRow(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    type: row.type as Category['type'],
    icon: row.icon,
    color: row.color,
    isDefault: row.is_default === 1,
  };
}

export async function getAllCategories(): Promise<Category[]> {
  const rows = await executeQuery<CategoryRow>(
    `SELECT * FROM categories ORDER BY is_default DESC, name ASC`
  );
  return rows.map(mapRow);
}

export async function getCategoriesByType(type: 'income' | 'expense' | 'both'): Promise<Category[]> {
  const rows = await executeQuery<CategoryRow>(
    `SELECT * FROM categories WHERE type = ? OR type = 'both' ORDER BY is_default DESC, name ASC`,
    [type]
  );
  return rows.map(mapRow);
}

export async function createCategory(data: Omit<Category, 'id' | 'isDefault'>): Promise<Category> {
  const id = generateId();
  await executeRun(
    `INSERT INTO categories (id, name, type, icon, color, is_default) VALUES (?, ?, ?, ?, ?, 0)`,
    [id, data.name, data.type, data.icon, data.color]
  );
  return { ...data, id, isDefault: false };
}

export async function deleteCategory(id: string): Promise<void> {
  await executeRun('DELETE FROM categories WHERE id = ? AND is_default = 0', [id]);
}
