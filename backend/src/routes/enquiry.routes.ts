import { Router } from 'express';
import { z } from 'zod';
import * as enquiryCtrl from '../controllers/enquiry.controller';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';
import { validateBody } from '../middleware/validate';

const router = Router();

const enquirySchema = z.object({
  type: z
    .enum(['bulk_order', 'rfq', 'project', 'dealer', 'dealer_application', 'oem', 'sample', 'general'])
    .optional()
    .transform((v) => (v === 'dealer_application' ? 'dealer' : v)),
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  company: z.string().optional(),
  product_id: z.string().optional(),
  message: z.string().min(1),
});

const dealerSchema = z.object({
  business_name: z.string().min(1),
  contact_name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(6),
  address: z.string().min(1),
  gst_number: z.string().optional(),
  annual_turnover: z.string().optional(),
  existing_brands: z.string().optional(),
});

router.post('/', validateBody(enquirySchema), enquiryCtrl.createEnquiry);
router.post('/dealer-application', validateBody(dealerSchema), enquiryCtrl.createDealerApplication);

router.get('/', authMiddleware, adminMiddleware, enquiryCtrl.listEnquiries);
router.patch('/:id/status', authMiddleware, adminMiddleware, validateBody(z.object({ status: z.enum(['new', 'in_progress', 'quoted', 'negotiation', 'won', 'closed']) })), enquiryCtrl.updateEnquiryStatus);

export default router;
