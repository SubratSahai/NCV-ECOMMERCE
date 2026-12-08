import { Router } from 'express';
import { z } from 'zod';
import * as adminCtrl from '../controllers/admin.controller';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';
import { validateBody } from '../middleware/validate';

const router = Router();

router.use(authMiddleware, adminMiddleware);

router.get('/dashboard', adminCtrl.getDashboard);
router.get('/users', adminCtrl.listUsers);
router.get('/roles', adminCtrl.listRoles);
router.get('/orders', adminCtrl.listAllOrders);
router.patch('/orders/:id/status', validateBody(z.object({ status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned']) })), adminCtrl.updateOrderStatus);
router.get('/customers', adminCtrl.listAllCustomers);
router.get('/products', adminCtrl.listAllProducts);
router.get('/audit-logs', adminCtrl.getAuditLogs);
router.get('/blog', adminCtrl.listBlogPosts);
router.post('/blog', adminCtrl.createBlogPost);
router.get('/newsletters', adminCtrl.listNewsletters);
router.get('/banners', adminCtrl.listAllBanners);
router.post('/banners', adminCtrl.manageBanner);
router.put('/banners/:id', adminCtrl.updateBanner);
router.delete('/banners/:id', adminCtrl.deleteBanner);
router.put('/settings', adminCtrl.updateSiteSettings);
router.get('/pincodes', adminCtrl.listPincodes);
router.post('/pincodes', validateBody(z.object({
  pincode: z.string().regex(/^\d{6}$/, 'PIN must be 6 digits'),
  city: z.string().min(1),
  state: z.string().min(1),
  estimated_days: z.coerce.number().int().min(1).max(30).optional(),
  is_serviceable: z.coerce.number().int().min(0).max(1).optional(),
})), adminCtrl.createPincode);
router.put('/pincodes/:id', adminCtrl.updatePincode);
router.delete('/pincodes/:id', adminCtrl.deletePincode);

export default router;
