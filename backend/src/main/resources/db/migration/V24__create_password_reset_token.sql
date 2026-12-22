CREATE TABLE password_reset_token (
    id          UUID PRIMARY KEY,
    broker_id   UUID NOT NULL REFERENCES broker(id) ON DELETE CASCADE,
    token_hash  VARCHAR(64) NOT NULL UNIQUE,
    expires_at  TIMESTAMPTZ NOT NULL,
    used_at     TIMESTAMPTZ,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_password_reset_token_broker ON password_reset_token(broker_id);
