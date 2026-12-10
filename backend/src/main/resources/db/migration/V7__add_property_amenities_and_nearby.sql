-- =====================================================================
-- V7 - Property amenities and nearby places (stored as pipe-separated text)
-- =====================================================================

ALTER TABLE property
    ADD COLUMN amenities     TEXT,
    ADD COLUMN nearby_places TEXT;
