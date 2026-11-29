import * as cartRepo from '../repositories/cart.repository';
import * as productRepo from '../repositories/product.repository';
import { createError } from '../middleware/errorHandler';

function calculateCartTotals(cart: ReturnType<typeof cartRepo.getCartWithItems>) {
  if (!cart) return null;
  const items = (cart as { items: Array<{ quantity: number; price: number | null; placeholder_price: number }> }).items;
  const subtotal = items.reduce((sum: number, item) => {
    return sum + (item.price ?? 0) * item.quantity;
  }, 0);
  return { ...cart, subtotal };
}

export function getCart(customerId?: string, sessionId?: string) {
  const cart = cartRepo.findOrCreateCart(customerId, sessionId);
  return calculateCartTotals(cartRepo.getCartWithItems(cart.id));
}

export function addToCart(productId: string, quantity: number, customerId?: string, sessionId?: string, variantId?: string) {
  const product = productRepo.findProductById(productId);
  if (!product || !product.is_active) throw createError('Product not available', 404);
  if (quantity < 1) throw createError('Quantity must be at least 1', 400);

  const cart = cartRepo.findOrCreateCart(customerId, sessionId);
  cartRepo.addToCart(cart.id, productId, quantity, variantId);
  return calculateCartTotals(cartRepo.getCartWithItems(cart.id));
}

export function updateCartItem(itemId: string, quantity: number) {
  cartRepo.updateCartItem(itemId, quantity);
}

export function removeFromCart(itemId: string) {
  cartRepo.removeFromCart(itemId);
}

export function applyCoupon(code: string, customerId?: string, sessionId?: string) {
  const coupon = cartRepo.findCouponByCode(code) as { id: string; code: string; discount_type: string; discount_value: number } | undefined;
  if (!coupon) throw createError('Invalid or expired coupon', 400);

  const cart = cartRepo.findOrCreateCart(customerId, sessionId);
  cartRepo.applyCoupon(cart.id, coupon.id);
  return { message: 'Coupon applied', coupon };
}
