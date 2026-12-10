-- =====================================================================
-- V6 - Property visit schedule
-- =====================================================================

CREATE TABLE visit
(
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    broker_id    UUID         NOT NULL REFERENCES broker (id),
    property_id  UUID         NOT NULL REFERENCES property (id) ON DELETE CASCADE,
    lead_id      UUID         REFERENCES lead (id) ON DELETE SET NULL,
    visitor_name VARCHAR(150) NOT NULL,
    visitor_phone VARCHAR(30),
    scheduled_at TIMESTAMPTZ  NOT NULL,
    status       VARCHAR(20)  NOT NULL DEFAULT 'SCHEDULED',
    notes        TEXT,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT ck_visit_status CHECK (status IN ('SCHEDULED', 'COMPLETED', 'CANCELLED'))
);

CREATE INDEX ix_visit_broker_scheduled ON visit (broker_id, scheduled_at);
