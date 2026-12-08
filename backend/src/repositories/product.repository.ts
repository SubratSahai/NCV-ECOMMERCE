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
  wattages?: number[];
  minWattage?: number;
  maxWattage?: number;
  ipRating?: string;
  ipRatings?: string[];
  colourTemp?: string;
  colourTemps?: string[];
  application?: string;
  applications?: string[];
  availability?: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isNew?: boolean;
  isTrending?: boolean;
  specialOffers?: boolean;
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
  if (filters.category && filters.category !== 'led-lighting') {
    conditions.push('(c.slug = ? OR parent_c.slug = ?)');
    params.push(filters.category, filters.category);
  } else if (filters.category === 'led-lighting') {
    conditions.push("c.slug != 'electrical-accessories'");
  }
  if (filters.search) {
    conditions.push('(p.name LIKE ? OR p.sku LIKE ? OR p.short_description LIKE ?)');
    params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
  }
  if (filters.wattages && filters.wattages.length > 0) {
    const placeholders = filters.wattages.map(() => '?').join(',');
    conditions.push(`p.wattage IN (${placeholders})`);
    params.push(...filters.wattages);
  } else if (filters.wattage !== undefined) {
    conditions.push('p.wattage = ?');
    params.push(filters.wattage);
  }
  if (filters.minWattage !== undefined) {
    conditions.push('p.wattage >= ?');
    params.push(filters.minWattage);
  }
  if (filters.maxWattage !== undefined) {
    conditions.push('p.wattage <= ?');
    params.push(filters.maxWattage);
  }
  if (filters.ipRatings && filters.ipRatings.length > 0) {
    const placeholders = filters.ipRatings.map(() => '?').join(',');
    conditions.push(`p.ip_rating IN (${placeholders})`);
    params.push(...filters.ipRatings);
  } else if (filters.ipRating) {
    conditions.push('p.ip_rating = ?');
    params.push(filters.ipRating);
  }
  if (filters.colourTemps && filters.colourTemps.length > 0) {
    const sub = filters.colourTemps.map(() => '(p.colour_temp LIKE ? OR p.name LIKE ? OR p.short_description LIKE ?)').join(' OR ');
    conditions.push(`(${sub})`);
    for (const ct of filters.colourTemps) {
      params.push(`%${ct}%`, `%${ct}%`, `%${ct}%`);
    }
  } else if (filters.colourTemp) {
    conditions.push('(p.colour_temp LIKE ? OR p.name LIKE ? OR p.short_description LIKE ?)');
    params.push(`%${filters.colourTemp}%`, `%${filters.colourTemp}%`, `%${filters.colourTemp}%`);
  }
  if (filters.applications && filters.applications.length > 0) {
    const sub = filters.applications.map(() => 'p.application LIKE ?').join(' OR ');
    conditions.push(`(${sub})`);
    for (const app of filters.applications) {
      params.push(`%${app}%`);
    }
  } else if (filters.application) {
    conditions.push('p.application LIKE ?');
    params.push(`%${filters.application}%`);
  }
  if (filters.availability) {
    conditions.push('(COALESCE(i.quantity, 100) - COALESCE(i.reserved_quantity, 0)) > 0');
  }
  if (filters.isFeatured) {
    conditions.push('p.is_featured = 1');
  }
  if (filters.isBestSeller) {
    conditions.push('p.is_best_seller = 1');
  }
  if (filters.isNew) {
    conditions.push('p.is_new = 1');
  }
  if (filters.isTrending) {
    conditions.push('p.is_trending = 1');
  }
  if (filters.specialOffers) {
    conditions.push('p.mrp IS NOT NULL AND p.price IS NOT NULL AND p.mrp > p.price');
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
    LEFT JOIN (
      SELECT product_id, SUM(quantity) as quantity, SUM(reserved_quantity) as reserved_quantity
      FROM inventory
      WHERE variant_id IS NULL
      GROUP BY product_id
    ) i ON i.product_id = p.id
    ${where}
  `;

  const total = (db.prepare(`SELECT COUNT(*) as cnt ${baseQuery}`).get(...params) as { cnt: number }).cnt;

  const data = db.prepare(`
    SELECT p.*, b.name as brand_name, b.slug as brand_slug,
           c.name as category_name, c.slug as category_slug,
           CASE
             WHEN COALESCE(i.quantity, 100) - COALESCE(i.reserved_quantity, 0) <= 0 THEN 'out_of_stock'
             WHEN COALESCE(i.quantity, 100) - COALESCE(i.reserved_quantity, 0) <= 10 THEN 'low_stock'
             ELSE 'in_stock'
           END as stock_status,
           (SELECT url FROM product_images WHERE product_id = p.id ORDER BY sort_order LIMIT 1) as primary_image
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
    SELECT p.*, b.name as brand_name, b.slug as brand_slug,
           (SELECT url FROM product_images WHERE product_id = p.id ORDER BY sort_order LIMIT 1) as primary_image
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
    SELECT p.*, b.name as brand_name,
           (SELECT url FROM product_images WHERE product_id = p.id ORDER BY sort_order LIMIT 1) as primary_image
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

function upsertPrimaryImage(productId: string, imageUrl: string, altText?: string): void {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM product_images WHERE product_id = ? ORDER BY sort_order LIMIT 1').get(productId) as { id: string } | undefined;
  if (existing) {
    db.prepare('UPDATE product_images SET url = ?, alt = COALESCE(?, alt) WHERE id = ?').run(imageUrl, altText ?? null, existing.id);
  } else {
    db.prepare('INSERT INTO product_images (id, product_id, url, alt, is_primary, sort_order) VALUES (?, ?, ?, ?, 1, 0)').run(
      generateId(),
      productId,
      imageUrl,
      altText ?? null
    );
  }
}

export function createProduct(data: Partial<Product> & { image_url?: string }): Product {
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
    data.price ?? null, data.mrp ?? null, data.placeholder_price ?? (data.price != null ? 0 : 1),
    data.wattage ?? null, data.voltage ?? null, data.ip_rating ?? null,
    data.colour_temp ?? null, data.lumens ?? null, data.beam_angle ?? null,
    data.application ?? null, data.material ?? null, data.certifications ?? null,
    data.warranty_months ?? null, data.is_active ?? 1, data.is_featured ?? 0,
    data.meta_title ?? null, data.meta_description ?? null, now, now
  );
  if (data.image_url) {
    upsertPrimaryImage(id, data.image_url, data.name);
  }
  return findProductById(id) as Product;
}

const ALLOWED_UPDATE_FIELDS = new Set([
  'brand_id', 'category_id', 'name', 'slug', 'sku', 'description', 'short_description',
  'price', 'mrp', 'placeholder_price', 'wattage', 'voltage', 'ip_rating', 'colour_temp',
  'lumens', 'beam_angle', 'application', 'material', 'certifications', 'warranty_months',
  'is_active', 'is_featured', 'is_best_seller', 'is_new', 'is_trending', 'meta_title', 'meta_description',
]);

export function updateProduct(id: string, data: Partial<Product> & { image_url?: string }): Product | undefined {
  const db = getDb();
  const now = new Date().toISOString();
  const entries = Object.entries(data).filter(([k]) => ALLOWED_UPDATE_FIELDS.has(k));
  if (entries.length > 0) {
    const fields = entries.map(([k]) => `${k} = ?`).join(', ');
    const values = entries.map(([, v]) => v);
    db.prepare(`UPDATE products SET ${fields}, updated_at = ? WHERE id = ?`).run(...values, now, id);
  }
  if (data.image_url !== undefined) {
    if (data.image_url) {
      upsertPrimaryImage(id, data.image_url, data.name);
    } else {
      db.prepare('DELETE FROM product_images WHERE product_id = ?').run(id);
    }
  }
  return findProductById(id);
}

export function deleteProduct(id: string): void {
  getDb().prepare('UPDATE products SET is_active = 0 WHERE id = ?').run(id);
}
