import { Request, Response, NextFunction } from 'express';
import * as cartService from '../services/cart.service';
import { AuthRequest } from '../middleware/auth';
import { successResponse } from '../utils/helpers';

function getIdentifiers(req: AuthRequest) {
  const customerId = req.user?.type === 'customer' ? req.user.id : undefined;
  const sessionId = req.headers['x-session-id'] as string | undefined;
  return { customerId, sessionId };
}

export function getCart(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const { customerId, sessionId } = getIdentifiers(req);
    res.json(successResponse(cartService.getCart(customerId, sessionId)));
  } catch (err) { next(err); }
}

export function addToCart(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const { customerId, sessionId } = getIdentifiers(req);
    const { product_id, quantity, variant_id } = req.body;
    res.json(successResponse(cartService.addToCart(product_id, quantity || 1, customerId, sessionId, variant_id)));
  } catch (err) { next(err); }
}

export function updateCartItem(req: Request, res: Response, next: NextFunction): void {
  try {
    cartService.updateCartItem(req.params.itemId, req.body.quantity);
    res.json(successResponse(null, 'Cart updated'));
  } catch (err) { next(err); }
}

export function removeFromCart(req: Request, res: Response, next: NextFunction): void {
  try {
    cartService.removeFromCart(req.params.itemId);
    res.json(successResponse(null, 'Item removed'));
  } catch (err) { next(err); }
}

export function applyCoupon(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const { customerId, sessionId } = getIdentifiers(req);
    res.json(successResponse(cartService.applyCoupon(req.body.code, customerId, sessionId)));
  } catch (err) { next(err); }
}
