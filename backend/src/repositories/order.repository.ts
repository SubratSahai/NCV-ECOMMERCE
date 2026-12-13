import { getDb } from '../config/database';
import { Order } from '../models';
import { generateId, generateOrderNumber } from '../utils/helpers';
import { parsePagination } from '../utils/pagination';

export interface CreateOrderData {
  customerId: string;
  shippingAddressId: string;
  billingAddressId?: string;
  couponId?: string;
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  notes?: string;
  items: Array<{
    productId: string;
    variantId?: string;
    productName: string;
    sku?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
}

export function createOrder(data: CreateOrderData): Order {
  const db = getDb();
  const id = generateId();
  const orderNumber = generateOrderNumber();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO orders (id, order_number, customer_id, status, payment_status, subtotal, discount, tax, shipping, total, coupon_id, shipping_address_id, billing_address_id, notes, created_at, updated_at)
    VALUES (?, ?, ?, 'pending', 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, orderNumber, data.customerId, data.subtotal, data.discount, data.tax, data.shipping, data.total, data.couponId ?? null, data.shippingAddressId, data.billingAddressId ?? null, data.notes ?? null, now, now);

  for (const item of data.items) {
    db.prepare(`
      INSERT INTO order_lines (id, order_id, product_id, variant_id, product_name, sku, quantity, unit_price, total_price)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(generateId(), id, item.productId, item.variantId ?? null, item.productName, item.sku ?? null, item.quantity, item.unitPrice, item.totalPrice);
  }

  // Create payment record
  db.prepare('INSERT INTO payments (id, order_id, method, status, amount) VALUES (?, ?, ?, ?, ?)').run(generateId(), id, 'cod', 'pending', data.total);

  return db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Order;
}

export function findOrdersByCustomer(customerId: string, page: number, limit: number) {
  const { offset } = parsePagination({ page, limit });
  const db = getDb();
  const orders = db
    .prepare(
      `SELECT o.*,
              s.awb_code, s.courier_name, s.tracking_number, s.tracking_url, s.status as shipment_status,
              p.method as payment_method, p.transaction_id as payment_transaction_id
       FROM orders o
       LEFT JOIN shipments s ON s.order_id = o.id
       LEFT JOIN payments p ON p.order_id = o.id
       WHERE o.customer_id = ?
       ORDER BY o.created_at DESC
       LIMIT ? OFFSET ?`
    )
    .all(customerId, limit, offset) as Array<Record<string, unknown>>;
  const data = orders.map((order) => ({
    ...order,
    items: db.prepare('SELECT * FROM order_lines WHERE order_id = ?').all(order.id as string),
  }));
  const total = (db.prepare('SELECT COUNT(*) as cnt FROM orders WHERE customer_id = ?').get(customerId) as { cnt: number }).cnt;
  return { data, total };
}

export function findOrderById(id: string): Order | undefined {
  return getDb().prepare('SELECT * FROM orders WHERE id = ?').get(id) as Order | undefined;
}

export function findOrderWithLines(id: string) {
  const db = getDb();
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Order | undefined;
  if (!order) return null;
  const lines = db.prepare('SELECT * FROM order_lines WHERE order_id = ?').all(id);
  const payment = db.prepare('SELECT * FROM payments WHERE order_id = ?').get(id);
  const shipment = db.prepare('SELECT * FROM shipments WHERE order_id = ?').get(id);
  return { ...order, lines, payment, shipment };
}

export function updateOrderStatus(id: string, status: string): void {
  getDb().prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, id);
}

export function findAllOrders(page: number, limit: number, status?: string) {
  const { offset } = parsePagination({ page, limit });
  const db = getDb();
  let query = `
    SELECT o.*,
           c.email as customer_email, c.first_name, c.last_name, c.phone as customer_phone,
           (SELECT COUNT(*) FROM order_lines ol WHERE ol.order_id = o.id) as item_count,
           p.method as payment_method, p.transaction_id as payment_transaction_id,
           s.shiprocket_order_id, s.shiprocket_shipment_id, s.awb_code, s.courier_name,
           s.tracking_number, s.tracking_url, s.status as shipment_status
    FROM orders o
    JOIN customers c ON c.id = o.customer_id
    LEFT JOIN payments p ON p.order_id = o.id
    LEFT JOIN shipments s ON s.order_id = o.id
  `;
  const params: unknown[] = [];
  if (status) {
    query += ' WHERE o.status = ?';
    params.push(status);
  }
  query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);
  const data = db.prepare(query).all(...params);
  const total = (db.prepare(`SELECT COUNT(*) as cnt FROM orders${status ? ' WHERE status = ?' : ''}`).get(...(status ? [status] : [])) as { cnt: number }).cnt;
  return { data, total };
}

export function findOrderByNumberAndPhone(orderNumber: string, phone?: string) {
  const db = getDb();
  const order = db
    .prepare(
      `SELECT o.*, c.phone as customer_phone, a.label as address_label, a.city, a.state, a.pincode
       FROM orders o
       JOIN customers c ON c.id = o.customer_id
       LEFT JOIN addresses a ON a.id = o.shipping_address_id
       WHERE UPPER(o.order_number) = UPPER(?)`
    )
    .get(orderNumber.trim()) as
    | {
        id: string;
        order_number: string;
        status: string;
        payment_status: string;
        total: number;
        created_at: string;
        customer_phone?: string;
        address_label?: string;
        city?: string;
        state?: string;
        pincode?: string;
      }
    | undefined;

  if (!order) return null;

  if (phone) {
    const cleanInput = phone.replace(/\D/g, '').slice(-10);
    const labelPhone = String(order.address_label || '').replace(/\D/g, '').slice(-10);
    const custPhone = String(order.customer_phone || '').replace(/\D/g, '').slice(-10);
    if (cleanInput && cleanInput !== labelPhone && cleanInput !== custPhone) {
      return null;
    }
  }

  const shipment = db.prepare('SELECT * FROM shipments WHERE order_id = ?').get(order.id as string);
  const items = db.prepare('SELECT * FROM order_lines WHERE order_id = ?').all(order.id as string);
  return { ...order, shipment, items };
}
