import { Router } from 'express';
import { z } from 'zod';
import * as brandCtrl from '../controllers/brand.controller';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';
import { validateBody } from '../middleware/validate';

const router = Router();

const brandSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  logo_url: z.string().optional(),
  description: z.string().optional(),
  website: z.string().optional(),
});

router.get('/', brandCtrl.listBrands);
router.get('/:slug', brandCtrl.getBrand);
router.post('/', authMiddleware, adminMiddleware, validateBody(brandSchema), brandCtrl.createBrand);
router.put('/:id', authMiddleware, adminMiddleware, brandCtrl.updateBrand);
router.delete('/:id', authMiddleware, adminMiddleware, brandCtrl.deleteBrand);

export default router;
