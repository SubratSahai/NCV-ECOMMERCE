import { getDb } from '../config/database';
import { Enquiry } from '../models';
import { generateId } from '../utils/helpers';
import { parsePagination } from '../utils/pagination';

export function createEnquiry(data: Partial<Enquiry>): Enquiry {
  const db = getDb();
  const id = generateId();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO enquiries (id, type, name, email, phone, company, product_id, message, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)
  `).run(id, data.type ?? 'general', data.name, data.email, data.phone ?? null, data.company ?? null, data.product_id ?? null, data.message, now, now);
  return db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id) as Enquiry;
}

export function findAllEnquiries(page: number, limit: number, type?: string) {
  const { offset } = parsePagination({ page, limit });
  const db = getDb();
  const combinedCte = `
    WITH combined_enquiries AS (
      SELECT id, type, name, email, phone, company, product_id, message, status, created_at, updated_at
      FROM enquiries
      UNION ALL
      SELECT
        id,
        'dealer' AS type,
        contact_name AS name,
        email,
        phone,
        business_name AS company,
        NULL AS product_id,
        ('Dealer Application — Address: ' || address || COALESCE(' | GST: ' || gst_number, '') || COALESCE(' | Annual Turnover: ' || annual_turnover, '') || COALESCE(' | Existing Brands: ' || existing_brands, '')) AS message,
        CASE status WHEN 'pending' THEN 'new' WHEN 'approved' THEN 'quoted' ELSE 'closed' END AS status,
        created_at,
        updated_at
      FROM dealer_applications
    )
  `;
  const whereClause = type ? 'WHERE type = ?' : '';
  const params: unknown[] = type ? [type] : [];
  const data = db.prepare(`${combinedCte} SELECT * FROM combined_enquiries ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
  const total = (db.prepare(`${combinedCte} SELECT COUNT(*) as cnt FROM combined_enquiries ${whereClause}`).get(...params) as { cnt: number }).cnt;
  return { data, total };
}

export function updateEnquiryStatus(id: string, status: string): void {
  const db = getDb();
  const normalizedEnquiryStatus =
    status === 'negotiation' ? 'in_progress' : status === 'won' ? 'closed' : status;
  const res = db
    .prepare("UPDATE enquiries SET status = ?, updated_at = datetime('now') WHERE id = ?")
    .run(normalizedEnquiryStatus, id);
  if (res.changes === 0) {
    const dealerStatus =
      normalizedEnquiryStatus === 'quoted'
        ? 'approved'
        : normalizedEnquiryStatus === 'closed'
        ? 'rejected'
        : 'pending';
    db.prepare("UPDATE dealer_applications SET status = ?, updated_at = datetime('now') WHERE id = ?")
      .run(dealerStatus, id);
  }
}

export function createDealerApplication(data: Record<string, unknown>) {
  const db = getDb();
  const id = generateId();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO dealer_applications (id, business_name, contact_name, email, phone, address, gst_number, annual_turnover, existing_brands, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
  `).run(id, data.business_name, data.contact_name, data.email, data.phone, data.address, data.gst_number ?? null, data.annual_turnover ?? null, data.existing_brands ?? null, now, now);
  return db.prepare('SELECT * FROM dealer_applications WHERE id = ?').get(id);
}
