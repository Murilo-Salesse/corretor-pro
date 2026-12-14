ALTER TABLE broker
    ADD COLUMN monthly_commission_goal NUMERIC(14, 2);

CREATE TABLE deal (
    id                UUID PRIMARY KEY,
    broker_id         UUID NOT NULL REFERENCES broker(id) ON DELETE CASCADE,
    property_id       UUID REFERENCES property(id) ON DELETE SET NULL,
    lead_id           UUID REFERENCES lead(id) ON DELETE SET NULL,
    title             VARCHAR(200) NOT NULL,
    deal_type         VARCHAR(20) NOT NULL,
    client_name       VARCHAR(150),
    deal_value        NUMERIC(14, 2) NOT NULL,
    commission_rate   NUMERIC(5, 2) NOT NULL,
    commission_value  NUMERIC(14, 2) NOT NULL,
    partner_split     BOOLEAN NOT NULL DEFAULT FALSE,
    status            VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    closed_at         DATE NOT NULL,
    received_at       DATE,
    notes             TEXT,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_deal_broker_closed ON deal(broker_id, closed_at DESC);
