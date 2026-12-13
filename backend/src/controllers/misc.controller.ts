import { Request, Response, NextFunction } from 'express';
import { getDb } from '../config/database';
import { successResponse, generateId } from '../utils/helpers';
import { parsePagination } from '../utils/pagination';
import { DEFAULT_SITE_SETTINGS } from '../config/defaultSettings';
import * as shiprocketService from '../services/shiprocket.service';

// Blog
export function listPosts(req: Request, res: Response, next: NextFunction): void {
  try {
    const { page, limit } = parsePagination(req.query as Record<string, unknown>);
    const offset = (page - 1) * limit;
    const db = getDb();
    const data = db.prepare("SELECT bp.*, u.name as author_name, bc.name as category_name FROM blog_posts bp LEFT JOIN users u ON u.id = bp.author_id LEFT JOIN blog_categories bc ON bc.id = bp.category_id WHERE bp.is_published = 1 ORDER BY bp.published_at DESC LIMIT ? OFFSET ?").all(limit, offset);
    const total = (db.prepare("SELECT COUNT(*) as cnt FROM blog_posts WHERE is_published = 1").get() as { cnt: number }).cnt;
    res.json(successResponse({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }));
  } catch (err) { next(err); }
}

export function getPost(req: Request, res: Response, next: NextFunction): void {
  try {
    const post = getDb().prepare("SELECT bp.*, u.name as author_name FROM blog_posts bp LEFT JOIN users u ON u.id = bp.author_id WHERE bp.slug = ? AND bp.is_published = 1").get(req.params.slug);
    if (!post) { res.status(404).json({ success: false, message: 'Post not found' }); return; }
    res.json(successResponse(post));
  } catch (err) { next(err); }
}

// Support
export function createTicket(req: Request, res: Response, next: NextFunction): void {
  try {
    const db = getDb();
    const id = generateId();
    const now = new Date().toISOString();
    const { customer_id, order_id, subject, message } = req.body;
    db.prepare("INSERT INTO support_tickets (id, customer_id, order_id, subject, message, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)").run(id, customer_id, order_id ?? null, subject, message, now, now);
    res.status(201).json(successResponse({ id }, 'Ticket created'));
  } catch (err) { next(err); }
}

// Newsletter
export function subscribe(req: Request, res: Response, next: NextFunction): void {
  try {
    const db = getDb();
    const { email } = req.body;
    const id = generateId();
    db.prepare("INSERT OR IGNORE INTO newsletters (id, email) VALUES (?, ?)").run(id, email);
    res.json(successResponse(null, 'Subscribed successfully'));
  } catch (err) { next(err); }
}

export function unsubscribe(req: Request, res: Response, next: NextFunction): void {
  try {
    getDb().prepare("UPDATE newsletters SET is_active = 0 WHERE email = ?").run(req.body.email);
    res.json(successResponse(null, 'Unsubscribed'));
  } catch (err) { next(err); }
}

// Delivery
export function checkPincode(req: Request, res: Response, next: NextFunction): void {
  try {
    const pincode = req.query.pincode as string;
    const result = getDb().prepare("SELECT * FROM delivery_pincodes WHERE pincode = ? AND is_serviceable = 1").get(pincode) as Record<string, unknown> | undefined;
    if (!result) {
      res.json(successResponse({ serviceable: false, pincode }));
      return;
    }
    res.json(successResponse({ serviceable: true, ...result }));
  } catch (err) { next(err); }
}

export async function checkDeliveryServiceability(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const pincode = String(req.query.pincode || '').trim();
    if (!/^\d{6}$/.test(pincode)) {
      res.status(400).json({ success: false, message: 'Valid 6-digit PIN code is required' });
      return;
    }
    const weight = req.query.weight ? Number(req.query.weight) : 0.5;
    const localPin = getDb()
      .prepare('SELECT * FROM delivery_pincodes WHERE pincode = ? AND is_serviceable = 1')
      .get(pincode) as Record<string, unknown> | undefined;

    if (!shiprocketService.isShiprocketConfigured()) {
      res.json(
        successResponse({
          serviceable: Boolean(localPin),
          pincode,
          source: 'local',
          local: localPin ?? null,
          shiprocket: null,
        })
      );
      return;
    }

    try {
      const sr = await shiprocketService.checkServiceability({
        deliveryPincode: pincode,
        weightKg: weight,
        cod: false,
      });
      res.json(
        successResponse({
          serviceable: sr.serviceable || Boolean(localPin),
          pincode,
          source: 'shiprocket',
          estimated_days: sr.estimated_days ?? (localPin?.estimated_days as number | undefined) ?? null,
          lowest_rate: sr.lowest_rate,
          recommended_courier: sr.recommended_courier,
          couriers: sr.couriers,
          local: localPin ?? null,
        })
      );
    } catch {
      res.json(
        successResponse({
          serviceable: Boolean(localPin),
          pincode,
          source: 'local_fallback',
          estimated_days: (localPin?.estimated_days as number | undefined) ?? null,
          local: localPin ?? null,
          couriers: [],
        })
      );
    }
  } catch (err) { next(err); }
}

// Public Site Settings (Company, Contact, Policies, Applications)
export function getSiteSettings(_req: Request, res: Response, next: NextFunction): void {
  try {
    res.setHeader('Cache-Control', 'no-store');
    const rows = getDb().prepare('SELECT key, value FROM site_settings').all() as Array<{ key: string; value: string }>;
    const result: Record<string, unknown> = { ...DEFAULT_SITE_SETTINGS };
    for (const row of rows) {
      try {
        const parsed = JSON.parse(row.value);
        if (row.key === 'applications' && Array.isArray(parsed)) {
          result[row.key] = parsed.map((item: Record<string, unknown>) => {
            if (item.image_url !== undefined) return item;
            const def = DEFAULT_SITE_SETTINGS.applications.find((d) => d.slug === item.slug);
            return { ...item, image_url: def?.image_url ?? '' };
          });
        } else {
          result[row.key] = parsed;
        }
      } catch {
        result[row.key] = row.value;
      }
    }
    res.json(successResponse(result));
  } catch (err) { next(err); }
}

// Search (unified)
export function globalSearch(req: Request, res: Response, next: NextFunction): void {
  try {
    const q = req.query.q as string;
    if (!q) { res.status(400).json({ success: false, message: 'q required' }); return; }
    const products = getDb().prepare("SELECT p.id, p.name, p.slug, p.short_description FROM products_fts fts JOIN products p ON p.rowid = fts.rowid WHERE products_fts MATCH ? AND p.is_active = 1 ORDER BY rank LIMIT 10").all(q + '*');
    const categories = getDb().prepare("SELECT id, name, slug FROM categories WHERE name LIKE ? AND is_active = 1 LIMIT 5").all(`%${q}%`);
    res.json(successResponse({ products, categories, query: q }));
  } catch (err) { next(err); }
}

// Banners
export function getBanners(req: Request, res: Response, next: NextFunction): void {
  try {
    const position = req.query.position as string | undefined;
    let query = "SELECT * FROM banners WHERE is_active = 1";
    const params: unknown[] = [];
    if (position) { query += " AND position = ?"; params.push(position); }
    query += " ORDER BY sort_order ASC";
    res.json(successResponse(getDb().prepare(query).all(...params)));
  } catch (err) { next(err); }
}
