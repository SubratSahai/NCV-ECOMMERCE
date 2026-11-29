import { Router } from 'express';
import { z } from 'zod';
import * as categoryCtrl from '../controllers/category.controller';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';
import { validateBody } from '../middleware/validate';

const router = Router();

const categorySchema = z.object({
  parent_id: z.string().nullable().optional(),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  image_url: z.string().optional(),
  sort_order: z.number().optional(),
});

router.get('/', categoryCtrl.listCategories);
router.get('/:slug', categoryCtrl.getCategory);
router.post('/', authMiddleware, adminMiddleware, validateBody(categorySchema), categoryCtrl.createCategory);
router.put('/:id', authMiddleware, adminMiddleware, categoryCtrl.updateCategory);
router.delete('/:id', authMiddleware, adminMiddleware, categoryCtrl.deleteCategory);

export default router;
