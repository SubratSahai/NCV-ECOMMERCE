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
router.get('/credentials', adminCtrl.getMyAdminAccount);
router.post('/upload-image', validateBody(z.object({
  filename: z.string().optional(),
  data_url: z.string().min(20),
})), adminCtrl.uploadAdminImage);
router.post('/upload-file', validateBody(z.object({
  filename: z.string().optional(),
  data_url: z.string().min(20),
})), adminCtrl.uploadAdminImage);
router.put(
  '/credentials',
  validateBody(
    z
      .object({
        current_password: z.string().min(1, 'Current password is required'),
        new_email: z.string().email('Enter a valid email ID').optional(),
        new_password: z
          .string()
          .min(8, 'New password must be at least 8 characters')
          .optional()
          .or(z.literal('')),
        name: z.string().min(1).optional(),
      })
      .refine(
        (d) => Boolean(d.new_email || (d.new_password && d.new_password.length >= 8) || d.name),
        { message: 'Provide a new email, new password (min 8 chars), or display name' }
      )
  ),
  adminCtrl.updateMyAdminCredentials
);
router.get('/integrations/status', adminCtrl.getIntegrationsStatus);
router.post('/orders/:id/shiprocket', adminCtrl.createShiprocketShipment);
router.post('/orders/:id/shiprocket/awb', adminCtrl.assignShiprocketAwb);
router.get('/orders/:id/shiprocket/track', adminCtrl.trackAdminOrderShipment);

export default router;
