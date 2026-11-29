import { getDb } from '../config/database';
import { Product } from '../models';
import { generateId } from '../utils/helpers';
import { parsePagination } from '../utils/pagination';

export interface ProductFilters {
  brand?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  wattage?: number;
  ipRating?: string;
  colourTemp?: string;
  application?: string;
  availability?: boolean;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export function findProducts(filters: ProductFilters): { data: Product[]; total: number } {
  const db = getDb();
  const { page = 1, limit = 20 } = filters;
  const { offset } = parsePagination({ page, limit });

  const conditions: string[] = ['p.is_active = 1'];
  const params: unknown[] = [];

  if (filters.brand) {
    conditions.push('b.slug = ?');
    params.push(filters.brand);
  }
  if (filters.category) {
    conditions.push('(c.slug = ? OR parent_c.slug = ?)');
    params.push(filters.category, filters.category);
  }
  if (filters.wattage !== undefined) {
    conditions.push('p.wattage = ?');
    params.push(filters.wattage);
  }
  if (filters.ipRating) {
    conditions.push('p.ip_rating = ?');
    params.push(filters.ipRating);
  }
  if (filters.colourTemp) {
    conditions.push('p.colour_temp = ?');
    params.push(filters.colourTemp);
  }
  if (filters.application) {
    conditions.push('p.application LIKE ?');
    params.push(`%${filters.application}%`);
  }
  if (filters.availability) {
    conditions.push('i.quantity > i.reserved_quantity');
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const allowedSort: Record<string, string> = {
    name: 'p.name',
    wattage: 'p.wattage',
    created_at: 'p.created_at',
    price: 'p.price',
  };
  const sortCol = allowedSort[filters.sortBy || 'created_at'] || 'p.created_at';
  const sortDir = filters.sortOrder === 'asc' ? 'ASC' : 'DESC';

  const baseQuery = `
    FROM products p
    JOIN brands b ON b.id = p.brand_id
    JOIN categories c ON c.id = p.category_id
    LEFT JOIN categories parent_c ON parent_c.id = c.parent_id
    LEFT JOIN inventory i ON i.product_id = p.id AND i.variant_id IS NULL
    ${where}
  `;

  const total = (db.prepare(`SELECT COUNT(*) as cnt ${baseQuery}`).get(...params) as { cnt: number }).cnt;

  const data = db.prepare(`
    SELECT p.*, b.name as brand_name, b.slug as brand_slug,
           c.name as category_name, c.slug as category_slug
    ${baseQuery}
    ORDER BY ${sortCol} ${sortDir}
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset) as Product[];

  return { data, total };
}

export function findProductBySlug(slug: string): Product | undefined {
  const db = getDb();
  return db.prepare(`
    SELECT p.*, b.name as brand_name, b.slug as brand_slug,
           c.name as category_name, c.slug as category_slug
    FROM products p
    JOIN brands b ON b.id = p.brand_id
    JOIN categories c ON c.id = p.category_id
    WHERE p.slug = ? AND p.is_active = 1
  `).get(slug) as Product | undefined;
}

export function findProductById(id: string): Product | undefined {
  const db = getDb();
  return db.prepare(`
    SELECT p.*, b.name as brand_name, b.slug as brand_slug,
           c.name as category_name, c.slug as category_slug
    FROM products p
    JOIN brands b ON b.id = p.brand_id
    JOIN categories c ON c.id = p.category_id
    WHERE p.id = ?
  `).get(id) as Product | undefined;
}

export function searchProducts(query: string, limit = 20): Product[] {
  const db = getDb();
  return db.prepare(`
    SELECT p.*, b.name as brand_name, b.slug as brand_slug
    FROM products_fts fts
    JOIN products p ON p.rowid = fts.rowid
    JOIN brands b ON b.id = p.brand_id
    WHERE products_fts MATCH ? AND p.is_active = 1
    ORDER BY rank
    LIMIT ?
  `).all(query + '*', limit) as Product[];
}

export function findRelatedProducts(productId: string, categoryId: string, limit = 8): Product[] {
  const db = getDb();
  return db.prepare(`
    SELECT p.*, b.name as brand_name
    FROM products p
    JOIN brands b ON b.id = p.brand_id
    WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1
    ORDER BY RANDOM()
    LIMIT ?
  `).all(categoryId, productId, limit) as Product[];
}

export function findProductImages(productId: string) {
  return getDb().prepare('SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order').all(productId);
}

export function findProductSpecs(productId: string) {
  return getDb().prepare('SELECT * FROM product_specifications WHERE product_id = ? ORDER BY sort_order').all(productId);
}

export function createProduct(data: Partial<Product>): Product {
  const db = getDb();
  const id = generateId();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO products (id, brand_id, category_id, name, slug, sku, description, short_description,
      price, mrp, placeholder_price, wattage, voltage, ip_rating, colour_temp, lumens, beam_angle,
      application, material, certifications, warranty_months, is_active, is_featured, meta_title, meta_description,
      created_at, updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    id, data.brand_id, data.category_id, data.name, data.slug, data.sku ?? null,
    data.description ?? null, data.short_description ?? null,
    data.price ?? null, data.mrp ?? null, data.placeholder_price ?? 1,
    data.wattage ?? null, data.voltage ?? null, data.ip_rating ?? null,
    data.colour_temp ?? null, data.lumens ?? null, data.beam_angle ?? null,
    data.application ?? null, data.material ?? null, data.certifications ?? null,
    data.warranty_months ?? null, data.is_active ?? 1, data.is_featured ?? 0,
    data.meta_title ?? null, data.meta_description ?? null, now, now
  );
  return findProductById(id) as Product;
}

export function updateProduct(id: string, data: Partial<Product>): Product | undefined {
  const db = getDb();
  const now = new Date().toISOString();
  const fields = Object.entries(data)
    .filter(([k]) => k !== 'id')
    .map(([k]) => `${k} = ?`)
    .join(', ');
  const values = Object.entries(data)
    .filter(([k]) => k !== 'id')
    .map(([, v]) => v);
  db.prepare(`UPDATE products SET ${fields}, updated_at = ? WHERE id = ?`).run(...values, now, id);
  return findProductById(id);
}

export function deleteProduct(id: string): void {
  getDb().prepare('UPDATE products SET is_active = 0 WHERE id = ?').run(id);
}
