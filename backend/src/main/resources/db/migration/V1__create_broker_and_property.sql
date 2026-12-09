-- =====================================================================
-- V1 - Brokers and properties
-- =====================================================================

-- ---------------------------------------------------------------------
-- broker: system user (real estate broker). Every business record is
-- owned by a broker (multi-tenant by broker_id).
-- ---------------------------------------------------------------------
CREATE TABLE broker
(
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    name          VARCHAR(150) NOT NULL,
    email         VARCHAR(150) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    phone         VARCHAR(20),
    creci         VARCHAR(20),
    role          VARCHAR(20)  NOT NULL DEFAULT 'BROKER',
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT ck_broker_role CHECK (role IN ('ADMIN', 'BROKER'))
);

-- case-insensitive unique e-mail
CREATE UNIQUE INDEX ux_broker_email ON broker (LOWER(email));

-- ---------------------------------------------------------------------
-- property: real estate listing (sale and/or rent)
-- ---------------------------------------------------------------------
CREATE TABLE property
(
    id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    broker_id      UUID          NOT NULL REFERENCES broker (id),

    code           VARCHAR(20)   NOT NULL,
    title          VARCHAR(150)  NOT NULL,
    description    TEXT,
    type           VARCHAR(30)   NOT NULL,
    purpose        VARCHAR(20)   NOT NULL,
    status         VARCHAR(20)   NOT NULL DEFAULT 'AVAILABLE',

    -- prices
    sale_price     NUMERIC(14, 2),
    rent_price     NUMERIC(14, 2),
    condo_fee      NUMERIC(14, 2),
    property_tax   NUMERIC(14, 2), -- IPTU (yearly)

    -- features
    bedrooms       INTEGER,
    suites         INTEGER,
    bathrooms      INTEGER,
    parking_spaces INTEGER,
    total_area     NUMERIC(10, 2), -- m²
    built_area     NUMERIC(10, 2), -- m²
    furnished      BOOLEAN       NOT NULL DEFAULT FALSE,
    accepts_pets   BOOLEAN       NOT NULL DEFAULT FALSE,

    -- address
    zip_code       VARCHAR(9),
    street         VARCHAR(150),
    number         VARCHAR(20),
    complement     VARCHAR(100),
    neighborhood   VARCHAR(100),
    city           VARCHAR(100)  NOT NULL,
    state          VARCHAR(2)    NOT NULL,
    latitude       NUMERIC(10, 7),
    longitude      NUMERIC(10, 7),

    created_at     TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ   NOT NULL DEFAULT now(),

    CONSTRAINT ux_property_broker_code UNIQUE (broker_id, code),
    CONSTRAINT ck_property_type CHECK (type IN
        ('HOUSE', 'APARTMENT', 'CONDO_HOUSE', 'LAND', 'COMMERCIAL', 'FARM', 'OTHER')),
    CONSTRAINT ck_property_purpose CHECK (purpose IN ('SALE', 'RENT', 'SALE_AND_RENT')),
    CONSTRAINT ck_property_status CHECK (status IN
        ('AVAILABLE', 'RESERVED', 'SOLD', 'RENTED', 'INACTIVE')),
    -- price required according to purpose
    CONSTRAINT ck_property_sale_price CHECK
        (purpose = 'RENT' OR (sale_price IS NOT NULL AND sale_price > 0)),
    CONSTRAINT ck_property_rent_price CHECK
        (purpose = 'SALE' OR (rent_price IS NOT NULL AND rent_price > 0))
);

CREATE INDEX ix_property_broker_status ON property (broker_id, status);
CREATE INDEX ix_property_city_neighborhood ON property (city, neighborhood);
CREATE INDEX ix_property_purpose_type ON property (purpose, type);
