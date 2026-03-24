-- ============================================================
-- Terra Quads / Adventure Boilerplate — Local Availability
-- ============================================================

CREATE TABLE IF NOT EXISTS tour_availabilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id UUID REFERENCES tours(id) ON DELETE CASCADE,
  -- Bókun session ID if synced. Null for purely local slots.
  bokun_session_id TEXT,
  
  -- The localized date for the start time
  date DATE NOT NULL,
  
  -- The local time slot string e.g., "09:00", "14:30"
  time_slot TEXT NOT NULL,
  
  -- Overall capacity for this slot
  total_capacity INTEGER NOT NULL CHECK (total_capacity >= 0),
  
  -- Capacity left for new bookings
  remaining_capacity INTEGER NOT NULL CHECK (remaining_capacity >= 0),
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  -- Ensure unique date/time per tour to avoid duplicates
  UNIQUE (tour_id, date, time_slot)
);

-- Indexes for efficient querying by date range
CREATE INDEX IF NOT EXISTS tour_availabilities_date_idx ON tour_availabilities (date);
CREATE INDEX IF NOT EXISTS tour_availabilities_tour_id_idx ON tour_availabilities (tour_id);

ALTER TABLE tour_availabilities ENABLE ROW LEVEL SECURITY;

-- Updated at trigger
CREATE TRIGGER tour_availabilities_updated_at
  BEFORE UPDATE ON tour_availabilities
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
