-- =====================================================================
-- V3 - Property photos
-- =====================================================================

CREATE TABLE property_photo
(
    id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID         NOT NULL REFERENCES property (id) ON DELETE CASCADE,
    url         VARCHAR(500) NOT NULL,
    caption     VARCHAR(150),
    position    INTEGER      NOT NULL DEFAULT 0,
    cover       BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX ix_property_photo_property_position ON property_photo (property_id, position);
