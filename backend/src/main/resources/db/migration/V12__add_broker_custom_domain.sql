ALTER TABLE broker
    ADD COLUMN custom_domain VARCHAR(255),
    ADD COLUMN custom_domain_verified BOOLEAN NOT NULL DEFAULT FALSE;

CREATE UNIQUE INDEX uq_broker_custom_domain
    ON broker (lower(custom_domain))
    WHERE custom_domain IS NOT NULL;
