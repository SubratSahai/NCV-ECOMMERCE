import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as customerRepo from '../repositories/customer.repository';
import { successResponse } from '../utils/helpers';
import { createError } from '../middleware/errorHandler';

export function getProfile(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) { res.status(401).json({ success: false }); return; }
    const customer = customerRepo.findCustomerById(req.user.id);
    if (!customer) throw createError('Customer not found', 404);
    const { password_hash: _, ...safe } = customer;
    res.json(successResponse(safe));
  } catch (err) { next(err); }
}

export function updateProfile(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) { res.status(401).json({ success: false }); return; }
    const { first_name, last_name, phone, company_name } = req.body;
    const updated = customerRepo.updateCustomer(req.user.id, { first_name, last_name, phone, company_name });
    if (!updated) throw createError('Update failed', 500);
    const { password_hash: _, ...safe } = updated;
    res.json(successResponse(safe));
  } catch (err) { next(err); }
}

export function getAddresses(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) { res.status(401).json({ success: false }); return; }
    res.json(successResponse(customerRepo.findCustomerAddresses(req.user.id)));
  } catch (err) { next(err); }
}

export function addAddress(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) { res.status(401).json({ success: false }); return; }
    res.status(201).json(successResponse(customerRepo.createAddress(req.user.id, req.body)));
  } catch (err) { next(err); }
}

export function getWishlist(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) { res.status(401).json({ success: false }); return; }
    res.json(successResponse(customerRepo.findWishlist(req.user.id)));
  } catch (err) { next(err); }
}

export function addToWishlist(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) { res.status(401).json({ success: false }); return; }
    customerRepo.addToWishlist(req.user.id, req.body.product_id);
    res.json(successResponse(null, 'Added to wishlist'));
  } catch (err) { next(err); }
}

export function removeFromWishlist(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) { res.status(401).json({ success: false }); return; }
    customerRepo.removeFromWishlist(req.user.id, req.params.productId);
    res.json(successResponse(null, 'Removed from wishlist'));
  } catch (err) { next(err); }
}

export function getRecentlyViewed(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) { res.status(401).json({ success: false }); return; }
    res.json(successResponse(customerRepo.findRecentlyViewed(req.user.id)));
  } catch (err) { next(err); }
}
