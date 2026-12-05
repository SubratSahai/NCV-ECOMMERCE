import { Request, Response, NextFunction } from 'express';
import { getDb } from '../config/database';
import { generateId, successResponse } from '../utils/helpers';
import { parsePagination } from '../utils/pagination';
import * as userRepo from '../repositories/user.repository';
import * as orderRepo from '../repositories/order.repository';
import * as productRepo from '../repositories/product.repository';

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
