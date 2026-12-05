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

export default router;
