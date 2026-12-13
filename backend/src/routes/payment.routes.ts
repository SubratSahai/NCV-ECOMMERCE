import { Router } from 'express';
import { z } from 'zod';
import * as paymentCtrl from '../controllers/payment.controller';
import { authMiddleware } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

router.get('/config', paymentCtrl.getPaymentConfig);
router.post('/razorpay/webhook', paymentCtrl.razorpayWebhook);

router.post(
  '/razorpay/create-order',
  authMiddleware,
  validateBody(z.object({ order_id: z.string().min(1) })),
  paymentCtrl.createRazorpayOrder
);

router.post(
  '/razorpay/verify',
  authMiddleware,
  validateBody(
    z.object({
      order_id: z.string().min(1),
      razorpay_order_id: z.string().min(1),
      razorpay_payment_id: z.string().min(1),
      razorpay_signature: z.string().min(1),
    })
  ),
  paymentCtrl.verifyRazorpayPayment
);

export default router;
