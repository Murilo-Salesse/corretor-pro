-- =====================================================================
-- V4 - Client leads and sales/rental pipeline
-- =====================================================================

CREATE TABLE lead
(
    id               UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    broker_id        UUID          NOT NULL REFERENCES broker (id),
    property_id      UUID          REFERENCES property (id) ON DELETE SET NULL,

    name             VARCHAR(150)  NOT NULL,
    phone            VARCHAR(30),
    email            VARCHAR(150),
    stage            VARCHAR(20)   NOT NULL DEFAULT 'NEW',
    source           VARCHAR(30)   NOT NULL DEFAULT 'MANUAL',
    notes            TEXT,

    -- desired criteria (used for automatic property matching)
    desired_purpose  VARCHAR(20),
    desired_type     VARCHAR(30),
    max_budget       NUMERIC(14, 2),
    desired_city     VARCHAR(100),
    min_bedrooms     INTEGER,

    created_at       TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ   NOT NULL DEFAULT now(),

    CONSTRAINT ck_lead_stage CHECK (stage IN
        ('NEW', 'CONTACTED', 'VISIT', 'PROPOSAL', 'CLOSED_WON', 'CLOSED_LOST')),
    CONSTRAINT ck_lead_source CHECK (source IN
        ('MANUAL', 'PUBLIC_PORTAL', 'WHATSAPP', 'REFERRAL', 'OTHER')),
    CONSTRAINT ck_lead_desired_purpose CHECK (desired_purpose IS NULL OR desired_purpose IN
        ('SALE', 'RENT', 'SALE_AND_RENT')),
    CONSTRAINT ck_lead_desired_type CHECK (desired_type IS NULL OR desired_type IN
        ('HOUSE', 'APARTMENT', 'CONDO_HOUSE', 'LAND', 'COMMERCIAL', 'FARM', 'OTHER'))
);

CREATE INDEX ix_lead_broker_stage ON lead (broker_id, stage);
CREATE INDEX ix_lead_property ON lead (property_id);
