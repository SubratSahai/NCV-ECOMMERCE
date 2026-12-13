import { Request, Response, NextFunction } from 'express';
import { getDb } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';
import { successResponse, generateId } from '../utils/helpers';
import * as razorpayService from '../services/razorpay.service';

export function getPaymentConfig(_req: Request, res: Response, next: NextFunction): void {
  try {
    res.json(successResponse(razorpayService.getRazorpayPublicConfig()));
  } catch (err) {
    next(err);
  }
}

export async function createRazorpayOrder(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { order_id } = req.body as { order_id: string };
    const db = getDb();
    const order = db
      .prepare('SELECT * FROM orders WHERE id = ? AND customer_id = ?')
      .get(order_id, req.user.id) as
      | { id: string; order_number: string; total: number; payment_status: string }
      | undefined;

    if (!order) {
      throw createError('Order not found', 404);
    }
    if (order.payment_status === 'paid') {
      throw createError('This order has already been paid', 400);
    }
    if (!order.total || order.total <= 0) {
      throw createError(
        'Selected items require a custom quote (Price on Request). Use Proforma Quote Request instead.',
        400
      );
    }

    const rzpOrder = await razorpayService.createRazorpayOrder({
      amountInRupees: order.total,
      receipt: order.order_number,
      notes: {
        order_id: order.id,
        order_number: order.order_number,
        customer_id: req.user.id,
      },
    });

    // Save/update payment row with razorpay_order_id
    const existingPayment = db
      .prepare('SELECT id FROM payments WHERE order_id = ?')
      .get(order.id) as { id: string } | undefined;

    if (existingPayment) {
      db.prepare(
        `UPDATE payments SET method = 'razorpay', razorpay_order_id = ?, amount = ?, status = 'pending', gateway_response = ? WHERE id = ?`
      ).run(rzpOrder.id, order.total, JSON.stringify(rzpOrder), existingPayment.id);
    } else {
      db.prepare(
        `INSERT INTO payments (id, order_id, method, status, amount, razorpay_order_id, gateway_response)
         VALUES (?, ?, 'razorpay', 'pending', ?, ?, ?)`
      ).run(generateId(), order.id, order.total, rzpOrder.id, JSON.stringify(rzpOrder));
    }

    const { key_id, mode } = razorpayService.getRazorpayPublicConfig();
    res.status(201).json(
      successResponse(
        {
          razorpay_order_id: rzpOrder.id,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
          key_id,
          mode,
          order_id: order.id,
          order_number: order.order_number,
        },
        'Razorpay order created'
      )
    );
  } catch (err) {
    next(err);
  }
}

export function verifyRazorpayPayment(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { order_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body as {
      order_id: string;
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    };

    const isValid = razorpayService.verifyRazorpayPaymentSignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    if (!isValid) {
      throw createError('Invalid Razorpay payment signature verification', 400);
    }

    const db = getDb();
    const order = db
      .prepare('SELECT * FROM orders WHERE id = ? AND customer_id = ?')
      .get(order_id, req.user.id) as { id: string; order_number: string; total: number } | undefined;

    if (!order) {
      throw createError('Order not found', 404);
    }

    db.transaction(() => {
      db.prepare(
        `UPDATE orders SET payment_status = 'paid', status = 'confirmed', updated_at = datetime('now') WHERE id = ?`
      ).run(order.id);

      db.prepare(
        `UPDATE payments
         SET method = 'razorpay',
             status = 'success',
             transaction_id = ?,
             razorpay_order_id = ?,
             gateway_response = ?
         WHERE order_id = ?`
      ).run(
        razorpay_payment_id,
        razorpay_order_id,
        JSON.stringify({ razorpay_order_id, razorpay_payment_id, verified: true }),
        order.id
      );
    })();

    const updatedOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id);
    res.json(
      successResponse(
        {
          verified: true,
          payment_id: razorpay_payment_id,
          order: updatedOrder,
        },
        'Payment verified and order confirmed'
      )
    );
  } catch (err) {
    next(err);
  }
}

export function razorpayWebhook(req: Request, res: Response, next: NextFunction): void {
  try {
    const signature = req.headers['x-razorpay-signature'] as string | undefined;
    if (signature) {
      const rawBody = JSON.stringify(req.body);
      const ok = razorpayService.verifyRazorpayWebhookSignature(rawBody, signature);
      if (!ok) {
        res.status(400).json({ success: false, message: 'Invalid webhook signature' });
        return;
      }
    }

    const event = req.body?.event as string | undefined;
    const paymentEntity = req.body?.payload?.payment?.entity;
    if (event === 'payment.captured' && paymentEntity?.order_id) {
      const db = getDb();
      const payment = db
        .prepare('SELECT order_id FROM payments WHERE razorpay_order_id = ?')
        .get(paymentEntity.order_id) as { order_id: string } | undefined;
      if (payment) {
        db.prepare(
          `UPDATE orders SET payment_status = 'paid', status = CASE WHEN status = 'pending' THEN 'confirmed' ELSE status END, updated_at = datetime('now') WHERE id = ?`
        ).run(payment.order_id);
        db.prepare(
          `UPDATE payments SET status = 'success', transaction_id = COALESCE(transaction_id, ?) WHERE order_id = ?`
        ).run(paymentEntity.id, payment.order_id);
      }
    }

    res.json(successResponse({ received: true }));
  } catch (err) {
    next(err);
  }
}
