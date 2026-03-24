-- Migration 003: Expand bookings.source CHECK constraint to include all OTA channels
ALTER TABLE bookings
  DROP CONSTRAINT IF EXISTS bookings_source_check;

ALTER TABLE bookings
  ADD CONSTRAINT bookings_source_check
    CHECK (source = ANY (ARRAY[
      'direct', 'bokun', 'getyourguide', 'viator',
      'expedia', 'airbnb', 'klook', 'manual'
    ]));