import { Router } from 'express';
import { z } from 'zod';
import * as productCtrl from '../controllers/product.controller';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';
import { validateBody } from '../middleware/validate';

const router = Router();

const productSchema = z.object({
  brand_id: z.string().min(1),
  category_id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  sku: z.string().optional(),
  description: z.string().optional(),
  short_description: z.string().optional(),
  price: z.number().nullable().optional(),
  mrp: z.number().nullable().optional(),
  placeholder_price: z.number().optional(),
  wattage: z.number().optional(),
  voltage: z.string().optional(),
  ip_rating: z.string().optional(),
  colour_temp: z.string().optional(),
  lumens: z.number().optional(),
  beam_angle: z.number().optional(),
  application: z.string().optional(),
  material: z.string().optional(),
  certifications: z.string().optional(),
  warranty_months: z.number().optional(),
  is_active: z.number().optional(),
  is_featured: z.number().optional(),
  is_best_seller: z.number().optional(),
  is_new: z.number().optional(),
  is_trending: z.number().optional(),
  image_url: z.string().optional(),
});

router.get('/', productCtrl.listProducts);
router.get('/search', productCtrl.searchProducts);
router.get('/:id/related', productCtrl.getRelated);
router.get('/:id/frequently-bought-together', productCtrl.getFrequentlyBoughtTogether);
router.get('/:slug', productCtrl.getProduct);

router.post('/', authMiddleware, adminMiddleware, validateBody(productSchema), productCtrl.createProduct);
router.post('/bulk-import', authMiddleware, adminMiddleware, validateBody(z.object({ products: z.array(productSchema) })), productCtrl.bulkImport);
router.put('/:id', authMiddleware, adminMiddleware, productCtrl.updateProduct);
router.delete('/:id', authMiddleware, adminMiddleware, productCtrl.deleteProduct);

export default router;
