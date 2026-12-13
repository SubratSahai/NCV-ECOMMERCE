import crypto from 'crypto';
import { config } from '../config';
import { createError } from '../middleware/errorHandler';

const RAZORPAY_API_BASE = 'https://api.razorpay.com/v1';

export function isRazorpayConfigured(): boolean {
  return Boolean(config.razorpayKeyId && config.razorpayKeySecret);
}

export function getRazorpayPublicConfig() {
  const configured = isRazorpayConfigured();
  const mode = config.razorpayKeyId.startsWith('rzp_live_') ? 'live' : 'test';
  return {
    razorpay_enabled: configured,
    key_id: configured ? config.razorpayKeyId : null,
    mode,
  };
}

function getAuthHeader(): string {
  if (!isRazorpayConfigured()) {
    throw createError('Razorpay API keys are not configured on the server', 500);
  }
  const encoded = Buffer.from(`${config.razorpayKeyId}:${config.razorpayKeySecret}`).toString('base64');
  return `Basic ${encoded}`;
}

export interface RazorpayOrderResponse {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
  attempts: number;
  created_at: number;
}

export async function createRazorpayOrder(params: {
  amountInRupees: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrderResponse> {
  const amountPaise = Math.round(params.amountInRupees * 100);
  if (amountPaise < 100) {
    throw createError('Minimum online payable order total is ₹1.00', 400);
  }

  const res = await fetch(`${RAZORPAY_API_BASE}/orders`, {
    method: 'POST',
    headers: {
      Authorization: getAuthHeader(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt: params.receipt.slice(0, 40),
      notes: params.notes || {},
    }),
  });

  const body = (await res.json()) as RazorpayOrderResponse & { error?: { description?: string } };
  if (!res.ok) {
    throw createError(body?.error?.description || 'Failed to create Razorpay order', res.status);
  }
  return body;
}

export function verifyRazorpayPaymentSignature(params: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): boolean {
  if (!config.razorpayKeySecret) {
    throw createError('Razorpay key secret is not configured', 500);
  }
  const expected = crypto
    .createHmac('sha256', config.razorpayKeySecret)
    .update(`${params.razorpay_order_id}|${params.razorpay_payment_id}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(params.razorpay_signature, 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyRazorpayWebhookSignature(rawBody: string, signature: string): boolean {
  if (!config.razorpayWebhookSecret || !signature) return false;
  const expected = crypto
    .createHmac('sha256', config.razorpayWebhookSecret)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(signature, 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
