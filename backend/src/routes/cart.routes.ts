import { Router } from 'express';
import { z } from 'zod';
import * as cartCtrl from '../controllers/cart.controller';
import { optionalAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

router.use(optionalAuth);

router.get('/', cartCtrl.getCart);
router.post('/add', validateBody(z.object({ product_id: z.string().min(1), quantity: z.number().int().min(1).default(1), variant_id: z.string().optional() })), cartCtrl.addToCart);
router.put('/update/:itemId', validateBody(z.object({ quantity: z.number().int().min(0) })), cartCtrl.updateCartItem);
router.delete('/remove/:itemId', cartCtrl.removeFromCart);
router.post('/apply-coupon', validateBody(z.object({ code: z.string().min(1) })), cartCtrl.applyCoupon);

export default router;
