-- ============================================================
-- Terra Quads / Adventure Boilerplate — Initial Schema
-- ============================================================
-- Run this in your Supabase SQL editor or via Supabase CLI:
--   supabase db push
-- ============================================================

-- Tours table
-- Seed this manually or via a sync script from Bókun
CREATE TABLE IF NOT EXISTS tours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bokun_product_id TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  -- Multilingual titles stored as JSON: { "en": "...", "hr": "...", "de": "...", "it": "...", "nl": "..." }
  title JSONB NOT NULL DEFAULT '{}',
  price_per_person INTEGER NOT NULL, -- in cents (e.g. 8000 = €80.00)
  duration_hours NUMERIC(4,1) NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced', 'Any')),
  max_guests INTEGER DEFAULT 10,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Bookings table
-- Created by: direct bookings via API, or Bókun webhooks
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Bókun booking ID (null for manually created bookings)
  bokun_booking_id TEXT UNIQUE,
  tour_id UUID REFERENCES tours(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  booking_date DATE NOT NULL,
  time_slot TEXT NOT NULL, -- e.g. "09:00", "14:30"
  guests INTEGER NOT NULL CHECK (guests > 0),
  -- Total price in cents
  total_price INTEGER NOT NULL CHECK (total_price >= 0),
  -- Source of booking
  source TEXT NOT NULL DEFAULT 'direct'
    CHECK (source IN ('direct', 'bokun', 'getyourguide', 'viator', 'manual')),
  status TEXT NOT NULL DEFAULT 'confirmed'
    CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  -- Internal notes (visible to operator only)
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Customers table
-- Denormalized for fast dashboard queries
-- Upserted whenever a booking is created or updated
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  total_bookings INTEGER DEFAULT 0 CHECK (total_bookings >= 0),
  total_spent INTEGER DEFAULT 0 CHECK (total_spent >= 0), -- in cents
  first_booking_at TIMESTAMPTZ,
  last_booking_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Bókun sync audit log
-- Keeps a record of all incoming webhook events for debugging and idempotency
CREATE TABLE IF NOT EXISTS bokun_sync_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL, -- e.g. "booking.confirmed", "booking.cancelled"
  bokun_booking_id TEXT,
  payload JSONB,
  status TEXT NOT NULL DEFAULT 'processed'
    CHECK (status IN ('processed', 'error', 'ignored', 'duplicate')),
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS bookings_booking_date_idx ON bookings (booking_date);
CREATE INDEX IF NOT EXISTS bookings_status_idx ON bookings (status);
CREATE INDEX IF NOT EXISTS bookings_tour_id_idx ON bookings (tour_id);
CREATE INDEX IF NOT EXISTS bookings_customer_email_idx ON bookings (customer_email);
CREATE INDEX IF NOT EXISTS customers_email_idx ON customers (email);
CREATE INDEX IF NOT EXISTS bokun_sync_log_bokun_booking_id_idx ON bokun_sync_log (bokun_booking_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- All tables are locked by default.
-- API routes use SUPABASE_SERVICE_ROLE_KEY which bypasses RLS.
-- No direct public access is allowed.
-- ============================================================

ALTER TABLE tours ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bokun_sync_log ENABLE ROW LEVEL SECURITY;

-- No policies added — all access is via service role key in API routes

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tours_updated_at
  BEFORE UPDATE ON tours
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER customers_updated_at
  BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- RPC: increment_customer_stats
-- Called by /api/bokun/bookings after each successful booking.
-- Atomically increments total_bookings and total_spent for a customer.
-- ============================================================

CREATE OR REPLACE FUNCTION increment_customer_stats(
  p_customer_id UUID,
  p_amount INTEGER  -- in cents
)
RETURNS VOID AS $$
BEGIN
  UPDATE customers
  SET
    total_bookings = total_bookings + 1,
    total_spent    = total_spent + p_amount,
    first_booking_at = COALESCE(first_booking_at, now()),
    updated_at     = now()
  WHERE id = p_customer_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- SEED: Operator user
-- After running this migration, create the operator user in
-- Supabase Auth: Authentication → Users → Add user
-- Use the operator's email + a secure password.
-- The dashboard (/operator/*) authenticates against Supabase Auth.
-- ============================================================
