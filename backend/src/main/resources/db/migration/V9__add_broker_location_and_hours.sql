-- =====================================================================
-- V9 - Broker city, state and business hours for public portal header
-- =====================================================================

ALTER TABLE broker
    ADD COLUMN city           VARCHAR(100),
    ADD COLUMN state          VARCHAR(2),
    ADD COLUMN business_hours VARCHAR(200);
