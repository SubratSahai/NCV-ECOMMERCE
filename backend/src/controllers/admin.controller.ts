import fs from 'fs';
import path from 'path';
import { Request, Response, NextFunction } from 'express';
import { getDb } from '../config/database';
import { generateId, successResponse } from '../utils/helpers';
import { parsePagination } from '../utils/pagination';
import * as userRepo from '../repositories/user.repository';
import * as orderRepo from '../repositories/order.repository';
import * as productRepo from '../repositories/product.repository';
import * as authService from '../services/auth.service';
import * as shiprocketService from '../services/shiprocket.service';
import * as razorpayService from '../services/razorpay.service';
import { AuthRequest } from '../middleware/auth';

export function getDashboard(_req: Request, res: Response, next: NextFunction): void {
  try {
    const db = getDb();
    const totalProducts = (db.prepare('SELECT COUNT(*) as cnt FROM products WHERE is_active = 1').get() as { cnt: number }).cnt;
    const totalOrders = (db.prepare('SELECT COUNT(*) as cnt FROM orders').get() as { cnt: number }).cnt;
    const totalCustomers = (db.prepare('SELECT COUNT(*) as cnt FROM customers').get() as { cnt: number }).cnt;
    const pendingEnquiries = (db.prepare("SELECT COUNT(*) as cnt FROM enquiries WHERE status = 'new'").get() as { cnt: number }).cnt;
    const recentOrders = db.prepare("SELECT o.*, c.email FROM orders o JOIN customers c ON c.id = o.customer_id ORDER BY o.created_at DESC LIMIT 5").all();
    res.json(successResponse({ totalProducts, totalOrders, totalCustomers, pendingEnquiries, recentOrders }));
  } catch (err) { next(err); }
}

export function listUsers(req: Request, res: Response, next: NextFunction): void {
  try {
    const { page, limit } = parsePagination(req.query as Record<string, unknown>);
    res.json(successResponse(userRepo.findAllUsers(page, limit)));
  } catch (err) { next(err); }
}

export function listAllOrders(req: Request, res: Response, next: NextFunction): void {
  try {
    const { page, limit } = parsePagination(req.query as Record<string, unknown>);
    const status = req.query.status as string | undefined;
    res.json(successResponse(orderRepo.findAllOrders(page, limit, status)));
  } catch (err) { next(err); }
}

export function listAllCustomers(req: Request, res: Response, next: NextFunction): void {
  try {
    const { page, limit } = parsePagination(req.query as Record<string, unknown>);
    const offset = (page - 1) * limit;
    const db = getDb();
    const data = db.prepare('SELECT id, email, first_name, last_name, phone, customer_type, is_active, created_at FROM customers LIMIT ? OFFSET ?').all(limit, offset);
    const total = (db.prepare('SELECT COUNT(*) as cnt FROM customers').get() as { cnt: number }).cnt;
    res.json(successResponse({ data, total }));
  } catch (err) { next(err); }
}

export function updateOrderStatus(req: Request, res: Response, next: NextFunction): void {
  try {
    orderRepo.updateOrderStatus(req.params.id, req.body.status);
    res.json(successResponse(null, 'Order updated'));
  } catch (err) { next(err); }
}

export function getAuditLogs(req: Request, res: Response, next: NextFunction): void {
  try {
    const { page, limit } = parsePagination(req.query as Record<string, unknown>);
    const offset = (page - 1) * limit;
    const data = getDb().prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ? OFFSET ?').all(limit, offset);
    res.json(successResponse(data));
  } catch (err) { next(err); }
}

export function listRoles(_req: Request, res: Response, next: NextFunction): void {
  try {
    res.json(successResponse(getDb().prepare('SELECT * FROM roles').all()));
  } catch (err) { next(err); }
}

export function listBlogPosts(req: Request, res: Response, next: NextFunction): void {
  try {
    const { page, limit } = parsePagination(req.query as Record<string, unknown>);
    const offset = (page - 1) * limit;
    const data = getDb().prepare('SELECT * FROM blog_posts ORDER BY created_at DESC LIMIT ? OFFSET ?').all(limit, offset);
    const total = (getDb().prepare('SELECT COUNT(*) as cnt FROM blog_posts').get() as { cnt: number }).cnt;
    res.json(successResponse({ data, total }));
  } catch (err) { next(err); }
}

export function createBlogPost(req: Request, res: Response, next: NextFunction): void {
  try {
    const db = getDb();
    const id = generateId();
    const now = new Date().toISOString();
    const { category_id, author_id, title, slug, excerpt, content, cover_image, is_published, meta_title, meta_description } = req.body;
    db.prepare('INSERT INTO blog_posts (id, category_id, author_id, title, slug, excerpt, content, cover_image, is_published, published_at, meta_title, meta_description, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
      id, category_id ?? null, author_id, title, slug, excerpt ?? null, content, cover_image ?? null,
      is_published ? 1 : 0, is_published ? now : null, meta_title ?? null, meta_description ?? null, now, now
    );
    res.status(201).json(successResponse({ id }, 'Post created'));
  } catch (err) { next(err); }
}

export function listNewsletters(req: Request, res: Response, next: NextFunction): void {
  try {
    const { page, limit } = parsePagination(req.query as Record<string, unknown>);
    const offset = (page - 1) * limit;
    const data = getDb().prepare('SELECT * FROM newsletters WHERE is_active = 1 ORDER BY created_at DESC LIMIT ? OFFSET ?').all(limit, offset);
    res.json(successResponse(data));
  } catch (err) { next(err); }
}

export function listAllBanners(_req: Request, res: Response, next: NextFunction): void {
  try {
    const rows = getDb().prepare('SELECT * FROM banners ORDER BY sort_order ASC, created_at DESC').all();
    res.json(successResponse(rows));
  } catch (err) { next(err); }
}

export function manageBanner(req: Request, res: Response, next: NextFunction): void {
  try {
    const db = getDb();
    const id = generateId();
    const now = new Date().toISOString();
    const { title, image_url, link_url, position, sort_order, is_active, starts_at, ends_at } = req.body;
    db.prepare('INSERT INTO banners (id, title, image_url, link_url, position, sort_order, is_active, starts_at, ends_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
      id, title, image_url || '/images/products/panel-conceal-alu.jpg', link_url ?? '/search', position ?? 'home_offer', sort_order ?? 0, is_active ?? 1, starts_at ?? null, ends_at ?? null, now
    );
    res.status(201).json(successResponse({ id }, 'Banner created'));
  } catch (err) { next(err); }
}

export function updateBanner(req: Request, res: Response, next: NextFunction): void {
  try {
    const db = getDb();
    const { title, image_url, link_url, position, sort_order, is_active } = req.body;
    db.prepare(`
      UPDATE banners
      SET title = COALESCE(?, title),
          image_url = COALESCE(?, image_url),
          link_url = COALESCE(?, link_url),
          position = COALESCE(?, position),
          sort_order = COALESCE(?, sort_order),
          is_active = COALESCE(?, is_active)
      WHERE id = ?
    `).run(title ?? null, image_url ?? null, link_url ?? null, position ?? null, sort_order ?? null, is_active ?? null, req.params.id);
    res.json(successResponse(null, 'Banner updated'));
  } catch (err) { next(err); }
}

export function deleteBanner(req: Request, res: Response, next: NextFunction): void {
  try {
    getDb().prepare('DELETE FROM banners WHERE id = ?').run(req.params.id);
    res.json(successResponse(null, 'Banner deleted'));
  } catch (err) { next(err); }
}

export function listAllProducts(req: Request, res: Response, next: NextFunction): void {
  try {
    const { page, limit } = parsePagination(req.query as Record<string, unknown>);
    res.json(successResponse(productRepo.findProducts({ page, limit })));
  } catch (err) { next(err); }
}

export function updateSiteSettings(req: Request, res: Response, next: NextFunction): void {
  try {
    const db = getDb();
    const now = new Date().toISOString();
    const body = req.body as Record<string, unknown>;
    const allowedKeys = ['company_info', 'policies', 'applications', 'certificates'];
    const upsert = db.prepare(`
      INSERT INTO site_settings (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `);
    const tx = db.transaction(() => {
      for (const key of allowedKeys) {
        if (body[key] !== undefined) {
          upsert.run(key, JSON.stringify(body[key]), now);
        }
      }
    });
    tx();
    res.json(successResponse(null, 'Site settings updated'));
  } catch (err) { next(err); }
}

export function listPincodes(_req: Request, res: Response, next: NextFunction): void {
  try {
    const rows = getDb().prepare('SELECT * FROM delivery_pincodes ORDER BY pincode ASC').all();
    res.json(successResponse(rows));
  } catch (err) { next(err); }
}

export function createPincode(req: Request, res: Response, next: NextFunction): void {
  try {
    const db = getDb();
    const id = generateId();
    const { pincode, city, state, estimated_days, is_serviceable } = req.body;
    db.prepare(`
      INSERT INTO delivery_pincodes (id, pincode, city, state, estimated_days, is_serviceable)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(pincode) DO UPDATE SET
        city = excluded.city,
        state = excluded.state,
        estimated_days = excluded.estimated_days,
        is_serviceable = excluded.is_serviceable
    `).run(id, String(pincode).trim(), city, state, Number(estimated_days ?? 3), is_serviceable ?? 1);
    res.status(201).json(successResponse({ id }, 'Delivery PIN saved'));
  } catch (err) { next(err); }
}

export function updatePincode(req: Request, res: Response, next: NextFunction): void {
  try {
    const db = getDb();
    const { pincode, city, state, estimated_days, is_serviceable } = req.body;
    db.prepare(`
      UPDATE delivery_pincodes
      SET pincode = COALESCE(?, pincode),
          city = COALESCE(?, city),
          state = COALESCE(?, state),
          estimated_days = COALESCE(?, estimated_days),
          is_serviceable = COALESCE(?, is_serviceable)
      WHERE id = ?
    `).run(
      pincode !== undefined ? String(pincode).trim() : null,
      city ?? null,
      state ?? null,
      estimated_days !== undefined ? Number(estimated_days) : null,
      is_serviceable !== undefined ? Number(is_serviceable) : null,
      req.params.id
    );
    res.json(successResponse(null, 'Delivery PIN updated'));
  } catch (err) { next(err); }
}

export function deletePincode(req: Request, res: Response, next: NextFunction): void {
  try {
    getDb().prepare('DELETE FROM delivery_pincodes WHERE id = ?').run(req.params.id);
    res.json(successResponse(null, 'Delivery PIN deleted'));
  } catch (err) { next(err); }
}

export function getMyAdminAccount(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }
    const user = userRepo.findUserById(req.user.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'Admin user not found' });
      return;
    }
    const { password_hash: _, ...safeUser } = user as unknown as Record<string, unknown>;
    res.json(successResponse(safeUser));
  } catch (err) { next(err); }
}

export function uploadAdminImage(req: Request, res: Response, next: NextFunction): void {
  try {
    const { filename, data_url } = req.body as { filename?: string; data_url?: string };
    if (!data_url || typeof data_url !== 'string') {
      res.status(400).json({ success: false, message: 'Image data_url is required' });
      return;
    }

    const cleaned = data_url.trim().replace(/\s+/g, '');
    const match = /^data:(?:image\/(png|jpeg|jpg|webp|gif)|application\/(pdf));base64,([A-Za-z0-9+/=]+)$/i.exec(cleaned);
    if (!match) {
      res.status(400).json({ success: false, message: 'Only PNG, JPG, WEBP, GIF, or PDF files are supported' });
      return;
    }

    const rawType = (match[1] || match[2]).toLowerCase();
    const ext = rawType === 'jpeg' ? 'jpg' : rawType;
    const isPdf = ext === 'pdf';
    const baseName = String(filename || (isPdf ? 'certificate' : 'image'))
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || 'upload';

    const subDir = isPdf ? 'certificates/uploads' : 'images/uploads';
    const uploadsDir = path.resolve(__dirname, '../../../frontend/public', subDir);
    fs.mkdirSync(uploadsDir, { recursive: true });

    const finalName = `${baseName}-${Date.now()}.${ext}`;
    const destPath = path.join(uploadsDir, finalName);
    const buffer = Buffer.from(match[3], 'base64');
    fs.writeFileSync(destPath, buffer);

    res.status(201).json(
      successResponse(
        { url: `/${subDir}/${finalName}`, file_type: isPdf ? 'pdf' : 'image' },
        isPdf ? 'PDF uploaded' : 'Image uploaded'
      )
    );
  } catch (err) { next(err); }
}

export async function updateMyAdminCredentials(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }
    const result = await authService.updateAdminCredentials(req.user.id, req.body);
    res.json(successResponse(result, 'Admin ID & password updated'));
  } catch (err) { next(err); }
}

export async function getIntegrationsStatus(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rzp = razorpayService.getRazorpayPublicConfig();
    let shiprocketConnected = false;
    let pickupLocations: shiprocketService.ShiprocketPickupAddress[] = [];
    let shiprocketError: string | null = null;

    if (shiprocketService.isShiprocketConfigured()) {
      try {
        pickupLocations = await shiprocketService.getPickupLocations();
        shiprocketConnected = true;
      } catch (e) {
        shiprocketError = (e as Error).message;
      }
    }

    res.json(
      successResponse({
        razorpay: rzp,
        shiprocket: {
          configured: shiprocketService.isShiprocketConfigured(),
          connected: shiprocketConnected,
          pickup_locations: pickupLocations,
          error: shiprocketError,
        },
      })
    );
  } catch (err) { next(err); }
}

export async function createShiprocketShipment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const shipment = await shiprocketService.createShiprocketOrder(req.params.id);
    res.status(201).json(successResponse(shipment, 'Order pushed to Shiprocket'));
  } catch (err) { next(err); }
}

export async function assignShiprocketAwb(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const courierId = req.body?.courier_id ? Number(req.body.courier_id) : undefined;
    const shipment = await shiprocketService.assignAwbForOrder(req.params.id, courierId);
    res.json(successResponse(shipment, 'AWB assigned and order marked shipped'));
  } catch (err) { next(err); }
}

export async function trackAdminOrderShipment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await shiprocketService.trackOrderShipment(req.params.id);
    res.json(successResponse(data));
  } catch (err) { next(err); }
}
