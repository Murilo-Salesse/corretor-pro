CREATE TABLE webhook_event (
    event_id    VARCHAR(120) PRIMARY KEY,
    event_type  VARCHAR(60) NOT NULL,
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
