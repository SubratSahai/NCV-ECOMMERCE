import { Router } from 'express';
import { z } from 'zod';
import * as miscCtrl from '../controllers/misc.controller';
import { authMiddleware } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

// Blog
export const blogRouter = Router();
blogRouter.get('/', miscCtrl.listPosts);
blogRouter.get('/:slug', miscCtrl.getPost);

// Support
export const supportRouter = Router();
supportRouter.post('/', authMiddleware, validateBody(z.object({
  customer_id: z.string().min(1),
  order_id: z.string().optional(),
  subject: z.string().min(1),
  message: z.string().min(1),
})), miscCtrl.createTicket);

// Newsletter
export const newsletterRouter = Router();
newsletterRouter.post('/subscribe', validateBody(z.object({ email: z.string().email() })), miscCtrl.subscribe);
newsletterRouter.post('/unsubscribe', validateBody(z.object({ email: z.string().email() })), miscCtrl.unsubscribe);

// Search
export const searchRouter = Router();
searchRouter.get('/', miscCtrl.globalSearch);

// Delivery
export const deliveryRouter = Router();
deliveryRouter.get('/check', miscCtrl.checkPincode);
deliveryRouter.get('/serviceability', miscCtrl.checkDeliveryServiceability);

// Banners
export const bannerRouter = Router();
bannerRouter.get('/', miscCtrl.getBanners);

// Site Settings (Company, Contact, Policies, Applications)
export const settingsRouter = Router();
settingsRouter.get('/', miscCtrl.getSiteSettings);

export default router;
