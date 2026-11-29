import { getDb } from '../config/database';
import { Cart, CartItem } from '../models';
import { generateId } from '../utils/helpers';

export function findOrCreateCart(customerId?: string, sessionId?: string): Cart {
  const db = getDb();
  let cart: Cart | undefined;

  if (customerId) {
    cart = db.prepare('SELECT * FROM carts WHERE customer_id = ?').get(customerId) as Cart | undefined;
  } else if (sessionId) {
    cart = db.prepare('SELECT * FROM carts WHERE session_id = ?').get(sessionId) as Cart | undefined;
  }

  if (!cart) {
    const id = generateId();
    const now = new Date().toISOString();
    db.prepare('INSERT INTO carts (id, customer_id, session_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?)').run(id, customerId ?? null, sessionId ?? null, now, now);
    cart = db.prepare('SELECT * FROM carts WHERE id = ?').get(id) as Cart;
  }

  return cart;
}

export function getCartWithItems(cartId: string) {
  const db = getDb();
  const cart = db.prepare('SELECT * FROM carts WHERE id = ?').get(cartId) as Cart | undefined;
  if (!cart) return null;

  const items = db.prepare(`
    SELECT ci.*, p.name, p.slug, p.price, p.mrp, p.placeholder_price, p.short_description,
           b.name as brand_name
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    JOIN brands b ON b.id = p.brand_id
    WHERE ci.cart_id = ?
  `).all(cartId);

  return { ...cart, items };
}

export function addToCart(cartId: string, productId: string, quantity: number, variantId?: string): CartItem {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ? AND variant_id IS ?').get(cartId, productId, variantId ?? null) as CartItem | undefined;

  if (existing) {
    db.prepare('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?').run(quantity, existing.id);
    return db.prepare('SELECT * FROM cart_items WHERE id = ?').get(existing.id) as CartItem;
  }

  const id = generateId();
  db.prepare('INSERT INTO cart_items (id, cart_id, product_id, variant_id, quantity) VALUES (?, ?, ?, ?, ?)').run(id, cartId, productId, variantId ?? null, quantity);
  db.prepare('UPDATE carts SET updated_at = ? WHERE id = ?').run(new Date().toISOString(), cartId);
  return db.prepare('SELECT * FROM cart_items WHERE id = ?').get(id) as CartItem;
}

export function updateCartItem(itemId: string, quantity: number): void {
  if (quantity <= 0) {
    getDb().prepare('DELETE FROM cart_items WHERE id = ?').run(itemId);
  } else {
    getDb().prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(quantity, itemId);
  }
}

export function removeFromCart(itemId: string): void {
  getDb().prepare('DELETE FROM cart_items WHERE id = ?').run(itemId);
}

export function applyCoupon(cartId: string, couponId: string): void {
  getDb().prepare('UPDATE carts SET coupon_id = ? WHERE id = ?').run(couponId, cartId);
}

export function findCouponByCode(code: string) {
  return getDb().prepare("SELECT * FROM coupons WHERE code = ? AND is_active = 1 AND (valid_until IS NULL OR valid_until > datetime('now'))").get(code);
}

export function clearCart(cartId: string): void {
  getDb().prepare('DELETE FROM cart_items WHERE cart_id = ?').run(cartId);
  getDb().prepare('UPDATE carts SET coupon_id = NULL WHERE id = ?').run(cartId);
}
