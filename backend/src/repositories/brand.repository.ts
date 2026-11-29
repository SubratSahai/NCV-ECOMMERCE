import { getDb } from '../config/database';
import { Brand } from '../models';
import { generateId } from '../utils/helpers';

export function findAllBrands(): Brand[] {
  return getDb().prepare('SELECT * FROM brands WHERE is_active = 1 ORDER BY name').all() as Brand[];
}

export function findBrandBySlug(slug: string): Brand | undefined {
  return getDb().prepare('SELECT * FROM brands WHERE slug = ? AND is_active = 1').get(slug) as Brand | undefined;
}

export function findBrandById(id: string): Brand | undefined {
  return getDb().prepare('SELECT * FROM brands WHERE id = ?').get(id) as Brand | undefined;
}

export function createBrand(data: Partial<Brand>): Brand {
  const db = getDb();
  const id = generateId();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO brands (id, name, slug, logo_url, description, website, is_active, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, data.name, data.slug, data.logo_url ?? null, data.description ?? null, data.website ?? null, 1, now, now);
  return findBrandById(id) as Brand;
}

export function updateBrand(id: string, data: Partial<Brand>): Brand | undefined {
  const db = getDb();
  const now = new Date().toISOString();
  const fields = Object.entries(data).filter(([k]) => k !== 'id').map(([k]) => `${k} = ?`).join(', ');
  const values = Object.entries(data).filter(([k]) => k !== 'id').map(([, v]) => v);
  db.prepare(`UPDATE brands SET ${fields}, updated_at = ? WHERE id = ?`).run(...values, now, id);
  return findBrandById(id);
}

export function deleteBrand(id: string): void {
  getDb().prepare('UPDATE brands SET is_active = 0 WHERE id = ?').run(id);
}
