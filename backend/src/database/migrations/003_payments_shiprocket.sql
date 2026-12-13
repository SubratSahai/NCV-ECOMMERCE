-- Migration 003: Razorpay & Shiprocket fields on payments and shipments

ALTER TABLE payments ADD COLUMN razorpay_order_id TEXT;

ALTER TABLE shipments ADD COLUMN shiprocket_order_id TEXT;
ALTER TABLE shipments ADD COLUMN shiprocket_shipment_id TEXT;
ALTER TABLE shipments ADD COLUMN awb_code TEXT;
ALTER TABLE shipments ADD COLUMN courier_name TEXT;
ALTER TABLE shipments ADD COLUMN label_url TEXT;
ALTER TABLE shipments ADD COLUMN tracking_url TEXT;
ALTER TABLE shipments ADD COLUMN raw_response TEXT;

CREATE INDEX IF NOT EXISTS idx_payments_razorpay_order ON payments(razorpay_order_id);
CREATE INDEX IF NOT EXISTS idx_shipments_awb ON shipments(awb_code);
