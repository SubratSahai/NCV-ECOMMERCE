import { getDb } from '../../config/database';
import { runMigrations } from '../migrate';
import { generateId } from '../../utils/helpers';
import { hashPassword } from '../../utils/password';
import { config } from '../../config';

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

  // --- Products ---
  interface ProductSeed {
    name: string;
    slug: string;
    sku: string;
    wattage: number;
    categorySlug: string;
    shortDesc: string;
    specs: Array<{ key: string; value: string }>;
    application?: string;
    ipRating?: string;
  }

  const products: ProductSeed[] = [
    // LED Battens
    ...([5, 12, 20, 24, 36] as number[]).map((w) => ({
      name: `LUCASTA LED Batten ${w}W`,
      slug: `lucasta-led-batten-${w}w`,
      sku: `LUC-BTN-${w}W`,
      wattage: w,
      categorySlug: 'led-battens',
      shortDesc: `${w}W LED Batten light for home and commercial use`,
      application: 'Office, Home, Retail',
      specs: [
        { key: 'Wattage', value: `${w}W` },
        { key: 'Voltage', value: '170-270V AC' },
        { key: 'Power Factor', value: '>0.9' },
        { key: 'IP Rating', value: 'IP20' },
      ],
    })),
    // LED Bulbs - Emergency
    ...([9, 12] as number[]).map((w) => ({
      name: `LUCASTA LED Emergency Bulb ${w}W`,
      slug: `lucasta-led-emergency-bulb-${w}w`,
      sku: `LUC-EMG-${w}W`,
      wattage: w,
      categorySlug: 'led-bulbs',
      shortDesc: `${w}W LED Emergency Bulb with built-in battery backup`,
      application: 'Home, Emergency',
      specs: [
        { key: 'Wattage', value: `${w}W` },
        { key: 'Base', value: 'B22/E27' },
        { key: 'Backup Time', value: '4 Hours' },
        { key: 'Voltage', value: '170-270V AC' },
      ],
    })),
    // LED Bulbs - A-type
    ...([5, 7, 9, 12, 15, 18, 20] as number[]).map((w) => ({
      name: `LUCASTA LED A-Type Bulb ${w}W`,
      slug: `lucasta-led-a-type-bulb-${w}w`,
      sku: `LUC-ATP-${w}W`,
      wattage: w,
      categorySlug: 'led-bulbs',
      shortDesc: `${w}W A-type LED Bulb`,
      application: 'Home, Office',
      specs: [
        { key: 'Wattage', value: `${w}W` },
        { key: 'Base', value: 'E27/B22' },
        { key: 'Voltage', value: '170-270V AC' },
        { key: 'Colour Temperature', value: '6500K / 3000K' },
      ],
    })),
    // LED Bulbs - T-type
    ...([30, 40, 50] as number[]).map((w) => ({
      name: `LUCASTA LED T-Bulb ${w}W`,
      slug: `lucasta-led-t-bulb-${w}w`,
      sku: `LUC-TBL-${w}W`,
      wattage: w,
      categorySlug: 'led-bulbs',
      shortDesc: `${w}W T-Shaped LED Bulb for high ceilings`,
      application: 'Commercial, Warehouse',
      specs: [
        { key: 'Wattage', value: `${w}W` },
        { key: 'Base', value: 'E27' },
        { key: 'Voltage', value: '170-270V AC' },
      ],
    })),
    // LED Panel - Slim Conceal
    ...([6, 9, 12, 15, 18, 22] as number[]).map((w) => ({
      name: `LUCASTA LED Slim Conceal Panel ${w}W`,
      slug: `lucasta-led-slim-conceal-panel-${w}w`,
      sku: `LUC-SCP-${w}W`,
      wattage: w,
      categorySlug: 'led-panel-lights',
      shortDesc: `${w}W Slim Conceal LED Panel Light`,
      application: 'Office, Hospital, Mall',
      specs: [
        { key: 'Wattage', value: `${w}W` },
        { key: 'IP Rating', value: 'IP40' },
        { key: 'Colour Temperature', value: '6500K' },
      ],
    })),
    // LED Panel - Surface
    ...([9, 15, 22] as number[]).map((w) => ({
      name: `LUCASTA LED Surface Panel ${w}W`,
      slug: `lucasta-led-surface-panel-${w}w`,
      sku: `LUC-SRP-${w}W`,
      wattage: w,
      categorySlug: 'led-panel-lights',
      shortDesc: `${w}W Surface Mount LED Panel Light`,
      application: 'Office, Retail',
      specs: [
        { key: 'Wattage', value: `${w}W` },
        { key: 'IP Rating', value: 'IP40' },
        { key: 'Colour Temperature', value: '6500K' },
      ],
    })),
    // LED Street Lights
    ...([18, 30, 50, 70, 100, 120, 150] as number[]).map((w) => ({
      name: `LUCASTA LED Street Light ${w}W`,
      slug: `lucasta-led-street-light-${w}w`,
      sku: `LUC-STL-${w}W`,
      wattage: w,
      categorySlug: 'led-street-lights',
      shortDesc: `${w}W LED Street Light for roads and highways`,
      application: 'Road, Highway, Parking',
      ipRating: 'IP65',
      specs: [
        { key: 'Wattage', value: `${w}W` },
        { key: 'IP Rating', value: 'IP65' },
        { key: 'Voltage', value: '85-265V AC' },
        { key: 'Colour Temperature', value: '5700K' },
        { key: 'Material', value: 'Die-cast Aluminium' },
      ],
    })),
    // LED Flood Lights - IP65
    ...([30, 50, 70, 100, 150, 200] as number[]).map((w) => ({
      name: `LUCASTA LED Flood Light ${w}W IP65`,
      slug: `lucasta-led-flood-light-${w}w-ip65`,
      sku: `LUC-FLD-${w}W`,
      wattage: w,
      categorySlug: 'led-flood-lights',
      shortDesc: `${w}W IP65 LED Flood Light for outdoor use`,
      application: 'Outdoor, Security, Sports',
      ipRating: 'IP65',
      specs: [
        { key: 'Wattage', value: `${w}W` },
        { key: 'IP Rating', value: 'IP65' },
        { key: 'Voltage', value: '85-265V AC' },
      ],
    })),
    // LED Flood - Heavy Duty
    ...([50, 100, 150, 200, 300, 400, 500] as number[]).map((w) => ({
      name: `LUCASTA Heavy Duty LED Flood Light ${w}W`,
      slug: `lucasta-heavy-duty-led-flood-light-${w}w`,
      sku: `LUC-HDF-${w}W`,
      wattage: w,
      categorySlug: 'led-flood-lights',
      shortDesc: `${w}W Heavy Duty LED Flood Light`,
      application: 'Industrial, Stadium, Construction',
      ipRating: 'IP66',
      specs: [
        { key: 'Wattage', value: `${w}W` },
        { key: 'IP Rating', value: 'IP66' },
        { key: 'Voltage', value: '85-265V AC' },
        { key: 'Material', value: 'Die-cast Aluminium' },
      ],
    })),
    // LED High Bay
    ...([30, 50, 80, 100, 150, 200, 250, 300] as number[]).map((w) => ({
      name: `LUCASTA LED High Bay ${w}W`,
      slug: `lucasta-led-high-bay-${w}w`,
      sku: `LUC-HBY-${w}W`,
      wattage: w,
      categorySlug: 'led-high-bay',
      shortDesc: `${w}W LED High Bay light for warehouses and industrial spaces`,
      application: 'Warehouse, Factory, Workshop',
      ipRating: 'IP65',
      specs: [
        { key: 'Wattage', value: `${w}W` },
        { key: 'IP Rating', value: 'IP65' },
        { key: 'Voltage', value: '85-265V AC' },
        { key: 'Colour Temperature', value: '6500K' },
      ],
    })),
  ];

  const insertProduct = db.prepare(`
    INSERT OR IGNORE INTO products
      (id, brand_id, category_id, name, slug, sku, short_description, price, mrp, placeholder_price, wattage, ip_rating, application, is_active)
    VALUES
      (?, ?, ?, ?, ?, ?, ?, NULL, NULL, 1, ?, ?, ?, 1)
  `);

  const insertSpec = db.prepare(`
    INSERT OR IGNORE INTO product_specifications (id, product_id, key, value, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertInventory = db.prepare(`
    INSERT OR IGNORE INTO inventory (id, product_id, quantity, reserved_quantity, reorder_level)
    VALUES (?, ?, 100, 0, 10)
  `);

  for (const p of products) {
    const catId = catMap[p.categorySlug];
    if (!catId) continue;

    const pid = generateId();
    insertProduct.run(pid, bid, catId, p.name, p.slug, p.sku, p.shortDesc, p.wattage, p.ipRating ?? null, p.application ?? null);

    // Check if product was actually inserted (may already exist)
    const existingProduct = db.prepare(`SELECT id FROM products WHERE slug = ?`).get(p.slug) as { id: string };
    const actualPid = existingProduct.id;

    p.specs.forEach((spec, i) => {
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

  console.log(`[Seed] Inserted ${products.length} products`);
  console.log('[Seed] Done!');
}

seed().catch(console.error);
