-- =====================================================================
-- V5 - Broker white-label branding for public portal
-- =====================================================================

ALTER TABLE broker
    ADD COLUMN slug          VARCHAR(80),
    ADD COLUMN logo_url      VARCHAR(500),
    ADD COLUMN banner_url    VARCHAR(500),
    ADD COLUMN primary_color VARCHAR(7) DEFAULT '#CFA041',
    ADD COLUMN bio           TEXT,
    ADD COLUMN instagram     VARCHAR(100);

CREATE UNIQUE INDEX ux_broker_slug ON broker (LOWER(slug)) WHERE slug IS NOT NULL;
