import { getDb } from '../config/database';
import { Category, CategoryTree } from '../models';
import { generateId } from '../utils/helpers';

export function findAllCategories(): Category[] {
  return getDb().prepare('SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order, name').all() as Category[];
}

export function findCategoryBySlug(slug: string): Category | undefined {
  return getDb().prepare('SELECT * FROM categories WHERE slug = ? AND is_active = 1').get(slug) as Category | undefined;
}

export function findCategoryById(id: string): Category | undefined {
  return getDb().prepare('SELECT * FROM categories WHERE id = ?').get(id) as Category | undefined;
}

export function buildCategoryTree(categories: Category[]): CategoryTree[] {
  const map = new Map<string, CategoryTree>();
  const roots: CategoryTree[] = [];

  for (const cat of categories) {
    map.set(cat.id, { ...cat, children: [] });
  }

  for (const cat of map.values()) {
    if (cat.parent_id) {
      const parent = map.get(cat.parent_id);
      if (parent) parent.children.push(cat);
      else roots.push(cat);
    } else {
      roots.push(cat);
    }
  }

  return roots;
}

export function createCategory(data: Partial<Category>): Category {
  const db = getDb();
  const id = generateId();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO categories (id, parent_id, name, slug, description, image_url, sort_order, is_active, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, data.parent_id ?? null, data.name, data.slug, data.description ?? null, data.image_url ?? null, data.sort_order ?? 0, 1, now, now);
  return findCategoryById(id) as Category;
}

export function updateCategory(id: string, data: Partial<Category>): Category | undefined {
  const db = getDb();
  const now = new Date().toISOString();
  const fields = Object.entries(data).filter(([k]) => k !== 'id').map(([k]) => `${k} = ?`).join(', ');
  const values = Object.entries(data).filter(([k]) => k !== 'id').map(([, v]) => v);
  db.prepare(`UPDATE categories SET ${fields}, updated_at = ? WHERE id = ?`).run(...values, now, id);
  return findCategoryById(id);
}

export function deleteCategory(id: string): void {
  getDb().prepare('UPDATE categories SET is_active = 0 WHERE id = ?').run(id);
}
