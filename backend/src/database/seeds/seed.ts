import { getDb } from '../../config/database';
import { runMigrations } from '../migrate';
import { generateId, slugify } from '../../utils/helpers';
import { hashPassword } from '../../utils/password';
import { config } from '../../config';
import { CATALOG_PRODUCTS } from './catalogData';

async function seed(): Promise<void> {
  runMigrations();
  const db = getDb();

  console.log('[Seed] Starting...');

  // --- Roles ---
  const adminRoleId = generateId();
  const staffRoleId = generateId();

  db.prepare(`INSERT OR IGNORE INTO roles (id, name, description) VALUES (?, ?, ?)`).run(
    adminRoleId, 'admin', 'Full access administrator'
  );
  db.prepare(`INSERT OR IGNORE INTO roles (id, name, description) VALUES (?, ?, ?)`).run(
    staffRoleId, 'staff', 'Staff member with limited access'
  );

  // Get actual admin role id (may already exist)
  const adminRole = db.prepare(`SELECT id FROM roles WHERE name = 'admin'`).get() as { id: string } | undefined;
  const arid = adminRole?.id ?? adminRoleId;

  // --- Admin User ---
  const adminPasswordHash = await hashPassword(config.adminPassword);
  const adminId = generateId();
  db.prepare(`
    INSERT OR IGNORE INTO users (id, email, password_hash, name, role_id)
    VALUES (?, ?, ?, ?, ?)
  `).run(adminId, config.adminEmail, adminPasswordHash, 'NVC Admin', arid);

  console.log(`[Seed] Admin user: ${config.adminEmail}`);

  // --- Brand ---
  const brandId = generateId();
  db.prepare(`
    INSERT OR IGNORE INTO brands (id, name, slug, description)
    VALUES (?, ?, ?, ?)
  `).run(brandId, 'LUCASTA LED LIGHTS', 'lucasta-led-lights', 'Premium LED Lighting Solutions by LUCASTA');

  const brand = db.prepare(`SELECT id FROM brands WHERE slug = 'lucasta-led-lights'`).get() as { id: string };
  const bid = brand.id;

  // --- Categories ---
  const catMap: Record<string, string> = {};
  const topCategories = [
    { name: 'LED Lighting', slug: 'led-lighting' },
    { name: 'Indoor Lighting', slug: 'indoor-lighting' },
    { name: 'Outdoor Lighting', slug: 'outdoor-lighting' },
    { name: 'Industrial Lighting', slug: 'industrial-lighting' },
    { name: 'Energy Meters', slug: 'energy-meters' },
    { name: 'Decorative Lighting', slug: 'decorative-lighting' },
    { name: 'Electrical Accessories', slug: 'electrical-accessories' },
  ];

  for (const cat of topCategories) {
    const id = generateId();
    db.prepare(`INSERT OR IGNORE INTO categories (id, name, slug) VALUES (?, ?, ?)`).run(id, cat.name, cat.slug);
    const existing = db.prepare(`SELECT id FROM categories WHERE slug = ?`).get(cat.slug) as { id: string };
    catMap[cat.slug] = existing.id;
  }

  // Sub-categories
  const subCats = [
    { name: 'LED Battens', slug: 'led-battens', parent: 'indoor-lighting' },
    { name: 'LED Bulbs', slug: 'led-bulbs', parent: 'indoor-lighting' },
    { name: 'LED Panel Lights', slug: 'led-panel-lights', parent: 'indoor-lighting' },
    { name: 'LED Street Lights', slug: 'led-street-lights', parent: 'outdoor-lighting' },
    { name: 'LED Flood Lights', slug: 'led-flood-lights', parent: 'outdoor-lighting' },
    { name: 'LED High Bay', slug: 'led-high-bay', parent: 'industrial-lighting' },
  ];

  for (const sc of subCats) {
    const id = generateId();
    const parentId = catMap[sc.parent];
    db.prepare(`INSERT OR IGNORE INTO categories (id, parent_id, name, slug) VALUES (?, ?, ?, ?)`).run(id, parentId, sc.name, sc.slug);
    const existing = db.prepare(`SELECT id FROM categories WHERE slug = ?`).get(sc.slug) as { id: string };
    catMap[sc.slug] = existing.id;
  }

  // --- Products (Full LUCASTA & NVC Catalogue) ---
  // Remove old placeholder products that are not in the new catalogue (and not referenced by orders)
  const validSkus = CATALOG_PRODUCTS.map((p) => p.sku);
  const existingProducts = db.prepare(`SELECT id, sku FROM products`).all() as Array<{ id: string; sku: string | null }>;
  for (const ep of existingProducts) {
    if (!ep.sku || !validSkus.includes(ep.sku)) {
      const hasOrders = db.prepare(`SELECT 1 FROM order_lines WHERE product_id = ? LIMIT 1`).get(ep.id);
      if (!hasOrders) {
        db.prepare(`DELETE FROM products WHERE id = ?`).run(ep.id);
      }
    }
  }

  const insertProduct = db.prepare(`
    INSERT INTO products
      (id, brand_id, category_id, name, slug, sku, short_description, description, price, mrp, placeholder_price, wattage, ip_rating, application, warranty_months, is_featured, is_active)
    VALUES
      (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    ON CONFLICT(slug) DO UPDATE SET
      category_id = excluded.category_id,
      name = excluded.name,
      sku = excluded.sku,
      short_description = excluded.short_description,
      description = excluded.description,
      price = excluded.price,
      mrp = excluded.mrp,
      placeholder_price = excluded.placeholder_price,
      wattage = excluded.wattage,
      ip_rating = excluded.ip_rating,
      application = excluded.application,
      warranty_months = excluded.warranty_months,
      is_featured = excluded.is_featured,
      is_active = 1
  `);

  const insertImage = db.prepare(`
    INSERT INTO product_images (id, product_id, url, alt, is_primary, sort_order)
    VALUES (?, ?, ?, ?, 1, 0)
  `);

  const insertSpec = db.prepare(`
    INSERT INTO product_specifications (id, product_id, key, value, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertInventory = db.prepare(`
    INSERT OR IGNORE INTO inventory (id, product_id, quantity, reserved_quantity, reorder_level)
    VALUES (?, ?, 100, 0, 10)
  `);

  for (const p of CATALOG_PRODUCTS) {
    const catId = catMap[p.categorySlug] ?? catMap['led-lighting'];
    if (!catId) continue;

    const slug = slugify(`${p.name}-${p.sku}`);
    const pid = generateId();
    const fullDesc = `${p.shortDesc} Dealer Price (DLP) is inclusive of GST. Free delivery on orders above ₹50,000. ${
      p.warrantyMonths === 12
        ? '1 Year Warranty (piece-to-piece replacement).'
        : '2 Years Warranty (piece-to-piece replacement up to 100W; above 100W repaired & returned within warranty period).'
    }`;

    insertProduct.run(
      pid,
      bid,
      catId,
      p.name,
      slug,
      p.sku,
      p.shortDesc,
      fullDesc,
      p.price,
      p.mrp,
      p.price != null ? 0 : 1,
      p.wattage,
      p.ipRating ?? null,
      p.application ?? null,
      p.warrantyMonths,
      p.isFeatured ?? 0
    );

    const existingProduct = db.prepare(`SELECT id FROM products WHERE slug = ?`).get(slug) as { id: string };
    const actualPid = existingProduct.id;

    db.prepare(`DELETE FROM product_images WHERE product_id = ?`).run(actualPid);
    insertImage.run(generateId(), actualPid, p.image, p.name);

    db.prepare(`DELETE FROM product_specifications WHERE product_id = ?`).run(actualPid);
    const specs: Array<{ key: string; value: string }> = [
      { key: 'Item Code / SKU', value: p.sku },
      ...(p.wattage != null ? [{ key: 'Wattage', value: `${p.wattage}W` }] : []),
      ...(p.pkg != null ? [{ key: 'Package Qty', value: `${p.pkg} pcs/box` }] : []),
      ...(p.ipRating ? [{ key: 'IP Rating', value: p.ipRating }] : []),
      { key: 'Warranty', value: `${p.warrantyMonths / 12} Year${p.warrantyMonths > 12 ? 's' : ''}` },
      { key: 'Price Terms', value: 'DLP inclusive of GST' },
      { key: 'Delivery', value: 'Free on orders above ₹50,000' },
    ];
    specs.forEach((spec, i) => {
      insertSpec.run(generateId(), actualPid, spec.key, spec.value, i);
    });

    insertInventory.run(generateId(), actualPid);
  }

  // --- Delivery Pincodes (sample) ---
  const pincodes = [
    { pincode: '411001', city: 'Pune', state: 'Maharashtra', days: 2 },
    { pincode: '411002', city: 'Pune', state: 'Maharashtra', days: 2 },
    { pincode: '400001', city: 'Mumbai', state: 'Maharashtra', days: 3 },
    { pincode: '110001', city: 'New Delhi', state: 'Delhi', days: 4 },
    { pincode: '560001', city: 'Bengaluru', state: 'Karnataka', days: 4 },
    { pincode: '500001', city: 'Hyderabad', state: 'Telangana', days: 4 },
    { pincode: '600001', city: 'Chennai', state: 'Tamil Nadu', days: 5 },
  ];

  const insertPincode = db.prepare(`
    INSERT OR IGNORE INTO delivery_pincodes (id, pincode, city, state, estimated_days)
    VALUES (?, ?, ?, ?, ?)
  `);
  for (const pin of pincodes) {
    insertPincode.run(generateId(), pin.pincode, pin.city, pin.state, pin.days);
  }

  console.log(`[Seed] Upserted ${CATALOG_PRODUCTS.length} products`);
  console.log('[Seed] Done!');
}

seed().catch(console.error);
