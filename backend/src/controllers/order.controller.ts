import { Request, Response, NextFunction } from 'express';
import * as orderService from '../services/order.service';
import * as orderRepo from '../repositories/order.repository';
import * as shiprocketService from '../services/shiprocket.service';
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

export async function getMyOrderTracking(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) { res.status(401).json({ success: false, message: 'Auth required' }); return; }
    const order = orderService.getOrderDetail(req.params.id, req.user.id);
    const track = await shiprocketService.trackOrderShipment(order.id);
    res.json(successResponse({ order_number: order.order_number, status: order.status, ...track }));
  } catch (err) { next(err); }
}

export async function trackPublicOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orderNumber = String(req.query.order_number || '').trim();
    const phone = String(req.query.phone || '').trim();
    if (!orderNumber || !phone) {
      res.status(400).json({ success: false, message: 'Order number and registered mobile are required' });
      return;
    }
    const order = orderRepo.findOrderByNumberAndPhone(orderNumber, phone);
    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found for those details' });
      return;
    }
    const liveTrack = await shiprocketService.trackOrderShipment(String(order.id));
    res.json(
      successResponse({
        order_number: order.order_number,
        status: order.status,
        payment_status: order.payment_status,
        total: order.total,
        city: order.city,
        state: order.state,
        pincode: order.pincode,
        created_at: order.created_at,
        shipment: liveTrack.shipment,
        tracking: liveTrack.tracking,
      })
    );
  } catch (err) { next(err); }
}
