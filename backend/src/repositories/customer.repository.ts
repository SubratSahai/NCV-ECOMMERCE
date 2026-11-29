import { getDb } from '../config/database';
import { Customer } from '../models';
import { generateId } from '../utils/helpers';

export function findCustomerByEmail(email: string): Customer | undefined {
  return getDb().prepare('SELECT * FROM customers WHERE email = ?').get(email) as Customer | undefined;
}

export function findCustomerById(id: string): Customer | undefined {
  return getDb().prepare('SELECT * FROM customers WHERE id = ?').get(id) as Customer | undefined;
}

export function createCustomer(data: Partial<Customer> & { password_hash: string }): Customer {
  const db = getDb();
  const id = generateId();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO customers (id, email, password_hash, first_name, last_name, phone, gst_number, company_name, customer_type, is_active, is_verified, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, ?)
  `).run(id, data.email, data.password_hash, data.first_name, data.last_name, data.phone ?? null, data.gst_number ?? null, data.company_name ?? null, data.customer_type ?? 'retail', now, now);
  return findCustomerById(id) as Customer;
}

export function updateCustomer(id: string, data: Partial<Customer>): Customer | undefined {
  const db = getDb();
  const now = new Date().toISOString();
  const fields = Object.entries(data).filter(([k]) => k !== 'id').map(([k]) => `${k} = ?`).join(', ');
  const values = Object.entries(data).filter(([k]) => k !== 'id').map(([, v]) => v);
  if (!fields) return findCustomerById(id);
  db.prepare(`UPDATE customers SET ${fields}, updated_at = ? WHERE id = ?`).run(...values, now, id);
  return findCustomerById(id);
}

export function saveRefreshToken(customerId: string, token: string): void {
  getDb().prepare('UPDATE customers SET refresh_token = ? WHERE id = ?').run(token, customerId);
}

export function clearRefreshToken(customerId: string): void {
  getDb().prepare('UPDATE customers SET refresh_token = NULL WHERE id = ?').run(customerId);
}

export function findCustomerAddresses(customerId: string) {
  return getDb().prepare('SELECT * FROM addresses WHERE customer_id = ? ORDER BY is_default DESC').all(customerId);
}

export function createAddress(customerId: string, data: Record<string, unknown>) {
  const db = getDb();
  const id = generateId();
  if (data.is_default) {
    db.prepare('UPDATE addresses SET is_default = 0 WHERE customer_id = ?').run(customerId);
  }
  db.prepare(`
    INSERT INTO addresses (id, customer_id, label, line1, line2, city, state, pincode, country, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, customerId, data.label ?? null, data.line1, data.line2 ?? null, data.city, data.state, data.pincode, data.country ?? 'India', data.is_default ? 1 : 0);
  return db.prepare('SELECT * FROM addresses WHERE id = ?').get(id);
}

export function findWishlist(customerId: string) {
  return getDb().prepare(`
    SELECT w.*, p.name, p.slug, p.price, p.mrp, p.placeholder_price, p.short_description
    FROM wishlists w JOIN products p ON p.id = w.product_id
    WHERE w.customer_id = ?
    ORDER BY w.created_at DESC
  `).all(customerId);
}

export function addToWishlist(customerId: string, productId: string) {
  const db = getDb();
  const id = generateId();
  db.prepare('INSERT OR IGNORE INTO wishlists (id, customer_id, product_id) VALUES (?, ?, ?)').run(id, customerId, productId);
}

export function removeFromWishlist(customerId: string, productId: string) {
  getDb().prepare('DELETE FROM wishlists WHERE customer_id = ? AND product_id = ?').run(customerId, productId);
}

export function findRecentlyViewed(customerId: string, limit = 10) {
  return getDb().prepare(`
    SELECT rv.*, p.name, p.slug, p.short_description
    FROM recently_viewed rv JOIN products p ON p.id = rv.product_id
    WHERE rv.customer_id = ?
    ORDER BY rv.viewed_at DESC
    LIMIT ?
  `).all(customerId, limit);
}

export function addRecentlyViewed(customerId: string, productId: string) {
  const db = getDb();
  db.prepare('DELETE FROM recently_viewed WHERE customer_id = ? AND product_id = ?').run(customerId, productId);
  const id = generateId();
  db.prepare('INSERT INTO recently_viewed (id, customer_id, product_id) VALUES (?, ?, ?)').run(id, customerId, productId);
}
