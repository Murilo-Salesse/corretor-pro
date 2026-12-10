-- =====================================================================
-- V10 - Broker "About" photo and career start year ("Desde 2010")
-- =====================================================================

ALTER TABLE broker
    ADD COLUMN about_photo_url VARCHAR(500),
    ADD COLUMN started_year    INTEGER;
