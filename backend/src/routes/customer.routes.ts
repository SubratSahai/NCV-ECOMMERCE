import { Router } from 'express';
import { z } from 'zod';
import * as customerCtrl from '../controllers/customer.controller';
import { authMiddleware } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

router.use(authMiddleware);

router.get('/profile', customerCtrl.getProfile);
router.put('/profile', customerCtrl.updateProfile);
router.get('/addresses', customerCtrl.getAddresses);
router.post('/addresses', validateBody(z.object({
  label: z.string().optional(),
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  pincode: z.string().min(5),
  country: z.string().optional(),
  is_default: z.boolean().optional(),
})), customerCtrl.addAddress);
router.get('/wishlist', customerCtrl.getWishlist);
router.post('/wishlist', validateBody(z.object({ product_id: z.string().min(1) })), customerCtrl.addToWishlist);
router.delete('/wishlist/:productId', customerCtrl.removeFromWishlist);
router.get('/recently-viewed', customerCtrl.getRecentlyViewed);

export default router;
