import { Router } from 'express';
import { z } from 'zod';
import * as orderCtrl from '../controllers/order.controller';
import { authMiddleware } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

router.get('/track', orderCtrl.trackPublicOrder);

router.use(authMiddleware);

router.post('/checkout', validateBody(z.object({
  shipping_address_id: z.string().min(1).optional(),
  billing_address_id: z.string().optional(),
  notes: z.string().optional(),
  shipping_address: z.object({
    full_name: z.string().min(1),
    phone: z.string().min(1),
    address_line1: z.string().min(1),
    address_line2: z.string().optional(),
    city: z.string().min(1),
    state: z.string().min(1),
    pincode: z.string().min(1),
  }).optional(),
  items: z.array(z.object({
    product_id: z.string().min(1),
    variant_id: z.string().optional(),
    product_name: z.string().min(1),
    sku: z.string().optional(),
    quantity: z.number().int().positive(),
    unit_price: z.number().nullable().optional(),
  })).optional(),
})), orderCtrl.checkout);

router.get('/', orderCtrl.listOrders);
router.get('/:id', orderCtrl.getOrder);
router.get('/:id/tracking', orderCtrl.getMyOrderTracking);
router.get('/:id/invoice', orderCtrl.getInvoice);
router.post('/:id/cancel', orderCtrl.cancelOrder);
router.post('/:id/return', orderCtrl.returnOrder);

export default router;
