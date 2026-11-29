import * as orderRepo from '../repositories/order.repository';
import * as cartRepo from '../repositories/cart.repository';
import { buildPaginatedResponse } from '../utils/pagination';
import { createError } from '../middleware/errorHandler';

import { getDb } from '../config/database';
import { generateId } from '../utils/helpers';

export interface InlineAddressInput {
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface InlineOrderItemInput {
  product_id: string;
  variant_id?: string;
  product_name: string;
  sku?: string;
  quantity: number;
  unit_price?: number | null;
}

export function checkout(
  customerId: string,
  shippingAddressId?: string,
  billingAddressId?: string,
  notes?: string,
  inlineAddress?: InlineAddressInput,
  inlineItems?: InlineOrderItemInput[]
) {
  const db = getDb();
  let resolvedAddressId = shippingAddressId;

  if (!resolvedAddressId && inlineAddress) {
    resolvedAddressId = generateId();
    db.prepare(`
      INSERT INTO addresses (id, customer_id, label, line1, line2, city, state, pincode, is_default)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)
    `).run(
      resolvedAddressId,
      customerId,
      `${inlineAddress.full_name} (${inlineAddress.phone})`,
      inlineAddress.address_line1,
      inlineAddress.address_line2 ?? null,
      inlineAddress.city,
      inlineAddress.state,
      inlineAddress.pincode
    );
  }

  if (!resolvedAddressId) {
    throw createError('Shipping address is required', 400);
  }

  const cart = cartRepo.findOrCreateCart(customerId);
  const cartWithItems = cartRepo.getCartWithItems(cart.id) as {
    id: string;
    items: Array<{ product_id: string; variant_id?: string; name: string; sku?: string; quantity: number; price: number | null }>;
    coupon_id?: string;
  } | null;

  const itemsToOrder =
    cartWithItems && cartWithItems.items.length > 0
      ? cartWithItems.items
      : (inlineItems ?? []).map((item) => ({
          product_id: item.product_id,
          variant_id: item.variant_id,
          name: item.product_name,
          sku: item.sku,
          quantity: item.quantity,
          price: item.unit_price ?? null,
        }));

  if (!itemsToOrder.length) {
    throw createError('Cart is empty', 400);
  }

  // Calculate totals (prices may be null for B2B enquiry flow)
  const subtotal = itemsToOrder.reduce((sum, item) => sum + (item.price ?? 0) * item.quantity, 0);
  const discount = 0; // coupon discount calculation can be added
  const tax = +(subtotal * 0.18).toFixed(2); // 18% GST
  const shipping = subtotal > 1000 ? 0 : 100;
  const total = +(subtotal - discount + tax + shipping).toFixed(2);

  const order = orderRepo.createOrder({
    customerId,
    shippingAddressId: resolvedAddressId,
    billingAddressId,
    couponId: cartWithItems?.coupon_id,
    subtotal,
    discount,
    tax,
    shipping,
    total,
    notes,
    items: itemsToOrder.map((item) => ({
      productId: item.product_id,
      variantId: item.variant_id,
      productName: item.name,
      sku: item.sku,
      quantity: item.quantity,
      unitPrice: item.price ?? 0,
      totalPrice: (item.price ?? 0) * item.quantity,
    })),
  });

  if (cartWithItems?.id) {
    cartRepo.clearCart(cartWithItems.id);
  }
  return order;
}

export function getMyOrders(customerId: string, page: number, limit: number) {
  const { data, total } = orderRepo.findOrdersByCustomer(customerId, page, limit);
  return buildPaginatedResponse(data, total, page, limit);
}

export function getOrderDetail(orderId: string, customerId: string) {
  const order = orderRepo.findOrderWithLines(orderId);
  if (!order) throw createError('Order not found', 404);
  if (order.customer_id !== customerId) throw createError('Access denied', 403);
  return order;
}

export function cancelOrder(orderId: string, customerId: string) {
  const order = orderRepo.findOrderById(orderId);
  if (!order) throw createError('Order not found', 404);
  if (order.customer_id !== customerId) throw createError('Access denied', 403);
  if (!['pending', 'confirmed'].includes(order.status)) throw createError('Order cannot be cancelled at this stage', 400);
  orderRepo.updateOrderStatus(orderId, 'cancelled');
  return { message: 'Order cancelled' };
}

export function requestReturn(orderId: string, customerId: string) {
  const order = orderRepo.findOrderById(orderId);
  if (!order) throw createError('Order not found', 404);
  if (order.customer_id !== customerId) throw createError('Access denied', 403);
  if (order.status !== 'delivered') throw createError('Only delivered orders can be returned', 400);
  orderRepo.updateOrderStatus(orderId, 'returned');
  return { message: 'Return request submitted' };
}
