import { config } from '../config';
import { getDb } from '../config/database';
import { createError } from '../middleware/errorHandler';
import { generateId } from '../utils/helpers';

const SHIPROCKET_API_BASE = 'https://apiv2.shiprocket.in/v1/external';

let cachedToken: string | null = null;
let cachedTokenExpiresAt = 0;

export function isShiprocketConfigured(): boolean {
  return Boolean(config.shiprocketEmail && config.shiprocketPassword);
}

export async function getShiprocketToken(forceRefresh = false): Promise<string> {
  if (!isShiprocketConfigured()) {
    throw createError('Shiprocket API credentials are not configured on the server', 500);
  }
  if (!forceRefresh && cachedToken && Date.now() < cachedTokenExpiresAt) {
    return cachedToken;
  }

  const res = await fetch(`${SHIPROCKET_API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: config.shiprocketEmail,
      password: config.shiprocketPassword,
    }),
  });

  const data = (await res.json()) as { token?: string; message?: string };
  if (!res.ok || !data?.token) {
    throw createError(data?.message || 'Shiprocket authentication failed', res.status || 401);
  }

  cachedToken = data.token;
  // Shiprocket JWTs are valid ~10 days; cache for 9 days
  cachedTokenExpiresAt = Date.now() + 9 * 24 * 60 * 60 * 1000;
  return cachedToken;
}

async function shiprocketRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let token = await getShiprocketToken();
  const doFetch = async (bearer: string) => {
    return fetch(`${SHIPROCKET_API_BASE}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearer}`,
        ...(init.headers || {}),
      },
    });
  };

  let res = await doFetch(token);
  if (res.status === 401) {
    token = await getShiprocketToken(true);
    res = await doFetch(token);
  }

  const body = (await res.json()) as T & { message?: string; errors?: unknown };
  if (!res.ok) {
    const detail =
      typeof body?.message === 'string'
        ? body.message
        : `Shiprocket API error (${res.status})`;
    throw createError(detail, res.status);
  }
  return body;
}

export interface ShiprocketPickupAddress {
  id: number;
  pickup_location: string;
  address: string;
  city: string;
  state: string;
  pin_code: string;
  phone: string;
  email: string;
  status?: number;
}

export async function getPickupLocations(): Promise<ShiprocketPickupAddress[]> {
  const res = await shiprocketRequest<{ data?: { shipping_address?: ShiprocketPickupAddress[] } }>(
    '/settings/company/pickup'
  );
  return res?.data?.shipping_address ?? [];
}

async function resolvePickupInfo(): Promise<{ locationName: string; pinCode: string }> {
  try {
    const locations = await getPickupLocations();
    if (locations.length > 0) {
      const configured = config.shiprocketPickupLocation.toLowerCase();
      const matched =
        locations.find((l) => l.pickup_location?.toLowerCase() === configured) || locations[0];
      return {
        locationName: matched.pickup_location,
        pinCode: String(matched.pin_code || '411057'),
      };
    }
  } catch {
    // Fall back to config defaults if lookup fails
  }
  return {
    locationName: config.shiprocketPickupLocation || 'Primary',
    pinCode: '411057',
  };
}

export interface CourierQuote {
  courier_company_id: number;
  courier_name: string;
  rate: number;
  etd: string;
  estimated_delivery_days: string;
  rating: number;
  cod: number;
}

export async function checkServiceability(params: {
  deliveryPincode: string;
  pickupPincode?: string;
  weightKg?: number;
  cod?: boolean;
}) {
  const pickup = params.pickupPincode
    ? { pinCode: params.pickupPincode }
    : await resolvePickupInfo();

  const weight = Math.max(0.5, Number(params.weightKg || 0.5));
  const codFlag = params.cod ? 1 : 0;

  const qs = new URLSearchParams({
    pickup_postcode: pickup.pinCode,
    delivery_postcode: params.deliveryPincode,
    weight: String(weight),
    cod: String(codFlag),
  });

  const data = await shiprocketRequest<{
    status?: number;
    data?: {
      available_courier_companies?: CourierQuote[];
      recommended_courier_company_id?: number;
    };
  }>(`/courier/serviceability/?${qs.toString()}`);

  const couriers = (data?.data?.available_courier_companies ?? [])
    .slice()
    .sort((a, b) => Number(a.rate) - Number(b.rate));

  const recommended =
    couriers.find((c) => c.courier_company_id === data?.data?.recommended_courier_company_id) ??
    couriers[0] ??
    null;

  return {
    serviceable: couriers.length > 0,
    pickup_postcode: pickup.pinCode,
    delivery_postcode: params.deliveryPincode,
    recommended_courier: recommended,
    lowest_rate: couriers.length > 0 ? Number(couriers[0].rate) : null,
    estimated_days: recommended ? Number(recommended.estimated_delivery_days) || null : null,
    couriers: couriers.slice(0, 6).map((c) => ({
      courier_company_id: c.courier_company_id,
      courier_name: c.courier_name,
      rate: Number(c.rate),
      etd: c.etd,
      estimated_delivery_days: c.estimated_delivery_days,
      rating: c.rating,
    })),
  };
}

export async function createShiprocketOrder(orderId: string) {
  const db = getDb();
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as
    | {
        id: string;
        order_number: string;
        customer_id: string;
        shipping_address_id: string;
        payment_status: string;
        subtotal: number;
        discount: number;
        shipping: number;
        total: number;
        created_at: string;
      }
    | undefined;

  if (!order) throw createError('Order not found', 404);

  const existingShipment = db
    .prepare('SELECT * FROM shipments WHERE order_id = ?')
    .get(order.id) as { shiprocket_order_id?: string; shiprocket_shipment_id?: string } | undefined;

  if (existingShipment?.shiprocket_order_id) {
    return existingShipment;
  }

  const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(order.customer_id) as
    | { email: string; first_name: string; last_name: string; phone?: string }
    | undefined;

  const address = db
    .prepare('SELECT * FROM addresses WHERE id = ?')
    .get(order.shipping_address_id) as
    | {
        label?: string;
        line1: string;
        line2?: string;
        city: string;
        state: string;
        pincode: string;
      }
    | undefined;

  if (!address) throw createError('Order has no shipping address', 400);

  const lines = db.prepare('SELECT * FROM order_lines WHERE order_id = ?').all(order.id) as Array<{
    product_name: string;
    sku?: string;
    quantity: number;
    unit_price: number;
  }>;

  if (!lines.length) throw createError('Order has no line items', 400);

  const pickup = await resolvePickupInfo();
  const labelMatch = /^(.+?)\s*\(([^)]+)\)$/.exec(address.label || '');
  const rawName =
    labelMatch?.[1]?.trim() ||
    [customer?.first_name, customer?.last_name].filter(Boolean).join(' ') ||
    'Customer';
  const nameParts = rawName.split(/\s+/);
  const firstName = nameParts[0] || 'Customer';
  const lastName = nameParts.slice(1).join(' ') || '.';
  const phoneDigits = (labelMatch?.[2] || customer?.phone || '9881988100').replace(/\D/g, '').slice(-10) || '9881988100';

  const orderDate = new Date(order.created_at || Date.now())
    .toISOString()
    .replace('T', ' ')
    .slice(0, 16);

  const totalQty = lines.reduce((sum, l) => sum + Number(l.quantity || 1), 0);
  const subTotalAmount = Math.max(1, Number(order.total || order.subtotal || 1));

  const payload = {
    order_id: order.order_number,
    order_date: orderDate,
    pickup_location: pickup.locationName,
    billing_customer_name: firstName,
    billing_last_name: lastName,
    billing_address: address.line1,
    billing_address_2: address.line2 || '',
    billing_city: address.city,
    billing_pincode: address.pincode,
    billing_state: address.state,
    billing_country: 'India',
    billing_email: customer?.email || 'customer@nvc.co.in',
    billing_phone: phoneDigits,
    shipping_is_billing: true,
    order_items: lines.map((l, idx) => ({
      name: l.product_name,
      sku: l.sku || `NVC-SKU-${idx + 1}`,
      units: Number(l.quantity || 1),
      selling_price: Math.max(1, Number(l.unit_price || 1)),
    })),
    payment_method: order.payment_status === 'paid' ? 'Prepaid' : 'Prepaid',
    shipping_charges: Number(order.shipping || 0),
    total_discount: Number(order.discount || 0),
    sub_total: subTotalAmount,
    length: 25,
    breadth: 20,
    height: 12,
    weight: Math.max(0.5, +(totalQty * 0.35).toFixed(2)),
  };

  const srResp = await shiprocketRequest<{
    order_id: number;
    shipment_id: number;
    status: string;
    awb_code?: string;
    courier_name?: string;
  }>('/orders/create/adhoc', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  const shipmentRecordId = generateId();
  const srOrderIdStr = String(srResp.order_id);
  const srShipmentIdStr = String(srResp.shipment_id);
  const awb = srResp.awb_code || null;
  const courier = srResp.courier_name || null;
  const trackingUrl = awb ? `https://shiprocket.co/tracking/${awb}` : null;

  db.transaction(() => {
    if (existingShipment) {
      db.prepare(
        `UPDATE shipments
         SET shiprocket_order_id = ?, shiprocket_shipment_id = ?, awb_code = COALESCE(?, awb_code),
             courier_name = COALESCE(?, courier_name), carrier = COALESCE(?, carrier),
             tracking_number = COALESCE(?, tracking_number), tracking_url = COALESCE(?, tracking_url),
             status = ?, raw_response = ?
         WHERE order_id = ?`
      ).run(
        srOrderIdStr,
        srShipmentIdStr,
        awb,
        courier,
        courier,
        awb,
        trackingUrl,
        srResp.status || 'NEW',
        JSON.stringify(srResp),
        order.id
      );
    } else {
      db.prepare(
        `INSERT INTO shipments
         (id, order_id, carrier, tracking_number, status, shiprocket_order_id, shiprocket_shipment_id, awb_code, courier_name, tracking_url, raw_response)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        shipmentRecordId,
        order.id,
        courier,
        awb,
        srResp.status || 'NEW',
        srOrderIdStr,
        srShipmentIdStr,
        awb,
        courier,
        trackingUrl,
        JSON.stringify(srResp)
      );
    }

    db.prepare(
      `UPDATE orders SET status = CASE WHEN status IN ('pending','confirmed') THEN 'processing' ELSE status END, updated_at = datetime('now') WHERE id = ?`
    ).run(order.id);
  })();

  return db.prepare('SELECT * FROM shipments WHERE order_id = ?').get(order.id);
}

export async function assignAwbForOrder(orderId: string, courierId?: number) {
  const db = getDb();
  const shipment = db.prepare('SELECT * FROM shipments WHERE order_id = ?').get(orderId) as
    | { id: string; shiprocket_shipment_id?: string; awb_code?: string }
    | undefined;

  if (!shipment?.shiprocket_shipment_id) {
    throw createError('Push this order to Shiprocket first before assigning AWB', 400);
  }

  const body: Record<string, unknown> = {
    shipment_id: Number(shipment.shiprocket_shipment_id),
  };
  if (courierId) body.courier_id = courierId;

  const awbResp = await shiprocketRequest<{
    awb_assign_status?: number;
    response?: {
      data?: {
        awb_code?: string;
        courier_name?: string;
      };
    };
  }>('/courier/assign/awb', {
    method: 'POST',
    body: JSON.stringify(body),
  });

  const awbCode = awbResp?.response?.data?.awb_code;
  const courierName = awbResp?.response?.data?.courier_name || 'Shiprocket Courier';
  const trackingUrl = awbCode ? `https://shiprocket.co/tracking/${awbCode}` : null;

  db.prepare(
    `UPDATE shipments
     SET awb_code = COALESCE(?, awb_code),
         tracking_number = COALESCE(?, tracking_number),
         courier_name = ?,
         carrier = ?,
         tracking_url = COALESCE(?, tracking_url),
         status = 'AWB Assigned',
         shipped_at = datetime('now'),
         raw_response = ?
     WHERE id = ?`
  ).run(awbCode ?? null, awbCode ?? null, courierName, courierName, trackingUrl, JSON.stringify(awbResp), shipment.id);

  db.prepare(
    `UPDATE orders SET status = 'shipped', updated_at = datetime('now') WHERE id = ?`
  ).run(orderId);

  return db.prepare('SELECT * FROM shipments WHERE id = ?').get(shipment.id);
}

export async function trackOrderShipment(orderId: string) {
  const db = getDb();
  const shipment = db.prepare('SELECT * FROM shipments WHERE order_id = ?').get(orderId) as
    | {
        awb_code?: string;
        tracking_number?: string;
        shiprocket_shipment_id?: string;
        shiprocket_order_id?: string;
        courier_name?: string;
        tracking_url?: string;
        status?: string;
      }
    | undefined;

  if (!shipment) {
    return { shipment: null, tracking: null };
  }

  const awb = shipment.awb_code || shipment.tracking_number;
  if (!isShiprocketConfigured() || (!awb && !shipment.shiprocket_shipment_id)) {
    return { shipment, tracking: null };
  }

  try {
    const endpoint = awb
      ? `/courier/track/awb/${encodeURIComponent(awb)}`
      : `/courier/track/shipment/${encodeURIComponent(String(shipment.shiprocket_shipment_id))}`;
    const tracking = await shiprocketRequest<Record<string, unknown>>(endpoint);
    return { shipment, tracking };
  } catch {
    return { shipment, tracking: null };
  }
}

export async function cancelShiprocketOrder(shiprocketOrderId: number | string) {
  return shiprocketRequest('/orders/cancel', {
    method: 'POST',
    body: JSON.stringify({ ids: [Number(shiprocketOrderId)] }),
  });
}
