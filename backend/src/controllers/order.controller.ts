import { Response, NextFunction } from 'express';
import * as orderService from '../services/order.service';
import * as orderRepo from '../repositories/order.repository';
import { AuthRequest } from '../middleware/auth';
import { successResponse } from '../utils/helpers';
import { parsePagination } from '../utils/pagination';

export function checkout(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) { res.status(401).json({ success: false, message: 'Auth required' }); return; }
    const { shipping_address_id, billing_address_id, notes, shipping_address, items } = req.body;
    const order = orderService.checkout(req.user.id, shipping_address_id, billing_address_id, notes, shipping_address, items);
    res.status(201).json(successResponse(order, 'Order placed'));
  } catch (err) { next(err); }
}

export function listOrders(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) { res.status(401).json({ success: false, message: 'Auth required' }); return; }
    const { page, limit } = parsePagination(req.query as Record<string, unknown>);
    res.json(successResponse(orderService.getMyOrders(req.user.id, page, limit)));
  } catch (err) { next(err); }
}

export function getOrder(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) { res.status(401).json({ success: false, message: 'Auth required' }); return; }
    res.json(successResponse(orderService.getOrderDetail(req.params.id, req.user.id)));
  } catch (err) { next(err); }
}

export function getInvoice(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) { res.status(401).json({ success: false, message: 'Auth required' }); return; }
    const order = orderService.getOrderDetail(req.params.id, req.user.id);
    // Return invoice data (PDF generation out of scope)
    res.json(successResponse({ invoice: { order_id: order.id, order_number: order.order_number } }, 'Invoice data'));
  } catch (err) { next(err); }
}

export function cancelOrder(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) { res.status(401).json({ success: false, message: 'Auth required' }); return; }
    res.json(successResponse(orderService.cancelOrder(req.params.id, req.user.id)));
  } catch (err) { next(err); }
}

export function returnOrder(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) { res.status(401).json({ success: false, message: 'Auth required' }); return; }
    res.json(successResponse(orderService.requestReturn(req.params.id, req.user.id)));
  } catch (err) { next(err); }
}

export function adminListOrders(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const { page, limit } = parsePagination(req.query as Record<string, unknown>);
    const status = req.query.status as string | undefined;
    res.json(successResponse(orderRepo.findAllOrders(page, limit, status)));
  } catch (err) { next(err); }
}
